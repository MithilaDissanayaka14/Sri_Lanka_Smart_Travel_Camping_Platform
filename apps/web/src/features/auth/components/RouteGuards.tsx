import { ShieldAlert } from 'lucide-react';
import { Link, Navigate, Outlet, useLocation } from 'react-router';
import { USER_ROLES } from '@sl-travel/shared-types';
import { LoadingState } from '@/components/common/LoadingState';
import { Card } from '@/components/ui/Card';
import { AUTH_COPY } from '@/features/auth/data/auth.i18n';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { sanitizeReturnTo } from '@/features/auth/utils/redirect.util';
import { useLanguage } from '@/hooks/useLanguage';

export function ProtectedRoute() {
  const { status, isAuthenticated } = useAuth();
  const location = useLocation();

  if (status === 'loading') {
    return <LoadingState label="Restoring session..." />;
  }

  if (!isAuthenticated) {
    const requestedPath = sanitizeReturnTo(`${location.pathname}${location.search}`);
    const loginTarget =
      requestedPath !== '/' ? `/login?returnTo=${encodeURIComponent(requestedPath)}` : '/login';
    return <Navigate to={loginTarget} replace />;
  }

  return <Outlet />;
}

export function AdminRoute() {
  const { status, isAuthenticated, user } = useAuth();
  const { language } = useLanguage();
  const copy = AUTH_COPY[language].account;
  const location = useLocation();

  if (status === 'loading') {
    return <LoadingState label="Checking permissions..." />;
  }

  if (!isAuthenticated) {
    const requestedPath = sanitizeReturnTo(`${location.pathname}${location.search}`);
    const loginTarget = requestedPath.startsWith('/admin')
      ? `/admin/login?returnTo=${encodeURIComponent(requestedPath)}`
      : '/admin/login';
    return <Navigate to={loginTarget} replace />;
  }

  if (user?.role !== USER_ROLES.ADMIN) {
    return (
      <Card className="mx-auto max-w-lg p-8 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-700 dark:text-gold">
          <ShieldAlert className="h-6 w-6" aria-hidden="true" />
        </span>
        <h1 className="mt-4 font-heading text-xl font-bold text-ink">{copy.accessDeniedTitle}</h1>
        <p className="mt-2 text-sm text-ink-muted">{copy.accessDeniedBody}</p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center rounded-xl border border-border px-4 py-2 text-sm font-semibold text-ink hover:bg-surface-elevated"
          >
            {AUTH_COPY[language].brandPanel.backToHome}
          </Link>
        </div>
      </Card>
    );
  }

  return <Outlet />;
}
