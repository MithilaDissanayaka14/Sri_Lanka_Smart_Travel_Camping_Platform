import { useState } from 'react';
import { Shield, UserCheck, UserX } from 'lucide-react';
import type { AdminUserDto, UserRole } from '@sl-travel/shared-types';
import { LoadingState } from '@/components/common/LoadingState';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { ConfirmActionDialog } from '@/features/admin/components/ConfirmActionDialog';
import {
  useAdminUsersQuery,
  useAdminUserUpdateMutation,
} from '@/features/admin/hooks/useAdminQueries';
import type { AdminUserFilters } from '@/features/admin/services/admin.service';
import { useAuth } from '@/features/auth/hooks/useAuth';

export function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [filters, setFilters] = useState<AdminUserFilters>({
    page: 1,
    limit: 20,
    search: '',
    role: '',
    isActive: '',
  });

  const [pendingChange, setPendingChange] = useState<{
    target: AdminUserDto;
    role?: UserRole;
    isActive?: boolean;
    summary: string;
  } | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const usersQuery = useAdminUsersQuery(filters);
  const mutation = useAdminUserUpdateMutation();

  const applyConfirmedUpdate = async () => {
    if (!pendingChange) return;
    setFeedback(null);
    setErrorMsg(null);
    try {
      await mutation.mutateAsync({
        id: pendingChange.target.id,
        payload: {
          role: pendingChange.role,
          isActive: pendingChange.isActive,
        },
      });
      setFeedback(`Updated governance permissions for ${pendingChange.target.email}.`);
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setPendingChange(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-heading text-xl font-bold text-ink">Users &amp; Role Governance</h2>
        <p className="text-sm text-ink-muted">
          View registered accounts (never exposing password hashes or tokens) and apply audited
          status or role changes.
        </p>
      </div>

      {feedback ? <Alert tone="success">{feedback}</Alert> : null}
      {errorMsg ? <Alert tone="error">{errorMsg}</Alert> : null}

      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <Input
            id="user-search"
            label="Search users"
            placeholder="Name or email..."
            value={filters.search ?? ''}
            onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value, page: 1 }))}
          />

          <select
            aria-label="Filter by role"
            value={filters.role ?? ''}
            onChange={(e) =>
              setFilters((p) => ({ ...p, role: e.target.value as UserRole | '', page: 1 }))
            }
            className="h-11 rounded-xl border border-border bg-surface px-3 text-sm text-ink"
          >
            <option value="">All Roles</option>
            <option value="ADMIN">ADMIN</option>
            <option value="USER">USER</option>
          </select>

          <select
            aria-label="Filter by account status"
            value={filters.isActive ?? ''}
            onChange={(e) =>
              setFilters((p) => ({
                ...p,
                isActive: e.target.value as '' | 'true' | 'false',
                page: 1,
              }))
            }
            className="h-11 rounded-xl border border-border bg-surface px-3 text-sm text-ink"
          >
            <option value="">All Statuses</option>
            <option value="true">Active</option>
            <option value="false">Deactivated</option>
          </select>
        </div>
      </Card>

      {usersQuery.isPending ? <LoadingState label="Loading users..." /> : null}
      {usersQuery.isError ? (
        <Alert tone="error">{(usersQuery.error as Error).message}</Alert>
      ) : null}

      {usersQuery.isSuccess ? (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="bg-surface-elevated text-xs text-ink-muted uppercase">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Language</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3 text-right">Governance Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {usersQuery.data.items.map((u) => {
                  const isSelf = u.id === currentUser?.id;
                  return (
                    <tr key={u.id}>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-ink">
                          {u.fullName}{' '}
                          {isSelf ? (
                            <span className="text-xs font-normal text-nature">(You)</span>
                          ) : null}
                        </p>
                        <p className="text-xs text-ink-muted">{u.email}</p>
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone={u.role === 'ADMIN' ? 'gold' : 'sage'}>{u.role}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone={u.isActive ? 'forest' : 'danger'}>
                          {u.isActive ? 'Active' : 'Deactivated'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 uppercase text-xs text-ink-muted">
                        {u.preferredLanguage}
                      </td>
                      <td className="px-4 py-3 text-xs text-ink-muted">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1.5">
                          <Button
                            size="sm"
                            variant="secondary"
                            disabled={isSelf}
                            onClick={() =>
                              setPendingChange({
                                target: u,
                                isActive: !u.isActive,
                                summary: u.isActive
                                  ? `Deactivate "${u.email}" and revoke all active refresh sessions?`
                                  : `Reactivate "${u.email}"?`,
                              })
                            }
                          >
                            {u.isActive ? (
                              <>
                                <UserX className="mr-1 h-3.5 w-3.5 text-red-600" /> Deactivate
                              </>
                            ) : (
                              <>
                                <UserCheck className="mr-1 h-3.5 w-3.5 text-forest" /> Reactivate
                              </>
                            )}
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            disabled={isSelf}
                            onClick={() =>
                              setPendingChange({
                                target: u,
                                role: u.role === 'ADMIN' ? 'USER' : 'ADMIN',
                                summary:
                                  u.role === 'ADMIN'
                                    ? `Demote "${u.email}" from ADMIN to USER and revoke refresh tokens?`
                                    : `Promote "${u.email}" to ADMIN? Only promote trusted platform operators.`,
                              })
                            }
                          >
                            <Shield className="mr-1 h-3.5 w-3.5 text-gold-deep" />
                            {u.role === 'ADMIN' ? 'Demote' : 'Make Admin'}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      ) : null}

      <ConfirmActionDialog
        open={Boolean(pendingChange)}
        title="Confirm Account Governance Change"
        description={pendingChange?.summary ?? ''}
        confirmLabel="Apply & Record Audit"
        tone="primary"
        isSubmitting={mutation.isPending}
        onCancel={() => setPendingChange(null)}
        onConfirm={applyConfirmedUpdate}
      />
    </div>
  );
}
