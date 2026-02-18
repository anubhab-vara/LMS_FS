import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const RenewBookSchema = z.object({
  transactionId: z.uuid('Invalid Transaction ID'),
});

export class RenewBookDto extends createZodDto(RenewBookSchema) {}
