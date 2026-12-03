import * as z from 'zod';

import { entityMetadataSchema } from '@/api/schemas';

export const departmentSchema = entityMetadataSchema.extend({
  name: z.string(),
  description: z.string(),
});

export const saveDepartmentSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Enter a department name.')
    .max(100, 'Use at most 100 characters.'),
  description: z.string().trim().max(255, 'Use at most 255 characters.'),
});

export type Department = z.infer<typeof departmentSchema>;
export type SaveDepartmentRequest = z.infer<typeof saveDepartmentSchema>;
