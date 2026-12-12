import { LogOut, ShieldCheck, UserCircle2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { USER_ROLES } from '@sl-travel/shared-types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { AUTH_COPY } from '@/features/auth/data/auth.i18n';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useLogout } from '@/features/auth/hooks/useLogout';
import { useLanguage } from '@/hooks/useLanguage';

export function AccountPage() {
  const { user } = useAuth();
  const { language } = useLanguage();
  const copy = AUTH_COPY[language].account;
  const logoutMutation = useLogout();
  const navigate = useNavigate();

  if (!user) {
    return null;
  }

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
    navigate('/', { replace: true });
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Card className="p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sage text-forest dark:bg-nature/25 dark:text-sage">
              <UserCircle2 className="h-7 w-7" aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-heading text-2xl font-bold text-ink">{user.fullName}</h1>
              <p className="text-sm text-ink-muted">{user.email}</p>
            </div>
          </div>

          <Badge tone={user.role === USER_ROLES.ADMIN ? 'gold' : 'sage'}>{user.role}</Badge>
        </div>

        <p className="mt-4 text-sm text-ink-muted">{copy.profileSubtitle}</p>

        <dl className="mt-6 grid gap-4 rounded-2xl border border-border bg-surface-elevated p-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium text-ink-muted">{copy.roleLabel}</dt>
            <dd className="mt-1 text-sm font-semibold text-ink">{user.role}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-ink-muted">{copy.languageLabel}</dt>
            <dd className="mt-1 text-sm font-semibold text-ink uppercase">
              {user.preferredLanguage}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-ink-muted">{copy.statusLabel}</dt>
            <dd className="mt-1 text-sm font-semibold text-nature dark:text-gold">
              {copy.activeText}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-ink-muted">{copy.memberSinceLabel}</dt>
            <dd className="mt-1 text-sm font-semibold text-ink">
              {new Date(user.createdAt).toLocaleDateString()}
            </dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          {user.role === USER_ROLES.ADMIN ? (
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 rounded-xl bg-forest px-4 py-2.5 text-sm font-semibold text-warm-white hover:bg-nature dark:bg-nature dark:hover:bg-nature-dark"
            >
              <ShieldCheck className="h-4 w-4 text-gold" aria-hidden="true" />
              <span>{copy.adminLink}</span>
            </Link>
          ) : (
            <span />
          )}

          <Button variant="secondary" onClick={handleLogout} disabled={logoutMutation.isPending}>
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>{copy.logoutButton}</span>
          </Button>
        </div>
      </Card>
    </div>
  );
}
