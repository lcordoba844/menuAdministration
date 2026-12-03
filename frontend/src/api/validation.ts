import type * as z from 'zod';

import { throwApiError } from '@/api/api-error';

export function parseApiResponse<T>(schema: z.ZodType<T>, data: unknown): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    throwApiError(result.error);
  }
  return result.data;
}
