import axios from 'axios';

export abstract class ApiError extends Error {
  readonly status: number | undefined;

  constructor(message: string, status?: number, cause?: unknown) {
    super(message, { cause });
    this.status = status;
  }
}

export class ApplicationError extends ApiError {
  override name = 'ApplicationError';
}

export class ApiFailureError extends ApiError {
  override name = 'ApiFailureError';
}

export function throwApiError(error: unknown): never {
  if (axios.isCancel(error)) throw error;
  if (error instanceof ApiError) throw error;

  const status = axios.isAxiosError(error) ? error.response?.status : undefined;
  const ErrorClass =
    status !== undefined && status >= 400 && status < 500
      ? ApplicationError
      : ApiFailureError;

  throw new ErrorClass(
    'Unable to complete the request. Please try again.',
    status,
    error,
  );
}
