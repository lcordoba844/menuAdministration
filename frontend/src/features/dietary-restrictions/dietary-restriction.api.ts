import type { AxiosInstance } from 'axios';
import * as z from 'zod';

import { throwApiError } from '@/api/api-error';
import { parseApiResponse } from '@/api/validation';
import { dietaryRestrictionSchema } from '@/features/dietary-restrictions/dietary-restriction.schemas';
import type { DietaryRestriction } from '@/features/dietary-restrictions/dietary-restriction.schemas';

export class DietaryRestrictionApi {
  private readonly api: AxiosInstance;

  constructor(api: AxiosInstance) {
    this.api = api;
  }

  public async getAll(signal: AbortSignal): Promise<DietaryRestriction[]> {
    try {
      const { data } = await this.api.get<unknown>('/dietary-restrictions', {
        signal,
      });
      return parseApiResponse(z.array(dietaryRestrictionSchema), data);
    } catch (error) {
      throwApiError(error);
    }
  }
}
