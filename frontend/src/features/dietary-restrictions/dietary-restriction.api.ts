import type { AxiosInstance } from 'axios';
import * as z from 'zod';

import { throwApiError } from '@/api/api-error';
import { parseApiResponse } from '@/api/validation';
import { dietaryRestrictionSchema } from '@/features/dietary-restrictions/dietary-restriction.schemas';
import type {
  DietaryRestriction,
  SaveDietaryRestrictionInput,
} from '@/features/dietary-restrictions/dietary-restriction.schemas';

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

  public async create(
    data: SaveDietaryRestrictionInput,
  ): Promise<DietaryRestriction> {
    try {
      const { data: responseData } = await this.api.post<unknown>(
        '/dietary-restrictions',
        data,
      );
      return parseApiResponse(dietaryRestrictionSchema, responseData);
    } catch (error) {
      throwApiError(error);
    }
  }

  public async update({
    id,
    data,
  }: {
    id: string;
    data: SaveDietaryRestrictionInput;
  }): Promise<DietaryRestriction> {
    try {
      const { data: responseData } = await this.api.put<unknown>(
        `/dietary-restrictions/${id}`,
        data,
      );
      return parseApiResponse(dietaryRestrictionSchema, responseData);
    } catch (error) {
      throwApiError(error);
    }
  }

  public async delete(id: string): Promise<void> {
    try {
      await this.api.delete(`/dietary-restrictions/${id}`);
    } catch (error) {
      throwApiError(error);
    }
  }
}
