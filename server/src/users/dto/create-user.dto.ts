import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const CreateUserSchema = z.object({
  name: z.string().min(1, 'Name is required.').max(100),
  email: z.email('Invalid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
  role: z.enum(['ADMIN', 'LIBRARIAN', 'STUDENT']).optional().default('STUDENT'),
});

export class CreateUserDto extends createZodDto(CreateUserSchema) {}
