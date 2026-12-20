import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import type { UserSummary } from '@sl-travel/shared-types';
import { AuthContext } from '@/features/auth/providers/auth-context';
import {
  fetchCurrentUser,
  logoutAccount,
  refreshSession,
} from '@/features/auth/services/auth.service';
import type { AuthSessionResponse, AuthStatus } from '@/features/auth/types/auth.types';
import { registerAccessTokenProvider, registerRefreshHandler } from '@/lib/api-client';
import { queryClient } from '@/lib/query-client';

interface AuthProviderProps {
  children: ReactNode;
  skipInitialRestore?: boolean;
}

export function AuthProvider({ children, skipInitialRestore = false }: AuthProviderProps) {
  const accessTokenRef = useRef<string | null>(null);
  const initialRefresh = useRef<Promise<AuthSessionResponse> | null>(null);
  const [user, setUser] = useState<UserSummary | null>(null);
  const [status, setStatus] = useState<AuthStatus>(
    skipInitialRestore ? 'unauthenticated' : 'loading',
  );

  const clearSession = useCallback(() => {
    accessTokenRef.current = null;
    setUser(null);
    setStatus('unauthenticated');
    queryClient.removeQueries({ queryKey: ['auth'] });
    queryClient.removeQueries({ queryKey: ['users'] });
    queryClient.removeQueries({ queryKey: ['admin'] });
    queryClient.removeQueries({ queryKey: ['packing-checklists'] });
  }, []);

  const setSession = useCallback((session: AuthSessionResponse) => {
    accessTokenRef.current = session.tokens.accessToken;
    setUser(session.user);
    setStatus('authenticated');
    queryClient.setQueryData(['auth', 'me'], session.user);
  }, []);

  const refreshAccessToken = useCallback(async (): Promise<string | null> => {
    try {
      const session = await refreshSession();
      accessTokenRef.current = session.tokens.accessToken;
      setUser(session.user);
      setStatus('authenticated');
      queryClient.setQueryData(['auth', 'me'], session.user);
      return session.tokens.accessToken;
    } catch {
      clearSession();
      return null;
    }
  }, [clearSession]);

  const refreshUser = useCallback(async (): Promise<UserSummary | null> => {
    try {
      const currentUser = await fetchCurrentUser();
      setUser(currentUser);
      setStatus('authenticated');
      queryClient.setQueryData(['auth', 'me'], currentUser);
      return currentUser;
    } catch {
      clearSession();
      return null;
    }
  }, [clearSession]);

  const logout = useCallback(async () => {
    try {
      if (accessTokenRef.current) {
        await logoutAccount();
      }
    } catch {
      // Clear local session even if server session was already expired/revoked
    } finally {
      clearSession();
    }
  }, [clearSession]);

  useEffect(() => {
    registerAccessTokenProvider(() => accessTokenRef.current);
    registerRefreshHandler(refreshAccessToken);
    return () => {
      registerRefreshHandler(null);
    };
  }, [refreshAccessToken]);

  useEffect(() => {
    if (skipInitialRestore) {
      return;
    }

    let cancelled = false;

    const restore = async () => {
      try {
        // Strict Mode replays this effect. Share the request so both runs don't rotate one cookie.
        initialRefresh.current ??= refreshSession().finally(() => {
          initialRefresh.current = null;
        });
        const session = await initialRefresh.current;
        if (cancelled) {
          return;
        }
        accessTokenRef.current = session.tokens.accessToken;
        const profile = await fetchCurrentUser();
        if (cancelled) {
          return;
        }
        setUser(profile);
        setStatus('authenticated');
        queryClient.setQueryData(['auth', 'me'], profile);
      } catch {
        if (!cancelled) {
          clearSession();
        }
      }
    };

    void restore();

    return () => {
      cancelled = true;
    };
  }, [clearSession, skipInitialRestore]);

  return (
    <AuthContext.Provider
      value={{
        user,
        status,
        isAuthenticated: status === 'authenticated' && user !== null,
        setSession,
        clearSession,
        refreshUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
