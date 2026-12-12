import { useState } from 'react';
import { Archive, Check, Edit, ImageOff, Plus, XCircle } from 'lucide-react';
import { Link } from 'react-router';
import type {
  AdminDestinationDto,
  ModerationStatus,
  OperationalStatus,
  VerificationStatus,
  VisibilityStatus,
} from '@sl-travel/shared-types';
import { LoadingState } from '@/components/common/LoadingState';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { ConfirmActionDialog } from '@/features/admin/components/ConfirmActionDialog';
import { RejectReasonModal } from '@/features/admin/components/RejectReasonModal';
import {
  ModerationBadge,
  OperationalBadge,
  VerificationStateBadge,
  VisibilityBadge,
} from '@/features/admin/components/StatusBadges';
import {
  useAdminCategoriesQuery,
  useAdminDestinationMutations,
  useAdminDestinationsQuery,
} from '@/features/admin/hooks/useAdminQueries';
import type { AdminDestinationFilters } from '@/features/admin/services/admin.service';

export function AdminDestinationsPage() {
  const [filters, setFilters] = useState<AdminDestinationFilters>({
    page: 1,
    limit: 12,
    search: '',
    district: '',
    categoryId: '',
    moderationStatus: '',
    operationalStatus: '',
    visibility: '',
    verificationStatus: '',
    sortBy: 'updatedAt',
    sortOrder: 'desc',
  });

  const [rejectTarget, setRejectTarget] = useState<AdminDestinationDto | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<AdminDestinationDto | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const destinationsQuery = useAdminDestinationsQuery(filters);
  const categoriesQuery = useAdminCategoriesQuery();
  const mutations = useAdminDestinationMutations();

  const updateFilter = <K extends keyof AdminDestinationFilters>(
    key: K,
    value: AdminDestinationFilters[K],
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  };

  const handleApprove = async (item: AdminDestinationDto) => {
    setFeedback(null);
    await mutations.approve.mutateAsync({ id: item.id });
    setFeedback(
      `Approved moderation for "${item.nameEn}". Verification remains "${item.verificationStatus}".`,
    );
  };

  const handleReject = async (reason: string) => {
    if (!rejectTarget) return;
    setFeedback(null);
    await mutations.reject.mutateAsync({ id: rejectTarget.id, reason });
    setFeedback(`Rejected "${rejectTarget.nameEn}" with reason recorded in audit log.`);
    setRejectTarget(null);
  };

  const handleArchive = async () => {
    if (!archiveTarget) return;
    setFeedback(null);
    await mutations.archive.mutateAsync(archiveTarget.id);
    setFeedback(`Archived "${archiveTarget.nameEn}" (PRIVATE + PERMANENTLY_CLOSED).`);
    setArchiveTarget(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-bold text-ink">Destination Records</h2>
          <p className="text-sm text-ink-muted">
            Manage bilingual destination entries, coordinates, independent states, and provenance.
          </p>
        </div>
        <Link to="/admin/destinations/new">
          <Button size="sm">
            <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Add Destination
          </Button>
        </Link>
      </div>

      {feedback ? <Alert tone="success">{feedback}</Alert> : null}

      {/* Filter Bar */}
      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Input
              id="dest-search"
              label="Search"
              placeholder="Name, slug, district..."
              value={filters.search ?? ''}
              onChange={(e) => updateFilter('search', e.target.value)}
            />
          </div>

          <select
            aria-label="Filter by category"
            value={filters.categoryId ?? ''}
            onChange={(e) => updateFilter('categoryId', e.target.value)}
            className="h-11 rounded-xl border border-border bg-surface px-3 text-sm text-ink"
          >
            <option value="">All Categories</option>
            {(categoriesQuery.data ?? []).map((c) => (
              <option key={c.id} value={c.id}>
                {c.nameEn}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by moderation status"
            value={filters.moderationStatus ?? ''}
            onChange={(e) =>
              updateFilter('moderationStatus', e.target.value as ModerationStatus | '')
            }
            className="h-11 rounded-xl border border-border bg-surface px-3 text-sm text-ink"
          >
            <option value="">All Moderation States</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>

          <select
            aria-label="Filter by verification status"
            value={filters.verificationStatus ?? ''}
            onChange={(e) =>
              updateFilter('verificationStatus', e.target.value as VerificationStatus | '')
            }
            className="h-11 rounded-xl border border-border bg-surface px-3 text-sm text-ink"
          >
            <option value="">All Verification States</option>
            <option value="OFFICIALLY_VERIFIED">Officially Verified</option>
            <option value="COMMUNITY_REPORTED">Community Reported</option>
            <option value="ESTIMATED">Estimated</option>
            <option value="OUTDATED">Outdated</option>
            <option value="UNVERIFIED">Unverified</option>
          </select>

          <select
            aria-label="Filter by operational status"
            value={filters.operationalStatus ?? ''}
            onChange={(e) =>
              updateFilter('operationalStatus', e.target.value as OperationalStatus | '')
            }
            className="h-11 rounded-xl border border-border bg-surface px-3 text-sm text-ink"
          >
            <option value="">All Operational States</option>
            <option value="ACTIVE">Active</option>
            <option value="TEMPORARILY_CLOSED">Temporarily Closed</option>
            <option value="PERMANENTLY_CLOSED">Archived / Permanently Closed</option>
          </select>

          <select
            aria-label="Filter by visibility"
            value={filters.visibility ?? ''}
            onChange={(e) => updateFilter('visibility', e.target.value as VisibilityStatus | '')}
            className="h-11 rounded-xl border border-border bg-surface px-3 text-sm text-ink"
          >
            <option value="">All Visibility States</option>
            <option value="PUBLIC">Public</option>
            <option value="RESTRICTED">Restricted</option>
            <option value="PROTECTED_SENSITIVE">Protected Sensitive</option>
            <option value="PRIVATE">Private</option>
          </select>

          <Input
            id="dest-district-filter"
            label="District"
            placeholder="e.g. Badulla"
            value={filters.district ?? ''}
            onChange={(e) => updateFilter('district', e.target.value)}
          />

          <select
            aria-label="Sort destinations"
            value={`${filters.sortBy ?? 'updatedAt'}:${filters.sortOrder ?? 'desc'}`}
            onChange={(e) => {
              const [sortBy, sortOrder] = e.target.value.split(':') as [
                AdminDestinationFilters['sortBy'],
                'asc' | 'desc',
              ];
              setFilters((prev) => ({ ...prev, sortBy, sortOrder, page: 1 }));
            }}
            className="h-11 rounded-xl border border-border bg-surface px-3 text-sm text-ink"
          >
            <option value="updatedAt:desc">Recently Updated</option>
            <option value="createdAt:desc">Newest Created</option>
            <option value="nameEn:asc">Name (A–Z)</option>
            <option value="featuredOrder:asc">Featured Order</option>
          </select>
        </div>
      </Card>

      {/* Listing */}
      {destinationsQuery.isPending ? <LoadingState label="Loading destinations..." /> : null}
      {destinationsQuery.isError ? (
        <Alert tone="error">{(destinationsQuery.error as Error).message}</Alert>
      ) : null}

      {destinationsQuery.isSuccess ? (
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-4 py-3 text-xs text-ink-muted">
            <span>
              Showing {destinationsQuery.data.items.length} of {destinationsQuery.data.total}{' '}
              destination(s)
            </span>
            <span>
              Page {destinationsQuery.data.page} of {destinationsQuery.data.totalPages}
            </span>
          </div>

          {destinationsQuery.data.items.length === 0 ? (
            <div className="p-8 text-center text-sm text-ink-muted">
              No destinations match your current filters.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-surface-elevated text-xs text-ink-muted uppercase">
                  <tr>
                    <th className="px-4 py-3">Media</th>
                    <th className="px-4 py-3">Destination</th>
                    <th className="px-4 py-3">District / Category</th>
                    <th className="px-4 py-3">Status Dimensions</th>
                    <th className="px-4 py-3">Updated</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {destinationsQuery.data.items.map((item) => (
                    <tr key={item.id} className="align-top hover:bg-surface-elevated/40">
                      <td className="px-4 py-3">
                        <Badge tone={item.hasPrimaryMedia ? 'forest' : 'neutral'}>
                          <ImageOff className="mr-1 inline h-3 w-3" aria-hidden="true" />
                          {item.hasPrimaryMedia ? `${item.mediaCount} linked` : 'Pending upload'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-ink">{item.nameEn}</p>
                        <p className="font-mono text-xs text-ink-muted">{item.slug}</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-ink-muted">
                        <p className="font-medium text-ink">{item.districtEn}</p>
                        <p>{item.categoryName ?? 'Uncategorized'}</p>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          <ModerationBadge status={item.moderationStatus} />
                          <OperationalBadge status={item.operationalStatus} />
                          <VisibilityBadge status={item.visibility} />
                          <VerificationStateBadge status={item.verificationStatus} />
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs whitespace-nowrap text-ink-muted">
                        {new Date(item.updatedAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1.5">
                          <Link to={`/admin/destinations/${item.id}/edit`}>
                            <Button
                              size="sm"
                              variant="secondary"
                              aria-label={`Edit ${item.nameEn}`}
                            >
                              <Edit className="h-3.5 w-3.5" />
                            </Button>
                          </Link>
                          {item.moderationStatus !== 'APPROVED' ? (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => void handleApprove(item)}
                              aria-label={`Approve ${item.nameEn}`}
                              title="Approve moderation"
                            >
                              <Check className="h-3.5 w-3.5 text-forest dark:text-sage" />
                            </Button>
                          ) : null}
                          {item.moderationStatus !== 'REJECTED' ? (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => setRejectTarget(item)}
                              aria-label={`Reject ${item.nameEn}`}
                              title="Reject moderation"
                            >
                              <XCircle className="h-3.5 w-3.5 text-red-600" />
                            </Button>
                          ) : null}
                          {item.operationalStatus !== 'PERMANENTLY_CLOSED' ? (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => setArchiveTarget(item)}
                              aria-label={`Archive ${item.nameEn}`}
                              title="Archive / deactivate"
                            >
                              <Archive className="h-3.5 w-3.5 text-amber-700 dark:text-gold" />
                            </Button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {destinationsQuery.data.totalPages > 1 ? (
            <div className="flex items-center justify-end gap-2 border-t border-border px-4 py-3">
              <Button
                size="sm"
                variant="secondary"
                disabled={(filters.page ?? 1) <= 1}
                onClick={() => setFilters((p) => ({ ...p, page: (p.page ?? 1) - 1 }))}
              >
                Previous
              </Button>
              <Button
                size="sm"
                variant="secondary"
                disabled={(filters.page ?? 1) >= destinationsQuery.data.totalPages}
                onClick={() => setFilters((p) => ({ ...p, page: (p.page ?? 1) + 1 }))}
              >
                Next
              </Button>
            </div>
          ) : null}
        </Card>
      ) : null}

      <RejectReasonModal
        open={Boolean(rejectTarget)}
        title={`Reject "${rejectTarget?.nameEn ?? ''}"`}
        description="Rejecting hides this record from public feeds while preserving it in the audit trail."
        isSubmitting={mutations.reject.isPending}
        onCancel={() => setRejectTarget(null)}
        onConfirm={handleReject}
      />

      <ConfirmActionDialog
        open={Boolean(archiveTarget)}
        title={`Archive "${archiveTarget?.nameEn ?? ''}"`}
        description="This will mark the destination PERMANENTLY_CLOSED, set visibility to PRIVATE, and remove featured placements without deleting database history."
        confirmLabel="Archive Destination"
        tone="danger"
        isSubmitting={mutations.archive.isPending}
        onCancel={() => setArchiveTarget(null)}
        onConfirm={handleArchive}
      />
    </div>
  );
}
