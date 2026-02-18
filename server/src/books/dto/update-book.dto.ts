import { createZodDto } from 'nestjs-zod';
import z from 'zod';

export const UpdateBookSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255),
  author: z.string().min(1, 'Author is required').max(255),
  isbn: z.string().min(10, 'ISBN must be at least 10 characters').max(20),
  category: z.string().min(1, 'Category is required').max(100),
});

export class UpdateBookDto extends createZodDto(UpdateBookSchema) {}
