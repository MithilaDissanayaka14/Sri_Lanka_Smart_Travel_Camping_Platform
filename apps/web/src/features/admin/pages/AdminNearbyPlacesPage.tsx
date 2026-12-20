import { useState } from 'react';
import { Archive, Check, Edit, Flag, ImageOff, Link2, Plus, XCircle } from 'lucide-react';
import { Link, useSearchParams } from 'react-router';
import {
  NEARBY_SERVICE_CATEGORIES,
  type AdminNearbyPlaceDto,
  type ModerationStatus,
  type NearbyServiceCategory,
  type ReviewModerationState,
  type VerificationStatus,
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
  useAdminNearbyPlaceMutations,
  useAdminNearbyPlaceReportsQuery,
  useAdminNearbyPlacesQuery,
  useModerateNearbyPlaceReportMutation,
} from '@/features/admin/hooks/useAdminQueries';
import type { AdminNearbyPlaceFilters } from '@/features/admin/services/admin.service';

const CATEGORY_LABELS: Record<NearbyServiceCategory, string> = {
  FUEL_STATION: 'Fuel Station',
  ACCOMMODATION: 'Accommodation',
  VEHICLE_REPAIR: 'Vehicle Repair',
  TYRE_BATTERY: 'Tyre & Battery',
  RESTAURANT_CAFE: 'Restaurant / Cafe',
  HOSPITAL: 'Hospital',
  PHARMACY: 'Pharmacy',
  ATM: 'ATM',
  SUPERMARKET: 'Supermarket',
};

export function AdminNearbyPlacesPage() {
  const [searchParams] = useSearchParams();
  const initialDestId = searchParams.get('destinationId') ?? '';

  const [tab, setTab] = useState<'places' | 'reports'>('places');
  const [filters, setFilters] = useState<AdminNearbyPlaceFilters>({
    page: 1,
    limit: 12,
    search: '',
    category: '',
    sourceType: '',
    moderationStatus: '',
    verificationStatus: '',
    destinationId: initialDestId || undefined,
  });

  const [reportStateFilter, setReportStateFilter] = useState<ReviewModerationState | ''>('PENDING');
  const [rejectTarget, setRejectTarget] = useState<AdminNearbyPlaceDto | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<AdminNearbyPlaceDto | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const placesQuery = useAdminNearbyPlacesQuery(filters);
  const reportsQuery = useAdminNearbyPlaceReportsQuery({
    page: 1,
    limit: 20,
    moderationState: reportStateFilter,
  });
  const mutations = useAdminNearbyPlaceMutations();
  const moderateReportMutation = useModerateNearbyPlaceReportMutation();

  const updateFilter = <K extends keyof AdminNearbyPlaceFilters>(
    key: K,
    value: AdminNearbyPlaceFilters[K],
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  };

  const handleApprove = async (item: AdminNearbyPlaceDto) => {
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
    setFeedback(`Rejected "${rejectTarget.nameEn}" with reason logged.`);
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
          <h2 className="font-heading text-xl font-bold text-ink">
            Curated Nearby Traveller Services
          </h2>
          <p className="text-sm text-ink-muted">
            Manage platform-curated &amp; admin-submitted fuel, medical, repair, food, and stay
            records linked to destinations.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-border bg-surface p-0.5">
            <button
              type="button"
              onClick={() => setTab('places')}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold ${
                tab === 'places' ? 'bg-forest text-warm-white dark:bg-nature' : 'text-ink-muted'
              }`}
            >
              Curated Places
            </button>
            <button
              type="button"
              onClick={() => setTab('reports')}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold ${
                tab === 'reports' ? 'bg-forest text-warm-white dark:bg-nature' : 'text-ink-muted'
              }`}
            >
              Accuracy Reports
            </button>
          </div>

          <Link
            to={
              filters.destinationId
                ? `/admin/nearby-places/new?destinationId=${encodeURIComponent(filters.destinationId)}`
                : '/admin/nearby-places/new'
            }
          >
            <Button size="sm">
              <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
              Add Nearby Place
            </Button>
          </Link>
        </div>
      </div>

      {feedback ? <Alert tone="success">{feedback}</Alert> : null}

      {tab === 'places' ? (
        <>
          <Card className="p-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <Input
                id="np-search"
                label="Search"
                placeholder="Name, slug, district..."
                value={filters.search ?? ''}
                onChange={(e) => updateFilter('search', e.target.value)}
              />

              <div>
                <label htmlFor="np-cat" className="block text-sm font-medium text-ink">
                  Category
                </label>
                <select
                  id="np-cat"
                  className="mt-1.5 h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm text-ink"
                  value={filters.category ?? ''}
                  onChange={(e) =>
                    updateFilter('category', e.target.value as NearbyServiceCategory | '')
                  }
                >
                  <option value="">All Categories</option>
                  {NEARBY_SERVICE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {CATEGORY_LABELS[c]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="np-source" className="block text-sm font-medium text-ink">
                  Source
                </label>
                <select
                  id="np-source"
                  className="mt-1.5 h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm text-ink"
                  value={filters.sourceType ?? ''}
                  onChange={(e) =>
                    updateFilter(
                      'sourceType',
                      e.target.value as 'PLATFORM_CURATED' | 'ADMIN_SUBMITTED' | '',
                    )
                  }
                >
                  <option value="">All Sources</option>
                  <option value="PLATFORM_CURATED">Platform-Curated</option>
                  <option value="ADMIN_SUBMITTED">Admin-Submitted</option>
                </select>
              </div>

              <div>
                <label htmlFor="np-mod" className="block text-sm font-medium text-ink">
                  Moderation
                </label>
                <select
                  id="np-mod"
                  className="mt-1.5 h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm text-ink"
                  value={filters.moderationStatus ?? ''}
                  onChange={(e) =>
                    updateFilter('moderationStatus', e.target.value as ModerationStatus | '')
                  }
                >
                  <option value="">All States</option>
                  <option value="PENDING">PENDING</option>
                  <option value="APPROVED">APPROVED</option>
                  <option value="REJECTED">REJECTED</option>
                </select>
              </div>

              <div>
                <label htmlFor="np-ver" className="block text-sm font-medium text-ink">
                  Verification
                </label>
                <select
                  id="np-ver"
                  className="mt-1.5 h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm text-ink"
                  value={filters.verificationStatus ?? ''}
                  onChange={(e) =>
                    updateFilter('verificationStatus', e.target.value as VerificationStatus | '')
                  }
                >
                  <option value="">All Verification</option>
                  <option value="OFFICIALLY_VERIFIED">OFFICIALLY_VERIFIED</option>
                  <option value="COMMUNITY_REPORTED">COMMUNITY_REPORTED</option>
                  <option value="ESTIMATED">ESTIMATED</option>
                  <option value="OUTDATED">OUTDATED</option>
                  <option value="UNVERIFIED">UNVERIFIED</option>
                </select>
              </div>
            </div>
          </Card>

          {placesQuery.isPending ? (
            <LoadingState label="Loading curated nearby places..." />
          ) : placesQuery.isError ? (
            <Alert tone="error">{(placesQuery.error as Error).message}</Alert>
          ) : placesQuery.data.items.length === 0 ? (
            <Card className="p-8 text-center text-sm text-ink-muted">
              No curated nearby places match these filters yet.
            </Card>
          ) : (
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[920px] text-left text-sm">
                  <thead className="border-b border-border bg-surface-elevated/60 text-xs uppercase text-ink-muted">
                    <tr>
                      <th className="px-4 py-3">Service Place</th>
                      <th className="px-4 py-3">Category &amp; Source</th>
                      <th className="px-4 py-3">Linked Destinations</th>
                      <th className="px-4 py-3">Moderation &amp; Visibility</th>
                      <th className="px-4 py-3">Verification</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {placesQuery.data.items.map((item) => (
                      <tr key={item.id} className="hover:bg-surface-elevated/30">
                        <td className="px-4 py-3">
                          <div className="font-semibold text-ink">{item.nameEn}</div>
                          <div className="text-xs text-ink-muted">
                            {item.districtEn} · <code>{item.slug}</code>
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5">
                            {!item.hasPrimaryMedia ? (
                              <Badge tone="neutral">
                                <ImageOff className="mr-1 h-3 w-3" aria-hidden="true" />
                                No photo
                              </Badge>
                            ) : null}
                            {item.openReportCount > 0 ? (
                              <Badge tone="danger">
                                <Flag className="mr-1 h-3 w-3" aria-hidden="true" />
                                {item.openReportCount} report(s)
                              </Badge>
                            ) : null}
                          </div>
                        </td>
                        <td className="px-4 py-3 space-y-1">
                          <div className="text-xs font-semibold text-ink">
                            {CATEGORY_LABELS[item.category]}
                          </div>
                          <Badge tone={item.sourceType === 'PLATFORM_CURATED' ? 'forest' : 'gold'}>
                            {item.sourceType}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          {item.linkedDestinations.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {item.linkedDestinations.map((d) => (
                                <Badge key={d.id} tone="neutral">
                                  <Link2 className="mr-1 h-3 w-3" aria-hidden="true" />
                                  {d.nameEn}
                                </Badge>
                              ))}
                            </div>
                          ) : (
                            <span className="text-xs text-ink-muted">Spatial radius only</span>
                          )}
                        </td>
                        <td className="px-4 py-3 space-y-1">
                          <ModerationBadge status={item.moderationStatus} />
                          <div className="flex gap-1">
                            <OperationalBadge status={item.operationalStatus} />
                            <VisibilityBadge status={item.visibility} />
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <VerificationStateBadge status={item.verificationStatus} />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-1.5">
                            <Link to={`/admin/nearby-places/${item.id}/edit`}>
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
                                aria-label={`Approve ${item.nameEn}`}
                                onClick={() => void handleApprove(item)}
                              >
                                <Check className="h-3.5 w-3.5 text-forest dark:text-sage" />
                              </Button>
                            ) : null}
                            {item.moderationStatus !== 'REJECTED' ? (
                              <Button
                                size="sm"
                                variant="secondary"
                                aria-label={`Reject ${item.nameEn}`}
                                onClick={() => setRejectTarget(item)}
                              >
                                <XCircle className="h-3.5 w-3.5 text-red-600" />
                              </Button>
                            ) : null}
                            <Button
                              size="sm"
                              variant="secondary"
                              aria-label={`Archive ${item.nameEn}`}
                              onClick={() => setArchiveTarget(item)}
                            >
                              <Archive className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </>
      ) : (
        <Card className="space-y-4 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-heading text-base font-bold text-ink">
              User Accuracy &amp; Closure Reports
            </h3>
            <select
              aria-label="Filter reports by state"
              value={reportStateFilter}
              onChange={(e) => setReportStateFilter(e.target.value as ReviewModerationState | '')}
              className="h-9 rounded-xl border border-border bg-surface px-3 text-xs text-ink"
            >
              <option value="">All States</option>
              <option value="PENDING">PENDING</option>
              <option value="APPROVED">APPROVED (Resolved)</option>
              <option value="REJECTED">REJECTED (Dismissed)</option>
              <option value="HIDDEN">HIDDEN</option>
            </select>
          </div>

          {reportsQuery.isPending ? (
            <LoadingState label="Loading nearby place reports..." />
          ) : reportsQuery.isError ? (
            <Alert tone="error">{(reportsQuery.error as Error).message}</Alert>
          ) : reportsQuery.data.items.length === 0 ? (
            <p className="text-sm text-ink-muted">No reports match this state.</p>
          ) : (
            <div className="space-y-3">
              {reportsQuery.data.items.map((rep) => (
                <div
                  key={rep.id}
                  className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-border bg-surface p-3.5"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/admin/nearby-places/${rep.nearbyPlaceId}/edit`}
                        className="font-heading text-sm font-bold text-ink hover:underline"
                      >
                        {rep.nearbyPlaceName}
                      </Link>
                      <Badge tone="gold">{rep.reason}</Badge>
                      <Badge tone="neutral">{rep.moderationState}</Badge>
                    </div>
                    <p className="text-xs text-ink">{rep.comment}</p>
                  </div>

                  {rep.moderationState === 'PENDING' ? (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          void moderateReportMutation.mutateAsync({
                            reportId: rep.id,
                            moderationState: 'APPROVED',
                            decisionReason: 'Reviewed by admin',
                          })
                        }
                      >
                        Mark Resolved
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          void moderateReportMutation.mutateAsync({
                            reportId: rep.id,
                            moderationState: 'REJECTED',
                            decisionReason: 'No discrepancy found',
                          })
                        }
                      >
                        Dismiss
                      </Button>
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      <RejectReasonModal
        open={Boolean(rejectTarget)}
        title={`Reject "${rejectTarget?.nameEn ?? ''}"`}
        description="Moderation rejection hides this curated place from public map discovery without deleting audit records."
        isSubmitting={mutations.reject.isPending}
        onCancel={() => setRejectTarget(null)}
        onConfirm={handleReject}
      />

      <ConfirmActionDialog
        open={Boolean(archiveTarget)}
        title={`Archive "${archiveTarget?.nameEn ?? ''}"`}
        description="Archiving sets visibility to PRIVATE and operational status to PERMANENTLY_CLOSED."
        confirmLabel="Archive Place"
        tone="danger"
        isSubmitting={mutations.archive.isPending}
        onCancel={() => setArchiveTarget(null)}
        onConfirm={handleArchive}
      />
    </div>
  );
}
