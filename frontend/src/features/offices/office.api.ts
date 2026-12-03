import type { AxiosInstance } from 'axios';
import * as z from 'zod';

import { throwApiError } from '@/api/api-error';
import { parseApiResponse } from '@/api/validation';
import { officeSchema } from '@/features/offices/office.schemas';
import type {
  Office,
  SaveOfficeRequest,
} from '@/features/offices/office.schemas';

export class OfficeApi {
  private readonly api: AxiosInstance;

  constructor(api: AxiosInstance) {
    this.api = api;
  }

  public async getAll(signal: AbortSignal): Promise<Office[]> {
    try {
      const { data } = await this.api.get<unknown>('/offices', { signal });
      return parseApiResponse(z.array(officeSchema), data);
    } catch (error) {
      throwApiError(error);
    }
  }

  public async create(input: SaveOfficeRequest): Promise<Office> {
    try {
      const { data } = await this.api.post<unknown>('/offices', input);
      return parseApiResponse(officeSchema, data);
    } catch (error) {
      throwApiError(error);
    }
  }

  public async update(id: string, input: SaveOfficeRequest): Promise<Office> {
    try {
      const { data } = await this.api.put<unknown>(`/offices/${id}`, input);
      return parseApiResponse(officeSchema, data);
    } catch (error) {
      throwApiError(error);
    }
  }

  public async delete(id: string): Promise<void> {
    try {
      await this.api.delete(`/offices/${id}`);
    } catch (error) {
      throwApiError(error);
    }
  }
}
