import { useState } from 'react';
import { Check, EyeOff, Flag, XCircle } from 'lucide-react';
import type { AdminReviewItemDto, ReviewModerationState } from '@sl-travel/shared-types';
import { LoadingState } from '@/components/common/LoadingState';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { RejectReasonModal } from '@/features/admin/components/RejectReasonModal';
import { ModerationBadge } from '@/features/admin/components/StatusBadges';
import {
  useAdminReviewModerationMutation,
  useAdminReviewsQuery,
} from '@/features/admin/hooks/useAdminQueries';
import type { AdminReviewFilters } from '@/features/admin/services/admin.service';

export function AdminReviewsPage() {
  const [filters, setFilters] = useState<AdminReviewFilters>({
    page: 1,
    limit: 15,
    state: '',
    isReport: '',
    search: '',
  });

  const [reasonModalTarget, setReasonModalTarget] = useState<{
    item: AdminReviewItemDto;
    state: 'REJECTED' | 'HIDDEN';
  } | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const query = useAdminReviewsQuery(filters);
  const mutation = useAdminReviewModerationMutation();

  const handleApprove = async (item: AdminReviewItemDto) => {
    setFeedback(null);
    await mutation.mutateAsync({ id: item.id, moderationState: 'APPROVED' });
    setFeedback(`Approved review item on "${item.targetName}".`);
  };

  const handleReasonSubmit = async (reason: string) => {
    if (!reasonModalTarget) return;
    setFeedback(null);
    await mutation.mutateAsync({
      id: reasonModalTarget.item.id,
      moderationState: reasonModalTarget.state,
      reason,
    });
    setFeedback(
      `Marked item on "${reasonModalTarget.item.targetName}" as ${reasonModalTarget.state}.`,
    );
    setReasonModalTarget(null);
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-heading text-xl font-bold text-ink">Reviews &amp; Community Reports</h2>
        <p className="text-sm text-ink-muted">
          Moderate user reviews and flagged reports separately from factual destination records.
        </p>
      </div>

      {feedback ? <Alert tone="success">{feedback}</Alert> : null}

      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <Input
            id="rev-search"
            label="Search reviews & reports"
            placeholder="Place, author, comment..."
            value={filters.search ?? ''}
            onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value, page: 1 }))}
          />

          <select
            aria-label="Filter by moderation state"
            value={filters.state ?? ''}
            onChange={(e) =>
              setFilters((p) => ({
                ...p,
                state: e.target.value as ReviewModerationState | '',
                page: 1,
              }))
            }
            className="h-11 rounded-xl border border-border bg-surface px-3 text-sm text-ink"
          >
            <option value="">All States</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
            <option value="HIDDEN">Hidden</option>
          </select>

          <select
            aria-label="Filter by report type"
            value={filters.isReport ?? ''}
            onChange={(e) =>
              setFilters((p) => ({
                ...p,
                isReport: e.target.value as '' | 'true' | 'false',
                page: 1,
              }))
            }
            className="h-11 rounded-xl border border-border bg-surface px-3 text-sm text-ink"
          >
            <option value="">Reviews &amp; Reports</option>
            <option value="true">Flagged Reports Only</option>
            <option value="false">Reviews Only</option>
          </select>
        </div>
      </Card>

      {query.isPending ? <LoadingState label="Loading moderation queue..." /> : null}
      {query.isError ? <Alert tone="error">{(query.error as Error).message}</Alert> : null}

      {query.isSuccess ? (
        <Card className="overflow-hidden">
          {query.data.items.length === 0 ? (
            <div className="p-8 text-center text-sm text-ink-muted">
              No community reviews or flagged reports recorded in the database yet.
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {query.data.items.map((item) => (
                <li key={item.id} className="flex flex-wrap items-start justify-between gap-4 p-4">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <ModerationBadge status={item.moderationState} />
                      {item.isReport ? (
                        <Badge tone="danger">
                          <Flag className="mr-1 inline h-3 w-3" /> Report
                        </Badge>
                      ) : null}
                      <span className="text-xs text-ink-muted">
                        {item.targetName} · {item.authorName}
                      </span>
                    </div>
                    <p className="text-sm text-ink">{item.comment}</p>
                    {item.decisionReason ? (
                      <p className="text-xs text-red-700 dark:text-red-300">
                        Decision note: {item.decisionReason}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex gap-1.5">
                    <Button size="sm" onClick={() => void handleApprove(item)}>
                      <Check className="mr-1 h-3.5 w-3.5" /> Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setReasonModalTarget({ item, state: 'HIDDEN' })}
                    >
                      <EyeOff className="mr-1 h-3.5 w-3.5" /> Hide
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setReasonModalTarget({ item, state: 'REJECTED' })}
                    >
                      <XCircle className="mr-1 h-3.5 w-3.5 text-red-600" /> Reject
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      ) : null}

      <RejectReasonModal
        open={Boolean(reasonModalTarget)}
        title={`${reasonModalTarget?.state === 'HIDDEN' ? 'Hide' : 'Reject'} Review Item`}
        description="Provide a moderation explanation preserved in the audit log."
        submitLabel="Confirm Decision"
        isSubmitting={mutation.isPending}
        onCancel={() => setReasonModalTarget(null)}
        onConfirm={handleReasonSubmit}
      />
    </div>
  );
}
