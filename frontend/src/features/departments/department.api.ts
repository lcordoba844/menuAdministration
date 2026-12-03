import type { AxiosInstance } from 'axios';

import { throwApiError } from '@/api/api-error';
import type {
  Department,
  SaveDepartmentRequest,
} from '@/features/departments/department.types';

export class DepartmentApi {
  private readonly api: AxiosInstance;

  constructor(api: AxiosInstance) {
    this.api = api;
  }

  public async getAll(signal: AbortSignal): Promise<Department[]> {
    try {
      const { data } = await this.api.get<Department[]>('/departments', {
        signal,
      });
      return data;
    } catch (error) {
      throwApiError(error);
    }
  }

  public async create(input: SaveDepartmentRequest): Promise<Department> {
    try {
      const { data } = await this.api.post<Department>('/departments', input);
      return data;
    } catch (error) {
      throwApiError(error);
    }
  }

  public async update(
    id: string,
    input: SaveDepartmentRequest,
  ): Promise<Department> {
    try {
      const { data } = await this.api.put<Department>(
        `/departments/${id}`,
        input,
      );
      return data;
    } catch (error) {
      throwApiError(error);
    }
  }

  public async delete(id: string): Promise<void> {
    try {
      await this.api.delete(`/departments/${id}`);
    } catch (error) {
      throwApiError(error);
    }
  }
}
