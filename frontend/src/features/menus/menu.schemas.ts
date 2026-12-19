import * as z from 'zod';

import { entityMetadataSchema } from '@/api/schemas';

export const menuOptionSchema = entityMetadataSchema.extend({
  menuId: z.uuid(),
  name: z.string(),
  description: z.string(),
  restrictionsId: z.array(z.uuid()),
});

export const menuSchema = entityMetadataSchema.extend({
  date: z.iso.date(),
  deadlineAt: z.iso.datetime({ offset: true }),
  title: z.string(),
  description: z.string(),
  createdByUserId: z.uuid(),
  options: z.array(menuOptionSchema),
});

export const saveMenuOptionSchema = z.object({
  id: z.uuid().optional(),
  name: z
    .string()
    .trim()
    .min(1, 'Enter an option name.')
    .max(100, 'Use at most 100 characters.'),
  description: z.string().trim().max(255, 'Use at most 255 characters.'),
  restrictionsId: z.array(z.uuid()),
});

export const saveMenuSchema = z.object({
  date: z.iso.date({ error: 'Enter a valid delivery date.' }),
  deadlineAt: z.iso.datetime({
    local: true,
    offset: true,
    error: 'Enter a valid order deadline.',
  }),
  title: z
    .string()
    .trim()
    .min(1, 'Enter a menu title.')
    .max(100, 'Use at most 100 characters.'),
  description: z.string().trim().max(255, 'Use at most 255 characters.'),
  options: z.array(saveMenuOptionSchema),
});

export type Menu = z.infer<typeof menuSchema>;
export type MenuOption = z.infer<typeof menuOptionSchema>;
export type SaveMenuInput = z.infer<typeof saveMenuSchema>;
