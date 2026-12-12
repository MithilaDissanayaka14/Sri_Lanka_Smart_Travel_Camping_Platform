import { useMutation } from '@tanstack/react-query';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { fetchCurrentUser, registerAccount } from '@/features/auth/services/auth.service';
import type { RegisterPayload } from '@/features/auth/types/auth.types';

export function useRegister() {
  const { setSession } = useAuth();

  return useMutation({
    mutationFn: async (payload: RegisterPayload) => {
      const session = await registerAccount(payload);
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
