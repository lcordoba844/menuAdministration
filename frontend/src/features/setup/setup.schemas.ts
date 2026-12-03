import * as z from 'zod';

import { emailSchema } from '@/api/schemas';

export const setupStatusSchema = z.object({ setupRequired: z.boolean() });

export const completeSetupRequestSchema = z.object({
  email: emailSchema,
  password: z
    .string()
    .min(1, 'Enter a password.')
    .min(8, 'Use at least 8 characters.'),
  language: z.string().trim().min(1, 'Choose a language.'),
});

export const setupFormSchema = completeSetupRequestSchema
  .extend({ confirmation: z.string().min(1, 'Confirm your password.') })
  .refine((values) => values.password === values.confirmation, {
    path: ['confirmation'],
    message: 'Passwords must match.',
  });

export const completeSetupResponseSchema = z.object({
  id: z.uuid(),
  email: z.email(),
});

export type SetupStatus = z.infer<typeof setupStatusSchema>;
export type CompleteSetupRequest = z.infer<typeof completeSetupRequestSchema>;
export type CompleteSetupResponse = z.infer<typeof completeSetupResponseSchema>;
export type SetupFormValues = z.infer<typeof setupFormSchema>;
