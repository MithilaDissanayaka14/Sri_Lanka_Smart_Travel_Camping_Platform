import type { ReactNode } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { PreferencesProvider } from '@/app/providers/PreferencesProvider';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { queryClient } from '@/lib/query-client';

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <ErrorBoundary>
      <PreferencesProvider>
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      </PreferencesProvider>
    </ErrorBoundary>
  );
}
