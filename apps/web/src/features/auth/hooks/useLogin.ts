import { useMutation } from '@tanstack/react-query';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { fetchCurrentUser, loginAccount } from '@/features/auth/services/auth.service';
import type { LoginPayload } from '@/features/auth/types/auth.types';

export function useLogin() {
  const { setSession } = useAuth();

  return useMutation({
    mutationFn: async (payload: LoginPayload) => {
      const session = await loginAccount(payload);
      // Set access token in memory first, then verify /users/me per spec.
      setSession(session);
      try {
        const verifiedUser = await fetchCurrentUser();
        const verifiedSession = { user: verifiedUser, tokens: session.tokens };
        setSession(verifiedSession);
        return verifiedSession;
      } catch {
        return session;
      }
    },
  });
}
