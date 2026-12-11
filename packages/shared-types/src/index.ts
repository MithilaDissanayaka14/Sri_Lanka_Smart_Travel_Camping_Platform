export const USER_ROLES = {
  USER: 'USER',
  ADMIN: 'ADMIN',
} as const;

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];

export const SUPPORTED_LANGUAGES = {
  EN: 'en',
  SI: 'si',
} as const;

export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[keyof typeof SUPPORTED_LANGUAGES];

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  meta?: Record<string, unknown>;
  timestamp: string;
}

export interface ApiErrorDetail {
  code: string;
  message: string;
  details?: unknown;
}

export interface ApiErrorResponse {
  success: false;
  error: ApiErrorDetail;
  path: string;
  timestamp: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
}

export interface GeoPoint {
  latitude: number;
  longitude: number;
}

export interface UserSummary {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  preferredLanguage: SupportedLanguage;
  isActive: boolean;
  createdAt: string;
}

export interface AuthTokens {
  accessToken: string;
  expiresInSeconds: number;
}

export interface HealthCheckStatus {
  status: 'ok' | 'degraded';
  service: string;
  version: string;
  timestamp: string;
  checks: {
    database: 'up' | 'down';
  };
}
