export enum Role {
  ADMIN = "ADMIN",
  LIBRARIAN = "LIBRARIAN",
  STUDENT = "STUDENT",
}

export enum BookCopyStatus {
  AVAILABLE = "AVAILABLE",
  ISSUED = "ISSUED",
}

export enum TransactionType {
  ISSUE = "ISSUE",
  RETURN = "RETURN",
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  createdAt: string;
  updatedAt: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  category: string;
  createdAt: string;
  updatedAt: string;
  copies?: BookCopy[];
  _count?: {
    copies: number;
  };
}

export interface BookCopy {
  id: string;
  bookId: string;
  status: BookCopyStatus;
  createdAt: string;
  updatedAt: string;
  book?: Book;
}

export interface Transaction {
  id: string;
  userId: string;
  bookCopyId: string;
  type: TransactionType;
  issuedAt: string;
  returnedAt: string | null;
  renewCount: number;
  createdAt: string;
  updatedAt: string;
  user?: User;
  bookCopy?: BookCopy & { book?: Book };
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  email: string;
  password: string;
  name: string;
}

export interface CreateBookDto {
  title: string;
  author: string;
  isbn: string;
  category: string;
}

export interface UpdateBookDto {
  title?: string;
  author?: string;
  category?: string;
}

export interface CreateUserDto {
  email: string;
  password: string;
  name: string;
  role?: Role;
}

export interface UpdateUserDto {
  email?: string;
  name?: string;
  role?: Role;
}

export interface IssueBookDto {
  userId: string;
  bookCopyId: string;
}

export interface ReturnBookDto {
  transactionId: string;
}

export interface RenewBookDto {
  transactionId: string;
}

export interface AuthResponse {
  accessToken: string;
}

export interface ApiError {
  statusCode: number;
  message: string | string[];
  error: string;
}

export function isApiError(error: unknown): error is ApiError {
  return (
    typeof error === "object" &&
    error !== null &&
    "statusCode" in error &&
    "message" in error
  );
}