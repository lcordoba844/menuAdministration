import * as z from 'zod';

import { emailSchema } from '@/api/schemas';

const roleSchema = z.enum(['USER', 'MENU_MANAGER', 'ADMIN']);

export const loginRequestSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Enter your password.'),
});

export const loginResponseSchema = z.object({ jwt: z.string().min(1) });

export const authPayloadSchema = z.object({
  userId: z.uuid(),
  role: roleSchema,
  exp: z.number().positive(),
});

export type LoginRequest = z.infer<typeof loginRequestSchema>;

export const sessionUserSchema = z.object({
  id: z.uuid(),
  role: roleSchema,
  permissions: z.array(z.string()),
});

export type SessionUser = z.infer<typeof sessionUserSchema>;
