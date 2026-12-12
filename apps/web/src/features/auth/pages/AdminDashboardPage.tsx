import { useQuery } from '@tanstack/react-query';
import { ShieldCheck } from 'lucide-react';
import { LoadingState } from '@/components/common/LoadingState';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { AUTH_COPY } from '@/features/auth/data/auth.i18n';
import { fetchAdminUsers } from '@/features/auth/services/auth.service';
import { useLanguage } from '@/hooks/useLanguage';

export function AdminDashboardPage() {
  const { language } = useLanguage();
  const copy = AUTH_COPY[language].account;

  const usersQuery = useQuery({
    queryKey: ['users', 'admin-list'],
    queryFn: fetchAdminUsers,
  });

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Card className="p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest text-gold">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="font-heading text-2xl font-bold text-ink">{copy.adminTitle}</h1>
            <p className="text-sm text-ink-muted">{copy.adminSubtitle}</p>
          </div>
        </div>

        <div className="mt-6">
          {usersQuery.isPending ? <LoadingState /> : null}
          {usersQuery.isError ? (
            <Alert tone="error">
              <div className="flex items-center justify-between gap-3">
                <span>{(usersQuery.error as Error).message}</span>
                <Button size="sm" variant="secondary" onClick={() => void usersQuery.refetch()}>
                  {copy.retryButton}
                </Button>
              </div>
            </Alert>
          ) : null}

          {usersQuery.isSuccess ? (
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-left text-sm">
                <thead className="bg-surface-elevated text-xs text-ink-muted uppercase">
                  <tr>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Language</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {usersQuery.data.map((u) => (
                    <tr key={u.id}>
                      <td className="px-4 py-3 font-medium text-ink">{u.fullName}</td>
                      <td className="px-4 py-3 text-ink-muted">{u.email}</td>
                      <td className="px-4 py-3">
                        <Badge tone={u.role === 'ADMIN' ? 'gold' : 'sage'}>{u.role}</Badge>
                      </td>
                      <td className="px-4 py-3 uppercase text-ink-muted">{u.preferredLanguage}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </div>
      </Card>
    </div>
  );
}
