import * as z from 'zod';

import { entityMetadataSchema } from '@/api/schemas';

export const dinerSchema = entityMetadataSchema.extend({
  name: z.string(),
  userId: z.uuid(),
  officeId: z.uuid(),
  departmentId: z.uuid(),
  dietaryRestrictionIds: z.array(z.uuid()),
});

export const saveDinerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Enter your name.')
    .max(255, 'Use at most 255 characters.'),
  officeId: z.uuid({ error: 'Select an office.' }),
  departmentId: z.uuid({ error: 'Select a department.' }),
  dietaryRestrictionIds: z.array(z.uuid()),
});

export type Diner = z.infer<typeof dinerSchema>;
export type SaveDinerInput = z.infer<typeof saveDinerSchema>;
