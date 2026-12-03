import type { AxiosInstance } from 'axios';

import { throwApiError } from '@/api/api-error';
import type {
  Office,
  SaveOfficeRequest,
} from '@/features/offices/office.types';

export class OfficeApi {
  private readonly api: AxiosInstance;

  constructor(api: AxiosInstance) {
    this.api = api;
  }

  public async getAll(signal: AbortSignal): Promise<Office[]> {
    try {
      const { data } = await this.api.get<Office[]>('/offices', { signal });
      return data;
    } catch (error) {
      throwApiError(error);
    }
  }

  public async create(input: SaveOfficeRequest): Promise<Office> {
    try {
      const { data } = await this.api.post<Office>('/offices', input);
      return data;
    } catch (error) {
      throwApiError(error);
    }
  }

  public async update(id: string, input: SaveOfficeRequest): Promise<Office> {
    try {
      const { data } = await this.api.put<Office>(`/offices/${id}`, input);
      return data;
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
