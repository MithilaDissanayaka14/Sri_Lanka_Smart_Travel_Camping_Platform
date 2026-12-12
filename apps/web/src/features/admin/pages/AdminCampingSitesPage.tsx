import { useState } from 'react';
import { Archive, Check, Edit, ImageOff, Plus, Shield, XCircle } from 'lucide-react';
import { Link } from 'react-router';
import type {
  AdminCampingSiteDto,
  CampingCategoryType,
  ModerationStatus,
  OperationalStatus,
  VerificationStatus,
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
  useAdminCampingMutations,
  useAdminCampingQuery,
} from '@/features/admin/hooks/useAdminQueries';
import type { AdminCampingFilters } from '@/features/admin/services/admin.service';

export function AdminCampingSitesPage() {
  const [filters, setFilters] = useState<AdminCampingFilters>({
    page: 1,
    limit: 12,
    search: '',
    campingCategory: '',
    permitRequired: '',
    moderationStatus: '',
    operationalStatus: '',
    verificationStatus: '',
  });

  const [rejectTarget, setRejectTarget] = useState<AdminCampingSiteDto | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<AdminCampingSiteDto | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const campingQuery = useAdminCampingQuery(filters);
  const mutations = useAdminCampingMutations();

  const updateFilter = <K extends keyof AdminCampingFilters>(
    key: K,
    value: AdminCampingFilters[K],
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  };

  const handleApprove = async (item: AdminCampingSiteDto) => {
    setFeedback(null);
    await mutations.approve.mutateAsync({ id: item.id });
    setFeedback(`Approved moderation for "${item.nameEn}".`);
  };

  const handleReject = async (reason: string) => {
    if (!rejectTarget) return;
    setFeedback(null);
    await mutations.reject.mutateAsync({ id: rejectTarget.id, reason });
    setFeedback(`Rejected "${rejectTarget.nameEn}" with audit reason recorded.`);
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
          <h2 className="font-heading text-xl font-bold text-ink">Camping Sites</h2>
          <p className="text-sm text-ink-muted">
            Govern campsites, managing authorities, permit requirements, unknown vs verified fees,
            and coordinate protection.
          </p>
        </div>
        <Link to="/admin/camping-sites/new">
          <Button size="sm">
            <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Add Camping Site
          </Button>
        </Link>
      </div>

      {feedback ? <Alert tone="success">{feedback}</Alert> : null}

      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Input
            id="camp-search"
            label="Search"
            placeholder="Site, area, authority..."
            value={filters.search ?? ''}
            onChange={(e) => updateFilter('search', e.target.value)}
          />

          <select
            aria-label="Filter by camping category"
            value={filters.campingCategory ?? ''}
            onChange={(e) =>
              updateFilter('campingCategory', e.target.value as CampingCategoryType | '')
            }
            className="h-11 rounded-xl border border-border bg-surface px-3 text-sm text-ink"
          >
            <option value="">All Camping Types</option>
            <option value="GOVERNMENT_NATIONAL_PARK">Government / National Park</option>
            <option value="PRIVATE">Private Operator</option>
            <option value="PAID">Paid Designated</option>
            <option value="FREE">Verified Free Camping</option>
          </select>

          <select
            aria-label="Filter by permit requirement"
            value={filters.permitRequired ?? ''}
            onChange={(e) =>
              updateFilter('permitRequired', e.target.value as '' | 'true' | 'false')
            }
            className="h-11 rounded-xl border border-border bg-surface px-3 text-sm text-ink"
          >
            <option value="">All Permit States</option>
            <option value="true">Permit Required</option>
            <option value="false">No Advance Permit Listed</option>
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
        </div>
      </Card>

      {campingQuery.isPending ? <LoadingState label="Loading camping sites..." /> : null}
      {campingQuery.isError ? (
        <Alert tone="error">{(campingQuery.error as Error).message}</Alert>
      ) : null}

      {campingQuery.isSuccess ? (
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-4 py-3 text-xs text-ink-muted">
            <span>
              Showing {campingQuery.data.items.length} of {campingQuery.data.total} camping site(s)
            </span>
            <span>
              Page {campingQuery.data.page} of {campingQuery.data.totalPages}
            </span>
          </div>

          {campingQuery.data.items.length === 0 ? (
            <div className="p-8 text-center text-sm text-ink-muted">
              No camping sites match your filters.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[960px] text-left text-sm">
                <thead className="bg-surface-elevated text-xs text-ink-muted uppercase">
                  <tr>
                    <th className="px-4 py-3">Media</th>
                    <th className="px-4 py-3">Site &amp; Authority</th>
                    <th className="px-4 py-3">Permits, Fee &amp; Coords</th>
                    <th className="px-4 py-3">Status Dimensions</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {campingQuery.data.items.map((item) => (
                    <tr key={item.id} className="align-top hover:bg-surface-elevated/40">
                      <td className="px-4 py-3">
                        <Badge tone={item.hasPrimaryMedia ? 'forest' : 'neutral'}>
                          <ImageOff className="mr-1 inline h-3 w-3" aria-hidden="true" />
                          {item.hasPrimaryMedia ? `${item.mediaCount} linked` : 'Pending upload'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-ink">{item.nameEn}</p>
                        <p className="text-xs text-ink-muted">
                          {item.areaEn} · {item.districtEn}
                        </p>
                        <p className="mt-0.5 text-xs text-nature">
                          {item.authorityName ?? 'Authority unverified'}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs text-ink-muted">
                        <div className="flex flex-wrap gap-1.5">
                          <Badge tone={item.permitRequired ? 'gold' : 'neutral'}>
                            {item.permitRequired ? 'Permit Required' : 'No permit flag'}
                          </Badge>
                          <Badge tone="neutral">
                            {item.priceAmount !== null
                              ? `${item.priceCurrency ?? 'LKR'} ${item.priceAmount}`
                              : 'Fee unverified (null)'}
                          </Badge>
                          {item.suppressExactCoords ? (
                            <Badge tone="forest">
                              <Shield className="mr-1 inline h-3 w-3" aria-hidden="true" />
                              Coords generalized
                            </Badge>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          <ModerationBadge status={item.moderationStatus} />
                          <OperationalBadge status={item.operationalStatus} />
                          <VisibilityBadge status={item.visibility} />
                          <VerificationStateBadge status={item.verificationStatus} />
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1.5">
                          <Link to={`/admin/camping-sites/${item.id}/edit`}>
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

          {campingQuery.data.totalPages > 1 ? (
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
                disabled={(filters.page ?? 1) >= campingQuery.data.totalPages}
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
        description="Provide the rejection rationale stored in moderation history and the audit log."
        isSubmitting={mutations.reject.isPending}
        onCancel={() => setRejectTarget(null)}
        onConfirm={handleReject}
      />

      <ConfirmActionDialog
        open={Boolean(archiveTarget)}
        title={`Archive "${archiveTarget?.nameEn ?? ''}"`}
        description="Marks the camping site PERMANENTLY_CLOSED, sets visibility to PRIVATE, and unfeatures it."
        confirmLabel="Archive Camping Site"
        tone="danger"
        isSubmitting={mutations.archive.isPending}
        onCancel={() => setArchiveTarget(null)}
        onConfirm={handleArchive}
      />
    </div>
  );
}
