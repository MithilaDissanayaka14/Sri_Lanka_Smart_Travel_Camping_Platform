import { useState } from 'react';
import { Clock, ExternalLink, Flag, Navigation, Phone, Store, X } from 'lucide-react';
import {
  NEARBY_SERVICE_CATEGORIES,
  type NearbyPlaceReportReason,
  type NearbyServiceCategory,
  type NearbyServiceItemDto,
  type NearbyServicesResponseDto,
} from '@sl-travel/shared-types';
import { LoadingState } from '@/components/common/LoadingState';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { VerificationBadge } from '@/features/home/components/VerificationBadge';
import type { MapScreenCopy } from '@/features/map/data/map.i18n';
import { useSubmitNearbyReportMutation } from '@/features/map/hooks/useMapScreenQueries';
import { cn } from '@/utils/cn';

function formatServiceDistance(meters: number | null, copy: MapScreenCopy): string | null {
  if (meters === null) return null;
  const dist = meters < 1000 ? `${meters} m` : `${(meters / 1000).toFixed(1)} km`;
  return `${dist} (${copy.nearby.straightLineSuffix})`;
}

interface NearbyServicesPanelProps {
  copy: MapScreenCopy;
  data?: NearbyServicesResponseDto;
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
  selectedCategories: NearbyServiceCategory[];
  onToggleCategory: (cat: NearbyServiceCategory) => void;
  radiusMeters: number;
  onRadiusChange: (radius: number) => void;
  sourceFilter: 'all' | 'curated' | 'external';
  onSourceFilterChange: (source: 'all' | 'curated' | 'external') => void;
  scope: 'near_destination' | 'along_route';
  onScopeChange: (scope: 'near_destination' | 'along_route') => void;
  hasRoute: boolean;
  selectedServiceId: string | null;
  onSelectService: (service: NearbyServiceItemDto) => void;
  onRouteToService: (service: NearbyServiceItemDto) => void;
}

const REPORT_REASONS: NearbyPlaceReportReason[] = [
  'WRONG_LOCATION',
  'CLOSED_BUSINESS',
  'INCORRECT_DETAILS',
  'DUPLICATE',
  'OTHER',
];

export function NearbyServicesPanel({
  copy,
  data,
  isLoading,
  isError,
  errorMessage,
  selectedCategories,
  onToggleCategory,
  radiusMeters,
  onRadiusChange,
  sourceFilter,
  onSourceFilterChange,
  scope,
  onScopeChange,
  hasRoute,
  selectedServiceId,
  onSelectService,
  onRouteToService,
}: NearbyServicesPanelProps) {
  const [reportTarget, setReportTarget] = useState<NearbyServiceItemDto | null>(null);
  const [reportReason, setReportReason] = useState<NearbyPlaceReportReason>('INCORRECT_DETAILS');
  const [reportComment, setReportComment] = useState('');
  const [reportFeedback, setReportFeedback] = useState<string | null>(null);
  const reportMutation = useSubmitNearbyReportMutation();

  const items = data?.items ?? [];

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTarget) return;
    await reportMutation.mutateAsync({
      nearbyPlaceId: reportTarget.id,
      reason: reportReason,
      comment: reportComment.trim(),
    });
    setReportTarget(null);
    setReportComment('');
    setReportFeedback(copy.reportModal.successMessage);
  };

  return (
    <div className="space-y-3 rounded-2xl border border-border bg-surface p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Store className="h-4 w-4 text-nature" aria-hidden="true" />
            <h3 className="font-heading text-sm font-bold text-ink">{copy.nearby.title}</h3>
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-ink-muted">{copy.nearby.subtitle}</p>
        </div>
      </div>

      {/* Scope toggle when route exists */}
      {hasRoute ? (
        <div role="group" aria-label="Service discovery scope" className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            aria-pressed={scope === 'near_destination'}
            onClick={() => onScopeChange('near_destination')}
            className={cn(
              'cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors',
              scope === 'near_destination'
                ? 'border-forest bg-forest text-warm-white dark:border-nature dark:bg-nature'
                : 'border-border bg-surface-card text-ink-muted hover:text-ink',
            )}
          >
            {copy.nearby.scopeNearDestination}
          </button>
          <button
            type="button"
            aria-pressed={scope === 'along_route'}
            onClick={() => onScopeChange('along_route')}
            className={cn(
              'cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors',
              scope === 'along_route'
                ? 'border-forest bg-forest text-warm-white dark:border-nature dark:bg-nature'
                : 'border-border bg-surface-card text-ink-muted hover:text-ink',
            )}
          >
            {copy.nearby.scopeAlongRoute}
          </button>
        </div>
      ) : null}

      {/* Radius & source selectors */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div>
          <label htmlFor="nearby-radius" className="block text-[11px] font-semibold text-ink-muted">
            {copy.nearby.radiusLabel}
          </label>
          <select
            id="nearby-radius"
            value={radiusMeters}
            onChange={(e) => onRadiusChange(Number(e.target.value))}
            className="mt-1 h-9 w-full rounded-xl border border-border bg-surface-card px-2.5 text-xs text-ink"
          >
            <option value={5000}>5 km</option>
            <option value={10000}>10 km</option>
            <option value={25000}>25 km</option>
          </select>
        </div>
        <div>
          <label htmlFor="nearby-source" className="block text-[11px] font-semibold text-ink-muted">
            {copy.nearby.sourceLabel}
          </label>
          <select
            id="nearby-source"
            value={sourceFilter}
            onChange={(e) => onSourceFilterChange(e.target.value as 'all' | 'curated' | 'external')}
            className="mt-1 h-9 w-full rounded-xl border border-border bg-surface-card px-2.5 text-xs text-ink"
          >
            <option value="all">{copy.nearby.sources.all}</option>
            <option value="curated">{copy.nearby.sources.curated}</option>
            <option value="external">{copy.nearby.sources.external}</option>
          </select>
        </div>
      </div>

      {/* Category chips */}
      <div role="group" aria-label="Nearby service categories" className="flex flex-wrap gap-1.5">
        {NEARBY_SERVICE_CATEGORIES.map((category) => {
          const active = selectedCategories.includes(category);
          return (
            <button
              key={category}
              type="button"
              aria-pressed={active}
              onClick={() => onToggleCategory(category)}
              className={cn(
                'cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors',
                active
                  ? 'border-nature bg-nature text-white'
                  : 'border-border bg-surface-card text-ink-muted hover:border-nature/45 hover:text-ink',
              )}
            >
              {copy.nearby.categories[category]}
            </button>
          );
        })}
      </div>

      {reportFeedback ? <Alert tone="success">{reportFeedback}</Alert> : null}

      {data?.sourceStatus.externalProvider === 'unavailable' && data.sourceStatus.notice ? (
        <Alert tone="info">{data.sourceStatus.notice}</Alert>
      ) : null}

      {data?.sourceStatus.attribution ? (
        <p className="text-[10px] text-ink-muted">
          External data attribution: {data.sourceStatus.attribution}
        </p>
      ) : null}

      {isLoading ? <LoadingState label={copy.nearby.loadingLabel} /> : null}

      {isError ? (
        <Alert tone="error">{errorMessage || 'Could not load nearby traveller services.'}</Alert>
      ) : null}

      {!isLoading && !isError && items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-4 text-center">
          <p className="text-xs font-semibold text-ink">{copy.nearby.emptyTitle}</p>
          <p className="mt-1 text-[11px] text-ink-muted">{copy.nearby.emptyBody}</p>
        </div>
      ) : null}

      {!isLoading && items.length > 0 ? (
        <div className="space-y-2.5">
          {items.map((service) => {
            const distText = formatServiceDistance(service.distanceMeters, copy);
            const isSelected = service.id === selectedServiceId;
            const isCurated = service.sourceType !== 'EXTERNAL_PROVIDER';

            return (
              <div
                key={service.id}
                className={cn(
                  'space-y-2 rounded-xl border p-3 transition-colors',
                  isSelected
                    ? 'border-nature bg-sage/15 dark:bg-forest/35'
                    : 'border-border bg-surface-card',
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectService(service)}
                    className="cursor-pointer text-left"
                  >
                    <p className="font-heading text-xs font-bold text-ink hover:text-nature">
                      {service.name}
                    </p>
                    <p className="text-[11px] text-ink-muted">
                      {copy.nearby.categories[service.category]}
                      {distText ? ` · ${distText}` : ''}
                    </p>
                  </button>
                  <Badge
                    tone={service.sourceType === 'EXTERNAL_PROVIDER' ? 'neutral' : 'forest'}
                    className="shrink-0 text-[10px]"
                  >
                    {service.sourceType === 'EXTERNAL_PROVIDER'
                      ? copy.nearby.externalBadge
                      : service.sourceType === 'PLATFORM_CURATED'
                        ? copy.nearby.curatedBadge
                        : copy.nearby.adminBadge}
                  </Badge>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <VerificationBadge status={service.verificationStatus} />
                  {service.corridorLabel === 'ALONG_ROUTE' ? (
                    <Badge tone="gold" className="text-[10px]">
                      {copy.nearby.alongRouteTag}
                    </Badge>
                  ) : service.corridorLabel === 'NEAR_DESTINATION' ? (
                    <Badge tone="neutral" className="text-[10px]">
                      {copy.nearby.nearDestinationTag}
                    </Badge>
                  ) : null}
                  {service.isLinkedToDestination ? (
                    <Badge tone="forest" className="text-[10px]">
                      {copy.nearby.linkedBadge}
                    </Badge>
                  ) : null}
                </div>

                {service.address ? (
                  <p className="text-[11px] text-ink-muted">{service.address}</p>
                ) : null}

                {service.openingHoursText ? (
                  <p className="inline-flex items-center gap-1 text-[11px] text-ink-muted">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    <span>{service.openingHoursText}</span>
                  </p>
                ) : null}

                <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => onRouteToService(service)}
                    className="inline-flex cursor-pointer items-center gap-1 font-semibold text-nature hover:underline"
                  >
                    <Navigation className="h-3 w-3" aria-hidden="true" />
                    <span>{copy.nearby.directionsAction}</span>
                  </button>

                  {service.publicPhone ? (
                    <a
                      href={`tel:${service.publicPhone}`}
                      className="inline-flex items-center gap-1 font-medium text-ink-muted hover:text-ink"
                    >
                      <Phone className="h-3 w-3" aria-hidden="true" />
                      <span>{service.publicPhone}</span>
                    </a>
                  ) : null}

                  {service.websiteUrl ? (
                    <a
                      href={service.websiteUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-1 font-medium text-ink-muted hover:text-ink"
                    >
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      <span>Website</span>
                    </a>
                  ) : null}

                  {isCurated ? (
                    <button
                      type="button"
                      onClick={() => {
                        setReportFeedback(null);
                        setReportTarget(service);
                      }}
                      className="ml-auto inline-flex cursor-pointer items-center gap-1 text-ink-muted hover:text-red-600"
                    >
                      <Flag className="h-3 w-3" aria-hidden="true" />
                      <span>{copy.nearby.reportAction}</span>
                    </button>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      {/* Report incorrect curated place modal */}
      {reportTarget ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="report-place-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-border bg-surface-card p-5 shadow-2xl">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h4 id="report-place-title" className="font-heading text-base font-bold text-ink">
                  {copy.reportModal.title}
                </h4>
                <p className="text-xs text-ink-muted">{reportTarget.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setReportTarget(null)}
                aria-label="Close report dialog"
                className="rounded-lg p-1 text-ink-muted hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={(e) => void handleSubmitReport(e)} className="mt-4 space-y-3">
              <div>
                <label
                  htmlFor="report-reason"
                  className="block text-xs font-semibold text-ink-muted"
                >
                  {copy.reportModal.reasonLabel}
                </label>
                <select
                  id="report-reason"
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value as NearbyPlaceReportReason)}
                  className="mt-1 h-10 w-full rounded-xl border border-border bg-surface px-3 text-xs text-ink"
                >
                  {REPORT_REASONS.map((r) => (
                    <option key={r} value={r}>
                      {copy.reportModal.reasons[r]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="report-comment"
                  className="block text-xs font-semibold text-ink-muted"
                >
                  {copy.reportModal.commentLabel}
                </label>
                <textarea
                  id="report-comment"
                  required
                  minLength={10}
                  maxLength={600}
                  rows={3}
                  value={reportComment}
                  onChange={(e) => setReportComment(e.target.value)}
                  placeholder={copy.reportModal.commentPlaceholder}
                  className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2 text-xs text-ink"
                />
              </div>

              {reportMutation.isError ? (
                <Alert tone="error">{(reportMutation.error as Error).message}</Alert>
              ) : null}

              <div className="flex justify-end gap-2 pt-1">
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => setReportTarget(null)}
                >
                  {copy.reportModal.cancel}
                </Button>
                <Button type="submit" size="sm" disabled={reportMutation.isPending}>
                  {copy.reportModal.submit}
                </Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
