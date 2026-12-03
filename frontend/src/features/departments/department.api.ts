import type { AxiosInstance } from 'axios';
import * as z from 'zod';

import { throwApiError } from '@/api/api-error';
import { parseApiResponse } from '@/api/validation';
import { departmentSchema } from '@/features/departments/department.schemas';
import type {
  Department,
  SaveDepartmentRequest,
} from '@/features/departments/department.schemas';

export class DepartmentApi {
  private readonly api: AxiosInstance;

  constructor(api: AxiosInstance) {
    this.api = api;
  }

  public async getAll(signal: AbortSignal): Promise<Department[]> {
    try {
      const { data } = await this.api.get<unknown>('/departments', {
        signal,
      });
      return parseApiResponse(z.array(departmentSchema), data);
    } catch (error) {
      throwApiError(error);
    }
  }

  public async create(input: SaveDepartmentRequest): Promise<Department> {
    try {
      const { data } = await this.api.post<unknown>('/departments', input);
      return parseApiResponse(departmentSchema, data);
    } catch (error) {
      throwApiError(error);
    }
  }

  public async update(
    id: string,
    input: SaveDepartmentRequest,
  ): Promise<Department> {
    try {
      const { data } = await this.api.put<unknown>(`/departments/${id}`, input);
      return parseApiResponse(departmentSchema, data);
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
