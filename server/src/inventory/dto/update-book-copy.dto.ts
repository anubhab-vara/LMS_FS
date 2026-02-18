import { BookCopyStatus } from 'generated/prisma/client';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const UpdateBookCopySchema = z.object({
  status: z.enum(BookCopyStatus).optional(),
});

export class UpdateBookCopyDto extends createZodDto(UpdateBookCopySchema) {}
