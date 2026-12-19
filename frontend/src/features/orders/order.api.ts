import type { AxiosInstance } from 'axios';
import * as z from 'zod';

import { throwApiError } from '@/api/api-error';
import { parseApiResponse } from '@/api/validation';
import { orderSchema } from '@/features/orders/order.schemas';
import type { Order, SaveOrderInput } from '@/features/orders/order.schemas';

export class OrderApi {
  private readonly api: AxiosInstance;

  constructor(api: AxiosInstance) {
    this.api = api;
  }

  public async getAll(menuId: string, signal: AbortSignal): Promise<Order[]> {
    try {
      const { data } = await this.api.get<unknown>(`/menus/${menuId}/orders`, {
        signal,
      });
      return parseApiResponse(z.array(orderSchema), data);
    } catch (error) {
      throwApiError(error);
    }
  }

  public async create({
    menuId,
    data,
  }: {
    menuId: string;
    data: SaveOrderInput;
  }): Promise<Order> {
    try {
      const { data: responseData } = await this.api.post<unknown>(
        `/menus/${menuId}/orders`,
        data,
      );
      return parseApiResponse(orderSchema, responseData);
    } catch (error) {
      throwApiError(error);
    }
  }

  public async update({
    menuId,
    id,
    data,
  }: {
    menuId: string;
    id: string;
    data: SaveOrderInput;
  }): Promise<Order> {
    try {
      const { data: responseData } = await this.api.put<unknown>(
        `/menus/${menuId}/orders/${id}`,
        data,
      );
      return parseApiResponse(orderSchema, responseData);
    } catch (error) {
      throwApiError(error);
    }
  }

  public async delete({
    menuId,
    id,
  }: {
    menuId: string;
    id: string;
  }): Promise<void> {
    try {
      await this.api.delete(`/menus/${menuId}/orders/${id}`);
    } catch (error) {
      throwApiError(error);
    }
  }
}
