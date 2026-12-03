import type { AxiosInstance } from 'axios';

import { throwApiError } from '@/api/api-error';
import { parseApiResponse } from '@/api/validation';
import { loginResponseSchema } from '@/auth/auth.schemas';

export class AuthApi {
  private readonly api: AxiosInstance;

  constructor(api: AxiosInstance) {
    this.api = api;
  }

  public async login(email: string, password: string): Promise<string> {
    try {
      const { data } = await this.api.post<unknown>('/auth/login', {
        email,
        password,
      });
      return parseApiResponse(loginResponseSchema, data).jwt;
    } catch (error) {
      throwApiError(error);
    }
  }
}
