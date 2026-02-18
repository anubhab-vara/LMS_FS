import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const IssueBookSchema = z.object({
  bookCopyId: z.uuid('Invalid book ID'),
  userId: z.uuid('Invalid user ID'),
});

export class IssueBookDto extends createZodDto(IssueBookSchema) {}
