import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { IssueBookDto, RenewBookDto, ReturnBookDto } from './dto';
import {
  BookCopyStatus,
  Role,
  TransactionType,
  Transaction,
  Prisma,
} from 'generated/prisma/client';
import {
  BOOK_PUBLIC_FIELDS,
  USER_PUBLIC_SELECT,
} from 'src/common/constants/select-fields.constants';
import {
  calculateDueDate,
  calculateFine,
  canRenew,
  isTxnOverdue,
} from './utils/lending.utils';
import { LENDING_POLICY } from 'src/common/constants';

@Injectable()
export class TransactionsService {
  constructor(private readonly prisma: PrismaService) { }

  async issueBook(dto: IssueBookDto): Promise<
    Prisma.TransactionGetPayload<{
      include: {
        user: { select: typeof USER_PUBLIC_SELECT };
        bookCopy: { include: { book: { select: typeof BOOK_PUBLIC_FIELDS } } };
      };
    }> & { dueDate: Date; message: string }
  > {
    return this.prisma.$transaction(async (txn: Prisma.TransactionClient) => {
      const user = await txn.user.findUnique({
        where: { id: dto.userId },
      });

      if (!user) {
        throw new NotFoundException(`User with id ${dto.userId} not found.`);
      }

      if (user.role !== Role.STUDENT) {
        throw new BadRequestException('Only students can borrow books.');
      }

      const availableCopy = await txn.bookCopy.findFirst({
        where: {
          id: dto.bookCopyId,
          status: BookCopyStatus.AVAILABLE,
        },
        include: {
          book: true,
        },
      });

      if (!availableCopy) {
        throw new ConflictException(
          'No available copies of this book at the moment,',
        );
      }

      const transaction = await txn.transaction.create({
        data: {
          userId: dto.userId,
          bookCopyId: availableCopy.id,
          type: TransactionType.ISSUE,
          issuedAt: new Date(),
          renewCount: 0,
        },
        include: {
          user: { select: USER_PUBLIC_SELECT },
          bookCopy: { include: { book: { select: BOOK_PUBLIC_FIELDS } } },
        },
      });

      await txn.bookCopy.update({
        where: { id: availableCopy.id },
        data: { status: BookCopyStatus.ISSUED },
      });

      const dueDate = calculateDueDate(
        transaction.issuedAt,
        transaction.renewCount,
      );

      return {
        ...transaction,
        dueDate,
        message: `Book "${availableCopy.book.title}" issued successfully.`,
      };
    });
  }

  async returnBook(
    dto: ReturnBookDto,
    userId: string,
    role: Role,
  ): Promise<
    Prisma.TransactionGetPayload<{
      include: {
        user: { select: typeof USER_PUBLIC_SELECT };
        bookCopy: { include: { book: { select: typeof BOOK_PUBLIC_FIELDS } } };
      };
    }> & { dueDate: Date; fine: number; isOverdue: boolean; message: string }
  > {
    return this.prisma.$transaction(async (txn: Prisma.TransactionClient) => {
      const activeTransaction = await txn.transaction.findUnique({
        where: { id: dto.transactionId },
        include: {
          user: { select: USER_PUBLIC_SELECT },
          bookCopy: { include: { book: { select: BOOK_PUBLIC_FIELDS } } },
        },
      });

      if (!activeTransaction) {
        throw new NotFoundException('Transaction not found.');
      }

      if (role === Role.STUDENT && activeTransaction.userId !== userId) {
        throw new BadRequestException(
          'You cannot return a book borrowed by another user.',
        );
      }

      if (activeTransaction.returnedAt) {
        throw new ConflictException('This book has already been returned.');
      }

      const returnedAt = new Date();
      const dueDate = calculateDueDate(
        activeTransaction.issuedAt,
        activeTransaction.renewCount,
      );

      const fine = calculateFine(
        activeTransaction.issuedAt,
        activeTransaction.renewCount,
        returnedAt,
      );

      const updatedTransaction = await txn.transaction.update({
        where: { id: activeTransaction.id },
        data: { returnedAt },
        include: {
          user: { select: USER_PUBLIC_SELECT },
          bookCopy: { include: { book: { select: BOOK_PUBLIC_FIELDS } } },
        },
      });

      await txn.bookCopy.update({
        where: { id: activeTransaction.bookCopyId },
        data: { status: BookCopyStatus.AVAILABLE },
      });

      return {
        ...updatedTransaction,
        dueDate,
        fine,
        isOverdue: fine > 0,
        message:
          fine > 0
            ? `Book returned. Fine of Rs. ${fine} is applicable`
            : `Book returned in time. No fines applicable.`,
      };
    });
  }

  async renewBook(
    dto: RenewBookDto,
    userId: string,
    role: Role,
  ): Promise<
    Prisma.TransactionGetPayload<{
      include: {
        user: { select: typeof USER_PUBLIC_SELECT };
        bookCopy: { include: { book: { select: typeof BOOK_PUBLIC_FIELDS } } };
      };
    }> & { dueDate: Date; message: string }
  > {
    return this.prisma.$transaction(async (txn: Prisma.TransactionClient) => {
      const transaction = await txn.transaction.findUnique({
        where: { id: dto.transactionId },
        include: {
          user: { select: USER_PUBLIC_SELECT },
          bookCopy: { include: { book: { select: BOOK_PUBLIC_FIELDS } } },
        },
      });

      if (!transaction) {
        throw new NotFoundException('Transaction not found.');
      }

      if (role === Role.STUDENT && transaction.userId !== userId) {
        throw new BadRequestException(
          'You cannot renew a book borrowed by another user.',
        );
      }

      if (transaction.type !== TransactionType.ISSUE) {
        throw new BadRequestException('Can only renew ISSUE transactions.');
      }

      if (transaction.returnedAt) {
        throw new BadRequestException('This book has been returned.');
      }

      if (!canRenew(transaction.renewCount, transaction.issuedAt)) {
        if (transaction.renewCount >= LENDING_POLICY.MAX_RENEWALS) {
          throw new BadRequestException('Maximum renewals reached.');
        }
        if (isTxnOverdue(transaction.issuedAt, transaction.renewCount)) {
          throw new BadRequestException('Cannot renew an overdue book.');
        }
      }

      const updatedTransaction = await txn.transaction.update({
        where: { id: dto.transactionId },
        data: { renewCount: transaction.renewCount + 1 },
        include: {
          user: { select: USER_PUBLIC_SELECT },
          bookCopy: { include: { book: { select: BOOK_PUBLIC_FIELDS } } },
        },
      });

      const newDueDate = calculateDueDate(
        updatedTransaction.issuedAt,
        updatedTransaction.renewCount,
      );

      return {
        ...updatedTransaction,
        dueDate: newDueDate,
        message: `Book renewed successfully. New due date: ${newDueDate.toISOString().split('T')[0]}`,
      };
    });
  }

  async findAll(
    userId?: string,
    bookCopyId?: string,
    type?: TransactionType,
  ): Promise<
    Transaction[] &
    {
      dueDate: Date | null;
      isOverdue: boolean;
    }[]
  > {
    const where: Record<string, unknown> = {};

    if (userId) where.userId = userId;
    if (bookCopyId) where.bookCopyId = bookCopyId;
    if (type) where.type = type;

    const transactions = await this.prisma.transaction.findMany({
      where,
      include: {
        user: { select: USER_PUBLIC_SELECT },
        bookCopy: { include: { book: { select: BOOK_PUBLIC_FIELDS } } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return transactions.map((transaction: Transaction) => ({
      ...transaction,
      dueDate:
        transaction.type === TransactionType.ISSUE
          ? calculateDueDate(transaction.issuedAt, transaction.renewCount)
          : null,
      isOverdue:
        transaction.type === TransactionType.ISSUE
          ? isTxnOverdue(transaction.issuedAt, transaction.renewCount)
          : false,
    }));
  }

  async findOne(id: string) {
    const transaction = await this.prisma.transaction.findUnique({
      where: { id },
      include: {
        user: { select: USER_PUBLIC_SELECT },
        bookCopy: { include: { book: { select: BOOK_PUBLIC_FIELDS } } },
      },
    });

    if (!transaction) {
      throw new NotFoundException('Transaction not found.');
    }

    const dueDate =
      transaction.type === TransactionType.ISSUE
        ? calculateDueDate(transaction.issuedAt, transaction.renewCount)
        : null;

    const fine =
      transaction.returnedAt && transaction.type === TransactionType.ISSUE
        ? calculateFine(
          transaction.issuedAt,
          transaction.renewCount,
          transaction.returnedAt,
        )
        : null;

    return {
      ...transaction,
      fine,
      dueDate,
      isOverdue:
        transaction.type === TransactionType.ISSUE
          ? isTxnOverdue(transaction.issuedAt, transaction.renewCount)
          : false,
    };
  }

  async getActiveIssues(userId: string) {
    const transactions = await this.prisma.transaction.findMany({
      where: { userId, type: TransactionType.ISSUE, returnedAt: null },
      include: {
        user: { select: USER_PUBLIC_SELECT },
        bookCopy: { include: { book: { select: BOOK_PUBLIC_FIELDS } } },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!transactions) {
      throw new NotFoundException('No books issued to this user.');
    }

    return transactions.map((transaction) => ({
      ...transaction,
      dueDate: calculateDueDate(transaction.issuedAt, transaction.renewCount),
      isOverdue: isTxnOverdue(transaction.issuedAt, transaction.renewCount),
      canRenew: canRenew(transaction.renewCount, transaction.issuedAt),
    }));
  }

  async getOverdueBooks() {
    const activeIssues = await this.prisma.transaction.findMany({
      where: { type: TransactionType.ISSUE, returnedAt: null },
      include: {
        user: { select: USER_PUBLIC_SELECT },
        bookCopy: { include: { book: { select: BOOK_PUBLIC_FIELDS } } },
      },
    });

    return activeIssues
      .filter((transaction) =>
        isTxnOverdue(transaction.issuedAt, transaction.renewCount),
      )
      .map((transaction) => ({
        ...transaction,
        dueDate: calculateDueDate(transaction.issuedAt, transaction.renewCount),
        currentFine: calculateFine(
          transaction.issuedAt,
          transaction.renewCount,
        ),
      }));
  }

  async remove(id: string) {
    const transaction = await this.prisma.transaction.findUnique({
      where: { id },
      include: {
        bookCopy: true,
      },
    });

    if (!transaction) {
      throw new NotFoundException(`Transaction with id ${id} not found.`);
    }

    // If the transaction is an active issue (not returned), update book copy status
    if (transaction.type === TransactionType.ISSUE && !transaction.returnedAt) {
      await this.prisma.bookCopy.update({
        where: { id: transaction.bookCopyId },
        data: { status: BookCopyStatus.AVAILABLE },
      });
    }

    await this.prisma.transaction.delete({
      where: { id },
    });

    return { message: 'Transaction deleted successfully' };
  }
}
