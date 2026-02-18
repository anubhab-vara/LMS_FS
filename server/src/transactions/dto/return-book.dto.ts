import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const ReturnBookSchema = z.object({
  transactionId: z.uuid('Invalid Transaction ID'),
});

export class ReturnBookDto extends createZodDto(ReturnBookSchema) { }
