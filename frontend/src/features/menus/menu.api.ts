import type { AxiosInstance } from 'axios';
import * as z from 'zod';

import { throwApiError } from '@/api/api-error';
import { parseApiResponse } from '@/api/validation';
import { menuSchema } from '@/features/menus/menu.schemas';
import type { Menu, SaveMenuInput } from '@/features/menus/menu.schemas';

export class MenuApi {
  private readonly api: AxiosInstance;

  constructor(api: AxiosInstance) {
    this.api = api;
  }

  public async getAll(signal: AbortSignal): Promise<Menu[]> {
    try {
      const { data } = await this.api.get<unknown>('/menus', { signal });
      return parseApiResponse(z.array(menuSchema), data);
    } catch (error) {
      throwApiError(error);
    }
  }

  public async create(data: SaveMenuInput): Promise<Menu> {
    try {
      const { data: responseData } = await this.api.post<unknown>('/menus', {
        ...data,
        options: data.options.map(({ name, description, restrictionsId }) => ({
          name,
          description,
          restrictionsId,
        })),
      });
      return parseApiResponse(menuSchema, responseData);
    } catch (error) {
      throwApiError(error);
    }
  }

  public async update({
    id,
    data,
  }: {
    id: string;
    data: SaveMenuInput;
  }): Promise<Menu> {
    try {
      const { data: responseData } = await this.api.put<unknown>(
        `/menus/${id}`,
        data,
      );
      return parseApiResponse(menuSchema, responseData);
    } catch (error) {
      throwApiError(error);
    }
  }

  public async delete(id: string): Promise<void> {
    try {
      await this.api.delete(`/menus/${id}`);
    } catch (error) {
      throwApiError(error);
    }
  }
}
