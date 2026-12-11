import { create, isAxiosError, type AxiosRequestConfig } from 'axios';

import { API_BASE_URL } from '@/constants/endpoints';

export const apiClient = create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

export class ApiError extends Error {
  status?: number;
  isNetworkError: boolean;

  constructor(message: string, status?: number, isNetworkError = false) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.isNetworkError = isNetworkError;
  }
}

export interface RetryOptions {
  retries?: number;
  baseDelayMs?: number;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  if (isAxiosError(error)) {
    const status = error?.response?.status;
    const isNetwork = !error?.response;
    const message =
      error?.message ||
      (isNetwork ? 'Network request failed' : 'API request failed');
    return new ApiError(message, status, isNetwork);
  }

  if (error instanceof Error) {
    return new ApiError(error?.message);
  }

  return new ApiError('Unexpected error occurred');
}

function isRetryable(error: ApiError): boolean {
  if (error?.isNetworkError) return true;
  if (error?.status === 429) return true;
  if (error?.status !== undefined && error?.status >= 500) return true;
  return false;
}

export async function apiGet<T>(
  endpoint: string,
  config?: AxiosRequestConfig,
  retryOptions?: RetryOptions
): Promise<T> {
  const maxRetries = retryOptions?.retries ?? 3;
  const baseDelayMs = retryOptions?.baseDelayMs ?? 500;

  let lastError: ApiError = new ApiError('Request failed');

  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    try {
      const response = await apiClient?.get<T>(endpoint, config);
      return response?.data;
    } catch (error: unknown) {
      lastError = toApiError(error);

      const canRetry = attempt < maxRetries && isRetryable(lastError);
      if (!canRetry) {
        throw lastError;
      }

      const jitter = Math.floor(Math.random() * 150);
      const delayMs = baseDelayMs * Math.pow(2, attempt) + jitter;
      await sleep(delayMs);
    }
  }

  throw lastError;
}
