import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const CreateBookCopySchema = z.object({
  bookId: z.uuid('Invalid Book ID'),
});

export class CreateBookCopyDto extends createZodDto(CreateBookCopySchema) {}
