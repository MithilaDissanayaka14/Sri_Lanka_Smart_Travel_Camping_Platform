import { useAuthContext } from '@/features/auth/providers/auth-context';

export function useAuth() {
  return useAuthContext();
}
