import * as z from 'zod';

export const emailSchema = z
  .string()
  .trim()
  .min(1, 'Enter an email address.')
  .pipe(z.email({ error: 'Enter a valid email address.' }));

export const entityMetadataSchema = z.object({
  id: z.uuid(),
  enabled: z.boolean(),
  createdAt: z.iso.datetime({ offset: true }),
  updatedAt: z.iso.datetime({ offset: true }),
});
