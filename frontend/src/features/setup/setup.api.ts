import { isCancel } from 'axios';
import type { AxiosInstance } from 'axios';

import { toApiError } from '@/api/api-error';
import type {
  CompleteSetupRequest,
  CompleteSetupResponse,
  SetupStatus,
} from '@/features/setup/setup.types';

const errorMessages = {
  400: 'Enter a valid email and a password of at least 8 characters.',
  409: 'Platform setup is already complete. Please sign in.',
};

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
      if (isCancel(error)) throw error;
      throw toApiError(error, errorMessages);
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
      throw toApiError(error, errorMessages);
    }
  }
}
