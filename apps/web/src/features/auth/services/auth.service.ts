import type { ApiSuccessResponse, UserSummary } from '@sl-travel/shared-types';
import { apiClient, unwrapApiResponse } from '@/lib/api-client';
import type {
  AuthSessionResponse,
  LoginPayload,
  RegisterPayload,
} from '@/features/auth/types/auth.types';

export async function loginAccount(payload: LoginPayload): Promise<AuthSessionResponse> {
  return unwrapApiResponse(
    apiClient.post<ApiSuccessResponse<AuthSessionResponse>>('/auth/login', payload),
  );
}

export async function registerAccount(payload: RegisterPayload): Promise<AuthSessionResponse> {
  return unwrapApiResponse(
    apiClient.post<ApiSuccessResponse<AuthSessionResponse>>('/auth/register', payload),
  );
}

export async function refreshSession(): Promise<AuthSessionResponse> {
  return unwrapApiResponse(
    apiClient.post<ApiSuccessResponse<AuthSessionResponse>>('/auth/refresh', {}),
  );
}

export async function logoutAccount(): Promise<{ loggedOut: boolean }> {
  return unwrapApiResponse(
    apiClient.post<ApiSuccessResponse<{ loggedOut: boolean }>>('/auth/logout', {}),
  );
}

export async function changeAccountPassword(payload: {
  currentPassword: string;
  newPassword: string;
}): Promise<AuthSessionResponse> {
  return unwrapApiResponse(
    apiClient.patch<ApiSuccessResponse<AuthSessionResponse>>('/auth/password', payload),
  );
}

export async function fetchCurrentUser(): Promise<UserSummary> {
  return unwrapApiResponse(apiClient.get<ApiSuccessResponse<UserSummary>>('/users/me'));
}

export async function fetchAdminUsers(): Promise<UserSummary[]> {
  return unwrapApiResponse(apiClient.get<ApiSuccessResponse<UserSummary[]>>('/users'));
}
