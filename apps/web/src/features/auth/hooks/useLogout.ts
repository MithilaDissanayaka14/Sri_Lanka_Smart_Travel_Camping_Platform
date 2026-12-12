import { useMutation } from '@tanstack/react-query';
import { useAuth } from '@/features/auth/hooks/useAuth';

export function useLogout() {
  const { logout } = useAuth();

  return useMutation({
    mutationFn: logout,
  });
}
