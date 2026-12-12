import type { AuthTokens, SupportedLanguage, UserSummary } from '@sl-travel/shared-types';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  preferredLanguage?: SupportedLanguage;
}

export interface AuthSessionResponse {
  user: UserSummary;
  tokens: AuthTokens;
}

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';
