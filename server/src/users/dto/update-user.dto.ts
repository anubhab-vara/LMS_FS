import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const UpdateUserSchema = z.object({
  name: z.string().min(1, 'Name is required.').max(100).optional(),
  email: z.email('Invalid email address.').optional(),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters.')
    .optional(),
  role: z.enum(['ADMIN', 'LIBRARIAN', 'STUDENT']).optional().default('STUDENT'),
});

export class UpdateUserDto extends createZodDto(UpdateUserSchema) {}
