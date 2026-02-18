import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateBookDto, UpdateBookDto } from './dto';
import { BookModel } from 'generated/prisma/models';

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateBookDto): Promise<BookModel> {
    const existingBook = await this.prisma.book.findUnique({
      where: { isbn: dto.isbn },
    });

    if (existingBook) {
      throw new ConflictException('Book with this ISBN already exists.');
    }

    return this.prisma.book.create({
      data: dto,
      include: {
        _count: {
          select: {
            copies: true,
          },
        },
      },
    });
  }

  async findAll(search?: string, category?: string): Promise<BookModel[]> {
    const where: Record<string, unknown> = {};

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { author: { contains: search, mode: 'insensitive' } },
        { isbn: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (category) {
      where.category = { equals: category, mode: 'insensitive' };
    }

    return this.prisma.book.findMany({
      where,
      include: {
        _count: {
          select: { copies: true },
        },
        copies: {
          select: {
            id: true,
            status: true,
            createdAt: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string): Promise<BookModel> {
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: {
        copies: {
          select: {
            id: true,
            status: true,
            createdAt: true,
          },
        },
        _count: {
          select: { copies: true },
        },
      },
    });

    if (!book) {
      throw new NotFoundException(`Book with ID ${id} not found`);
    }

    return book;
  }

  async update(id: string, dto: UpdateBookDto): Promise<BookModel> {
    await this.findOne(id);

    if (dto.isbn) {
      const existingBook = await this.prisma.book.findFirst({
        where: {
          isbn: dto.isbn,
          id: { not: id },
        },
      });

      if (existingBook) {
        throw new ConflictException('Book with this ISBN already exists');
      }
    }

    return this.prisma.book.update({
      where: { id },
      data: dto,
      include: {
        _count: {
          select: { copies: true },
        },
      },
    });
  }

  async remove(id: string): Promise<{ message: string }> {
    await this.findOne(id);

    await this.prisma.book.delete({
      where: { id },
    });

    return { message: 'Book deleted successfully' };
  }
}
