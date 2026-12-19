import axios from 'axios';
import type { AxiosInstance } from 'axios';

import { throwApiError } from '@/api/api-error';
import { parseApiResponse } from '@/api/validation';
import { dinerSchema } from '@/features/diners/diner.schemas';
import type { Diner, SaveDinerInput } from '@/features/diners/diner.schemas';

export class DinerApi {
  private readonly api: AxiosInstance;

  constructor(api: AxiosInstance) {
    this.api = api;
  }

  public async getMe(signal: AbortSignal): Promise<Diner | null> {
    try {
      const { data } = await this.api.get<unknown>('/diners/me', { signal });
      return parseApiResponse(dinerSchema, data);
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404)
        return null;
      throwApiError(error);
    }
  }

  public async create(data: SaveDinerInput): Promise<Diner> {
    try {
      const { data: responseData } = await this.api.post<unknown>(
        '/diners',
        data,
      );
      return parseApiResponse(dinerSchema, responseData);
    } catch (error) {
      throwApiError(error);
    }
  }

  public async update(data: SaveDinerInput): Promise<Diner> {
    try {
      const { data: responseData } = await this.api.put<unknown>(
        '/diners/me',
        data,
      );
      return parseApiResponse(dinerSchema, responseData);
    } catch (error) {
      throwApiError(error);
    }
  }

  public async delete(): Promise<void> {
    try {
      await this.api.delete('/diners/me');
    } catch (error) {
      throwApiError(error);
    }
  }
}
