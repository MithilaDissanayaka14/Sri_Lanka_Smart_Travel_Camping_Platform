import { createContext, useContext } from 'react';
import type { UserSummary } from '@sl-travel/shared-types';
import type { AuthSessionResponse, AuthStatus } from '@/features/auth/types/auth.types';

export interface AuthContextValue {
  user: UserSummary | null;
  status: AuthStatus;
  isAuthenticated: boolean;
  setSession: (session: AuthSessionResponse) => void;
  clearSession: () => void;
  refreshUser: () => Promise<UserSummary | null>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuthContext(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuthContext must be used within AuthProvider');
  }
  return ctx;
}
