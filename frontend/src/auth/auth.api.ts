import type { AxiosInstance } from 'axios';

import { throwApiError } from '@/api/api-error';
import { parseApiResponse } from '@/api/validation';
import { loginResponseSchema, sessionUserSchema } from '@/auth/auth.schemas';
import type { SessionUser } from '@/auth/auth.schemas';

export class AuthApi {
  private readonly api: AxiosInstance;

  constructor(api: AxiosInstance) {
    this.api = api;
  }

  public async getMe(signal: AbortSignal): Promise<SessionUser> {
    try {
      const { data } = await this.api.get<unknown>('/auth/me', { signal });
      return parseApiResponse(sessionUserSchema, data);
    } catch (error) {
      throwApiError(error);
    }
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
