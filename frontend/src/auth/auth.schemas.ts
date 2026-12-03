import * as z from 'zod';

import { emailSchema } from '@/api/schemas';

export const loginRequestSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Enter your password.'),
});

export const loginResponseSchema = z.object({ jwt: z.string().min(1) });

export const authPayloadSchema = z.object({
  userId: z.uuid(),
  role: z.enum(['USER', 'ADMIN']),
  exp: z.number().positive(),
});

export type LoginRequest = z.infer<typeof loginRequestSchema>;
