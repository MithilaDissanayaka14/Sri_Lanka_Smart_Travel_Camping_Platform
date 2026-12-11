import axios, { type AxiosError } from 'axios';
import type { ApiErrorResponse, ApiSuccessResponse } from '@sl-travel/shared-types';
import { env } from '@/config/env';

export class ApiClientError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(message: string, statusCode: number, code: string, details?: unknown) {
    super(message);
    this.name = 'ApiClientError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export const apiClient = axios.create({
  baseURL: env.VITE_API_BASE_URL,
  timeout: 15000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

let accessTokenProvider: (() => string | null) | null = null;

export function registerAccessTokenProvider(provider: () => string | null): void {
  accessTokenProvider = provider;
}

apiClient.interceptors.request.use((config) => {
  const token = accessTokenProvider?.();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorResponse>) => {
    const status = error.response?.status ?? 0;
    const payload = error.response?.data;

    if (payload && payload.success === false && payload.error) {
      return Promise.reject(
        new ApiClientError(
          payload.error.message,
          status,
          payload.error.code,
          payload.error.details,
        ),
      );
    }

    return Promise.reject(
      new ApiClientError(error.message || 'Network request failed', status, 'NETWORK_ERROR'),
    );
  },
);

export async function unwrapApiResponse<T>(
  promise: Promise<{ data: ApiSuccessResponse<T> }>,
): Promise<T> {
  const response = await promise;
  return response.data.data;
}
