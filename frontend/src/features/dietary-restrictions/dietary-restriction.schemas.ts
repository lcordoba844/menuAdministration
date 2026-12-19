import * as z from 'zod';

import { entityMetadataSchema } from '@/api/schemas';

export const dietaryRestrictionSchema = entityMetadataSchema.extend({
  name: z.string(),
  description: z.string(),
});

export type DietaryRestriction = z.infer<typeof dietaryRestrictionSchema>;
