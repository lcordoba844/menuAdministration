import * as z from 'zod';

import { entityMetadataSchema } from '@/api/schemas';

export const officeSchema = entityMetadataSchema.extend({
  name: z.string(),
  city: z.string(),
  country: z.string(),
  address: z.string(),
});

export const saveOfficeSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Enter an office name.')
    .max(100, 'Use at most 100 characters.'),
  city: z
    .string()
    .trim()
    .min(1, 'Enter a city.')
    .max(100, 'Use at most 100 characters.'),
  country: z
    .string()
    .trim()
    .min(1, 'Enter a country.')
    .max(100, 'Use at most 100 characters.'),
  address: z
    .string()
    .trim()
    .min(1, 'Enter an address.')
    .max(255, 'Use at most 255 characters.'),
});

export type Office = z.infer<typeof officeSchema>;
export type SaveOfficeRequest = z.infer<typeof saveOfficeSchema>;
