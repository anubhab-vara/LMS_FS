import { Prisma } from 'generated/prisma/client';

export const USER_PUBLIC_SELECT = {
  id: true,
  name: true,
  email: true,
  role: true,
  createdAt: true,
} as const satisfies Prisma.UserSelect;

export const BOOK_PUBLIC_FIELDS = {
  id: true,
  title: true,
  author: true,
  isbn: true,
} as const satisfies Prisma.BookSelect;
