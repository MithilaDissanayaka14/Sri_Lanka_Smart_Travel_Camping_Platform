import { useState } from 'react';
import { Check, ExternalLink, Info, XCircle } from 'lucide-react';
import type {
  AdminSubmissionDto,
  ModerationStatus,
  SubmissionTargetType,
} from '@sl-travel/shared-types';
import { LoadingState } from '@/components/common/LoadingState';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { RejectReasonModal } from '@/features/admin/components/RejectReasonModal';
import { ModerationBadge } from '@/features/admin/components/StatusBadges';
import {
  useAdminSubmissionMutations,
  useAdminSubmissionsQuery,
} from '@/features/admin/hooks/useAdminQueries';
import type { AdminSubmissionFilters } from '@/features/admin/services/admin.service';

export function AdminSubmissionsPage() {
  const [filters, setFilters] = useState<AdminSubmissionFilters>({
    page: 1,
    limit: 12,
    status: 'PENDING',
    entityType: '',
    search: '',
  });

  const [selected, setSelected] = useState<AdminSubmissionDto | null>(null);
  const [rejectTarget, setRejectTarget] = useState<AdminSubmissionDto | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const query = useAdminSubmissionsQuery(filters);
  const mutations = useAdminSubmissionMutations();

  const handleApprove = async (item: AdminSubmissionDto) => {
    setFeedback(null);
    await mutations.approve.mutateAsync({ id: item.id });
    setFeedback(
      `Approved submission "${item.titleEn}". Note: moderation approval does not mark the record OFFICIALLY_VERIFIED.`,
    );
    setSelected(null);
  };

  const handleReject = async (reason: string) => {
    if (!rejectTarget) return;
    setFeedback(null);
    await mutations.reject.mutateAsync({ id: rejectTarget.id, reason });
    setFeedback(`Rejected submission "${rejectTarget.titleEn}". Reason recorded.`);
    setRejectTarget(null);
    setSelected(null);
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-heading text-xl font-bold text-ink">Community Submission Queue</h2>
        <p className="text-sm text-ink-muted">
          Review submitted destination or camping proposals before moderation approval.
        </p>
      </div>

      <Alert tone="info">
        <div className="flex items-start gap-2 text-xs">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            <strong>Governance Rule:</strong> Approving a submission only sets moderation status to{' '}
            <code>APPROVED</code>. Official verification requires independent source evidence and
            explicit verification status updates.
          </span>
        </div>
      </Alert>

      {feedback ? <Alert tone="success">{feedback}</Alert> : null}

      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <Input
            id="sub-search"
            label="Search submissions"
            placeholder="Title, district, submitter..."
            value={filters.search ?? ''}
            onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value, page: 1 }))}
          />

          <select
            aria-label="Filter by submission status"
            value={filters.status ?? ''}
            onChange={(e) =>
              setFilters((p) => ({
                ...p,
                status: e.target.value as ModerationStatus | '',
                page: 1,
              }))
            }
            className="h-11 rounded-xl border border-border bg-surface px-3 text-sm text-ink"
          >
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>

          <select
            aria-label="Filter by entity type"
            value={filters.entityType ?? ''}
            onChange={(e) =>
              setFilters((p) => ({
                ...p,
                entityType: e.target.value as SubmissionTargetType | '',
                page: 1,
              }))
            }
            className="h-11 rounded-xl border border-border bg-surface px-3 text-sm text-ink"
          >
            <option value="">All Types</option>
            <option value="DESTINATION">Destination</option>
            <option value="CAMPING_SITE">Camping Site</option>
          </select>
        </div>
      </Card>

      {query.isPending ? <LoadingState label="Loading submission queue..." /> : null}
      {query.isError ? <Alert tone="error">{(query.error as Error).message}</Alert> : null}

      {query.isSuccess ? (
        <div className="grid gap-6 lg:grid-cols-5">
          <Card className="overflow-hidden lg:col-span-3">
            {query.data.items.length === 0 ? (
              <div className="p-8 text-center text-sm text-ink-muted">
                No submissions match the selected queue filter.
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {query.data.items.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 p-4 hover:bg-surface-elevated/40"
                  >
                    <button
                      type="button"
                      onClick={() => setSelected(item)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone="neutral">{item.entityType}</Badge>
                        <ModerationBadge status={item.status} />
                      </div>
                      <p className="mt-1.5 font-semibold text-ink">{item.titleEn}</p>
                      <p className="text-xs text-ink-muted">
                        {item.districtEn} · Submitted{' '}
                        {new Date(item.createdAt).toLocaleDateString()}
                        {item.submitterName ? ` by ${item.submitterName}` : ''}
                      </p>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <Button size="sm" variant="secondary" onClick={() => setSelected(item)}>
                        Inspect
                      </Button>
                      {item.status === 'PENDING' ? (
                        <>
                          <Button
                            size="sm"
                            onClick={() => void handleApprove(item)}
                            disabled={mutations.approve.isPending}
                          >
                            <Check className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => setRejectTarget(item)}
                          >
                            <XCircle className="mr-1 h-3.5 w-3.5 text-red-600" aria-hidden="true" />
                            Reject
                          </Button>
                        </>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="p-5 lg:col-span-2">
            {selected ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-heading text-base font-bold text-ink">{selected.titleEn}</h3>
                  <ModerationBadge status={selected.status} />
                </div>

                <dl className="space-y-2 text-xs">
                  <div>
                    <dt className="font-semibold text-ink-muted">Type &amp; District</dt>
                    <dd className="text-ink">
                      {selected.entityType} · {selected.districtEn}
                    </dd>
                  </div>
                  {selected.submitterNotes ? (
                    <div>
                      <dt className="font-semibold text-ink-muted">Submitter Notes</dt>
                      <dd className="text-ink">{selected.submitterNotes}</dd>
                    </div>
                  ) : null}
                  {selected.evidenceUrl ? (
                    <div>
                      <dt className="font-semibold text-ink-muted">Evidence Link</dt>
                      <dd>
                        <a
                          href={selected.evidenceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-forest hover:underline dark:text-sage"
                        >
                          Open reference <ExternalLink className="h-3 w-3" />
                        </a>
                      </dd>
                    </div>
                  ) : null}
                  {selected.decisionReason ? (
                    <div>
                      <dt className="font-semibold text-ink-muted">Decision / Rejection Reason</dt>
                      <dd className="text-red-700 dark:text-red-300">{selected.decisionReason}</dd>
                    </div>
                  ) : null}
                </dl>

                <div>
                  <p className="text-xs font-semibold text-ink-muted">Proposed Payload</p>
                  <pre className="mt-1 max-h-60 overflow-auto rounded-xl border border-border bg-surface p-3 text-[11px] text-ink">
                    {JSON.stringify(selected.proposedPayload, null, 2)}
                  </pre>
                </div>
              </div>
            ) : (
              <div className="flex h-full min-h-[200px] items-center justify-center text-center text-sm text-ink-muted">
                Select a submission to inspect submitted fields, notes, and evidence.
              </div>
            )}
          </Card>
        </div>
      ) : null}

      <RejectReasonModal
        open={Boolean(rejectTarget)}
        title={`Reject Submission "${rejectTarget?.titleEn ?? ''}"`}
        description="Rejection reason is mandatory and will be preserved in moderation history."
        isSubmitting={mutations.reject.isPending}
        onCancel={() => setRejectTarget(null)}
        onConfirm={handleReject}
      />
    </div>
  );
}
