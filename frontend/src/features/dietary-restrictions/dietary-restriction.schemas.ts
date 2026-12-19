import * as z from 'zod';

import { entityMetadataSchema } from '@/api/schemas';

export const dietaryRestrictionSchema = entityMetadataSchema.extend({
  name: z.string(),
  description: z.string(),
});

export const saveDietaryRestrictionSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Enter a dietary restriction name.')
    .max(100, 'Use at most 100 characters.'),
  description: z.string().trim().max(255, 'Use at most 255 characters.'),
});

export type DietaryRestriction = z.infer<typeof dietaryRestrictionSchema>;
export type SaveDietaryRestrictionInput = z.infer<
  typeof saveDietaryRestrictionSchema
>;
