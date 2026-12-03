import type { AxiosInstance } from 'axios';

import { throwApiError } from '@/api/api-error';
import { parseApiResponse } from '@/api/validation';
import {
  completeSetupResponseSchema,
  setupStatusSchema,
} from '@/features/setup/setup.schemas';
import type {
  CompleteSetupRequest,
  CompleteSetupResponse,
  SetupStatus,
} from '@/features/setup/setup.schemas';

export class SetupApi {
  private readonly api: AxiosInstance;

  constructor(api: AxiosInstance) {
    this.api = api;
  }

  public async getStatus(signal: AbortSignal): Promise<SetupStatus> {
    try {
      const { data } = await this.api.get<unknown>('/setup/status', {
        signal,
      });
      return parseApiResponse(setupStatusSchema, data);
    } catch (error) {
      throwApiError(error);
    }
  }

  public async complete(
    input: CompleteSetupRequest,
  ): Promise<CompleteSetupResponse> {
    try {
      const { data } = await this.api.post<unknown>('/setup', input);
      return parseApiResponse(completeSetupResponseSchema, data);
    } catch (error) {
      throwApiError(error);
    }
  }
}
