import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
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

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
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
let refreshHandler: (() => Promise<string | null>) | null = null;
let inflightRefresh: Promise<string | null> | null = null;

export function registerAccessTokenProvider(provider: () => string | null): void {
  accessTokenProvider = provider;
}

export function registerRefreshHandler(handler: (() => Promise<string | null>) | null): void {
  refreshHandler = handler;
}

function isAuthLifecycleEndpoint(url?: string): boolean {
  if (!url) {
    return false;
  }
  return (
    url.includes('/auth/login') || url.includes('/auth/register') || url.includes('/auth/refresh')
  );
}

function normalizeAxiosError(error: AxiosError<ApiErrorResponse>): ApiClientError {
  const status = error.response?.status ?? 0;
  const payload = error.response?.data;

  if (payload && payload.success === false && payload.error) {
    return new ApiClientError(
      payload.error.message,
      status,
      payload.error.code,
      payload.error.details,
    );
  }

  return new ApiClientError(
    error.message || 'Network request failed',
    status,
    status === 0 ? 'NETWORK_ERROR' : 'HTTP_ERROR',
  );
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
  async (error: AxiosError<ApiErrorResponse>) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;
    const status = error.response?.status ?? 0;

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthLifecycleEndpoint(originalRequest.url) &&
      refreshHandler
    ) {
      originalRequest._retry = true;

      if (!inflightRefresh) {
        inflightRefresh = refreshHandler().finally(() => {
          inflightRefresh = null;
        });
      }

      const newToken = await inflightRefresh;
      if (newToken) {
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(originalRequest);
      }
    }

    return Promise.reject(normalizeAxiosError(error));
  },
);

export async function unwrapApiResponse<T>(
  promise: Promise<{ data: ApiSuccessResponse<T> }>,
): Promise<T> {
  const response = await promise;
  return response.data.data;
}
