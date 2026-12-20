import { Landmark, MapPin, SearchX, Tent } from 'lucide-react';
import type { MapLocationItemDto } from '@sl-travel/shared-types';
import { MediaPlaceholder } from '@/components/common/MediaPlaceholder';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { VerificationBadge } from '@/features/home/components/VerificationBadge';
import type { MapScreenCopy } from '@/features/map/data/map.i18n';
import { cn } from '@/utils/cn';

interface MapResultsListProps {
  copy: MapScreenCopy;
  items: MapLocationItemDto[];
  selectedId: string | null;
  onSelect: (item: MapLocationItemDto) => void;
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
  onRetry: () => void;
  onClearFilters: () => void;
}

export function MapResultsList({
  copy,
  items,
  selectedId,
  onSelect,
  isLoading,
  isError,
  errorMessage,
  onRetry,
  onClearFilters,
}: MapResultsListProps) {
  if (isLoading) {
    return (
      <div className="space-y-3 p-4" aria-label={copy.states.loadingResults}>
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="h-24 animate-pulse rounded-2xl border border-border bg-surface-elevated/60"
          />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-4">
        <Alert tone="error" title={copy.states.errorTitle}>
          <p>{errorMessage || copy.states.errorTitle}</p>
          <Button type="button" size="sm" variant="secondary" className="mt-3" onClick={onRetry}>
            {copy.states.retry}
          </Button>
        </Alert>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
        <SearchX className="h-10 w-10 text-ink-muted" aria-hidden="true" />
        <h3 className="mt-3 font-heading text-base font-bold text-ink">
          {copy.states.noResultsTitle}
        </h3>
        <p className="mt-1 max-w-xs text-xs leading-relaxed text-ink-muted">
          {copy.states.noResultsBody}
        </p>
        <Button
          type="button"
          size="sm"
          variant="secondary"
          className="mt-4"
          onClick={onClearFilters}
        >
          {copy.clearFilters}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-2.5 p-4">
      <p className="text-xs font-semibold text-ink-muted">{copy.resultsCount(items.length)}</p>
      <div role="list" className="space-y-2.5">
        {items.map((item) => {
          const selected = item.id === selectedId;
          const Icon =
            item.type === 'camping_site' ? Tent : item.type === 'attraction' ? Landmark : MapPin;

          return (
            <button
              key={item.id}
              type="button"
              role="listitem"
              aria-pressed={selected}
              onClick={() => onSelect(item)}
              className={cn(
                'flex w-full cursor-pointer items-start gap-3 rounded-2xl border p-3 text-left transition-all',
                selected
                  ? 'border-nature bg-sage/20 ring-1 ring-nature/40 dark:bg-forest/35'
                  : 'border-border bg-surface hover:border-nature/45',
              )}
            >
              <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-border/70 bg-surface-muted">
                {item.primaryImage ? (
                  <img
                    src={item.primaryImage.mapThumbnailUrl ?? item.primaryImage.thumbnailUrl}
                    alt={item.primaryImage.altText}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <MediaPlaceholder title={item.name} compact className="h-full" />
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <span className="truncate font-heading text-sm font-bold text-ink">
                    {item.name}
                  </span>
                  <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-nature" aria-hidden="true" />
                </div>
                <p className="text-[11px] font-medium text-ink-muted">
                  {item.district}
                  {item.province ? ` · ${item.province}` : ''}
                </p>
                <div className="flex flex-wrap items-center gap-1.5">
                  <VerificationBadge status={item.verificationStatus} />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
