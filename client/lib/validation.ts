import { Role } from "@/types";
import * as z from "zod/v4";

export const loginFormSchema = z.object({
  email: z.email("Invalid email address"),
  password: z.string().min(1, "Password is required")
});

export const registerFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(100, "Name must be at most 100 characters"),
  email: z.email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters")
});

export const createUserFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(100, "Name must be at most 100 characters"),
  email: z.email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(Role)
});

export const updateUserFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(100, "Name must be at most 100 characters"),
  email: z.email("Invalid email address"),
  role: z.enum(Role)
});

export const createBookFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(255, "Title must be at most 255 characters"),
  author: z
    .string()
    .trim()
    .min(1, "Author is required")
    .max(255, "Author must be at most 255 characters"),
  isbn: z
    .string()
    .trim()
    .min(10, "ISBN must be at least 10 characters")
    .max(20, "ISBN must be at most 20 characters"),
  category: z
    .string()
    .trim()
    .min(1, "Category is required")
    .max(100, "Category must be at most 100 characters")
});

export const updateBookFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(255, "Title must be at most 255 characters"),
  author: z
    .string()
    .trim()
    .min(1, "Author is required")
    .max(255, "Author must be at most 255 characters"),
  category: z
    .string()
    .trim()
    .min(1, "Category is required")
    .max(100, "Category must be at most 100 characters")
});

export type LoginFormValues = z.infer<typeof loginFormSchema>;
export type RegisterFormValues = z.infer<typeof registerFormSchema>;
export type CreateUserFormValues = z.infer<typeof createUserFormSchema>;
export type UpdateUserFormValues = z.infer<typeof updateUserFormSchema>;
export type CreateBookFormValues = z.infer<typeof createBookFormSchema>;
export type UpdateBookFormValues = z.infer<typeof updateBookFormSchema>;
