import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookCopyDto, UpdateBookCopyDto } from './dto';
import { BookCopyStatus } from 'generated/prisma/client';
import { BOOK_PUBLIC_FIELDS } from 'src/common/constants/select-fields.constants';
import { BookCopyModel } from 'generated/prisma/models';

@Injectable()
export class InventoryService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateBookCopyDto): Promise<BookCopyModel> {
    const book = await this.prisma.book.findUnique({
      where: { id: dto.bookId },
    });

    if (!book) {
      throw new NotFoundException(`Book with ID ${dto.bookId} not found`);
    }

    return this.prisma.bookCopy.create({
      data: {
        bookId: dto.bookId,
        status: BookCopyStatus.AVAILABLE,
      },
      include: {
        book: {
          select: {
            id: true,
            title: true,
            author: true,
            isbn: true,
          },
        },
      },
    });
  }

  async createMultiple(
    bookId: string,
    count: number,
  ): Promise<{ message: string; copies: BookCopyModel[] }> {
    if (count < 1 || count > 100) {
      throw new BadRequestException('Count must be between 1 and 100');
    }

    const book = await this.prisma.book.findUnique({
      where: { id: bookId },
    });

    if (!book) {
      throw new NotFoundException(`Book with ID ${bookId} not found`);
    }

    const copies = await this.prisma.bookCopy.createManyAndReturn({
      data: Array.from({ length: count }, () => ({
        bookId,
        status: BookCopyStatus.AVAILABLE,
      })),
    });

    return {
      message: `Successfully created ${count} copies`,
      copies,
    };
  }

  async findAll(
    bookId?: string,
    status?: BookCopyStatus,
  ): Promise<BookCopyModel[]> {
    const where: Record<string, unknown> = {};

    if (bookId) {
      where.bookId = bookId;
    }

    if (status) {
      where.status = status;
    }

    return this.prisma.bookCopy.findMany({
      where,
      include: {
        book: {
          select: BOOK_PUBLIC_FIELDS,
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const bookCopy = await this.prisma.bookCopy.findUnique({
      where: { id },
      include: {
        book: {
          select: {
            id: true,
            title: true,
            author: true,
            isbn: true,
            category: true,
          },
        },
        transactions: {
          orderBy: { createdAt: 'desc' },
          take: 10,
          select: {
            id: true,
            type: true,
            issuedAt: true,
            returnedAt: true,
            renewCount: true,
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
    });

    if (!bookCopy) {
      throw new NotFoundException(`Book copy with ID ${id} not found`);
    }

    return bookCopy;
  }

  async findAvailableCopy(bookId: string): Promise<BookCopyModel | null> {
    return this.prisma.bookCopy.findFirst({
      where: {
        bookId,
        status: BookCopyStatus.AVAILABLE,
      },
    });
  }

  async update(id: string, dto: UpdateBookCopyDto): Promise<BookCopyModel> {
    await this.findOne(id);

    return this.prisma.bookCopy.update({
      where: { id },
      data: dto,
      include: {
        book: {
          select: {
            id: true,
            title: true,
            author: true,
            isbn: true,
          },
        },
      },
    });
  }

  async remove(id: string): Promise<{ message: string }> {
    const bookCopy = await this.findOne(id);

    if (bookCopy.status === BookCopyStatus.ISSUED) {
      throw new BadRequestException(
        'Cannot delete a book copy that is currently issued',
      );
    }

    await this.prisma.bookCopy.delete({
      where: { id },
    });

    return { message: 'Book copy deleted successfully' };
  }
}
