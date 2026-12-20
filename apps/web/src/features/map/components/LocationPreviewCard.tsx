import {
  ArrowUpRight,
  BookmarkPlus,
  Compass,
  Navigation,
  ShieldAlert,
  Store,
  X,
} from 'lucide-react';
import { Link } from 'react-router';
import type { MapLocationItemDto } from '@sl-travel/shared-types';
import { MediaPlaceholder } from '@/components/common/MediaPlaceholder';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { VerificationBadge } from '@/features/home/components/VerificationBadge';
import type { MapScreenCopy } from '@/features/map/data/map.i18n';

interface LocationPreviewCardProps {
  copy: MapScreenCopy;
  item: MapLocationItemDto;
  onClose: () => void;
  onOpenDirections: () => void;
  onOpenNearby: () => void;
}

export function LocationPreviewCard({
  copy,
  item,
  onClose,
  onOpenDirections,
  onOpenNearby,
}: LocationPreviewCardProps) {
  return (
    <div
      aria-label={`Selected location: ${item.name}`}
      className="space-y-3 rounded-2xl border border-nature/35 bg-surface p-4 shadow-sm"
    >
      <div className="flex items-start gap-3">
        <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-border bg-surface-muted">
          {item.primaryImage ? (
            <img
              src={item.primaryImage.mapThumbnailUrl ?? item.primaryImage.thumbnailUrl}
              alt={item.primaryImage.altText}
              className="h-full w-full object-cover"
            />
          ) : (
            <MediaPlaceholder title={item.name} compact className="h-full" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold tracking-wide text-nature uppercase">
                {item.type === 'camping_site'
                  ? copy.types.camping_site
                  : item.type === 'attraction'
                    ? copy.types.attraction
                    : copy.types.destination}
                {' · '}
                {item.district}
              </p>
              <h2 className="font-heading text-base font-bold text-ink">{item.name}</h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close selected preview"
              className="rounded-lg p-1 text-ink-muted hover:bg-surface-muted hover:text-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <VerificationBadge status={item.verificationStatus} />
            <Badge
              tone={item.coordinatePrecision === 'APPROXIMATE' ? 'gold' : 'neutral'}
              className="text-[10px]"
            >
              {item.coordinatePrecision === 'APPROXIMATE' ? (
                <ShieldAlert className="mr-1 h-3 w-3" aria-hidden="true" />
              ) : (
                <Compass className="mr-1 h-3 w-3" aria-hidden="true" />
              )}
              {item.coordinatePrecision === 'APPROXIMATE'
                ? copy.preview.approximateCoords
                : copy.preview.exactCoords}
            </Badge>
          </div>
        </div>
      </div>

      <p className="text-xs leading-relaxed text-ink-muted">{item.shortDescription}</p>

      {item.visitingGuidance ? (
        <p className="rounded-xl bg-surface-elevated/70 px-3 py-2 text-xs text-ink">
          {item.visitingGuidance}
        </p>
      ) : null}

      {item.sourceName ? (
        <p className="text-[11px] text-ink-muted">
          {copy.preview.sourcePrefix}:{' '}
          <span className="font-medium text-ink">{item.sourceName}</span>
        </p>
      ) : null}

      <div className="flex flex-wrap gap-2 pt-1">
        <Button type="button" size="sm" onClick={onOpenDirections}>
          <Navigation className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
          {copy.preview.getDirections}
        </Button>
        <Button type="button" size="sm" variant="secondary" onClick={onOpenNearby}>
          <Store className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
          {copy.preview.nearbyServices}
        </Button>
        <Link
          to={item.detailRoute}
          className="inline-flex items-center gap-1 rounded-xl border border-border bg-surface-card px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-nature"
        >
          <span>{copy.preview.viewDetails}</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
        <Link
          to={`/planner?destination=${encodeURIComponent(item.slug)}`}
          className="inline-flex items-center gap-1 rounded-xl border border-border bg-surface-card px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-nature"
        >
          <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{copy.preview.addToTrip}</span>
        </Link>
      </div>
    </div>
  );
}
