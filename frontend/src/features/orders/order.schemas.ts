import * as z from 'zod';

import { entityMetadataSchema } from '@/api/schemas';

export const orderSchema = entityMetadataSchema.extend({
  menuId: z.uuid(),
  placedByUserId: z.uuid(),
  targetKind: z.enum(['self', 'guest', 'user']),
  targetDinerId: z.uuid().nullable(),
  targetDinerName: z.string().nullable(),
  targetGuestName: z.string().nullable(),
  menuOptionId: z.uuid().nullable(),
  comment: z.string(),
  lockedAt: z.iso.datetime({ offset: true }).nullable(),
});

export const saveOrderSchema = z.object({
  menuOptionId: z.uuid().nullable(),
  comment: z.string().trim(),
});

export const orderFormSchema = saveOrderSchema.extend({
  menuOptionId: z.union([
    z.literal(''),
    z.uuid({ error: 'Select a menu option or no meal.' }),
  ]),
});

export type Order = z.infer<typeof orderSchema>;
export type SaveOrderInput = z.infer<typeof saveOrderSchema>;
export type OrderFormValues = z.infer<typeof orderFormSchema>;
