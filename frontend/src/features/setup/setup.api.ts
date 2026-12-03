import type { AxiosInstance } from 'axios';

import { throwApiError } from '@/api/api-error';
import type {
  CompleteSetupRequest,
  CompleteSetupResponse,
  SetupStatus,
} from '@/features/setup/setup.types';

export class SetupApi {
  private readonly api: AxiosInstance;

  constructor(api: AxiosInstance) {
    this.api = api;
  }

  public async getStatus(signal: AbortSignal): Promise<SetupStatus> {
    try {
      const { data } = await this.api.get<SetupStatus>('/setup/status', {
        signal,
      });
      return data;
    } catch (error) {
      throwApiError(error);
    }
  }

  public async complete(
    input: CompleteSetupRequest,
  ): Promise<CompleteSetupResponse> {
    try {
      const { data } = await this.api.post<CompleteSetupResponse>(
        '/setup',
        input,
      );
      return data;
    } catch (error) {
      throwApiError(error);
    }
  }
}
