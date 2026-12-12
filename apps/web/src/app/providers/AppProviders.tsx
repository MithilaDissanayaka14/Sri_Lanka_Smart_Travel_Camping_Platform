import type { ReactNode } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { PreferencesProvider } from '@/app/providers/PreferencesProvider';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { AuthProvider } from '@/features/auth/providers/AuthProvider';
import { queryClient } from '@/lib/query-client';

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <ErrorBoundary>
      <PreferencesProvider>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>{children}</AuthProvider>
        </QueryClientProvider>
      </PreferencesProvider>
    </ErrorBoundary>
  );
}
