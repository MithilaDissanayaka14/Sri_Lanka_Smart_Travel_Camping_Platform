import { LayoutGrid, List, SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useLanguage } from '@/hooks/useLanguage';
import { cn } from '@/utils/cn';
import { DESTINATIONS_COPY } from '../data/destinations.i18n';
import type { DestinationSearchState, DestinationSort } from '../types/destination.types';

export function DestinationResultsToolbar({
  state,
  total,
  loading,
  filterCount,
  filtersReady,
  onUpdate,
  onOpenFilters,
}: {
  state: DestinationSearchState;
  total?: number;
  loading: boolean;
  filterCount: number;
  filtersReady: boolean;
  onUpdate: (patch: Partial<DestinationSearchState>) => void;
  onOpenFilters: () => void;
}) {
  const { language } = useLanguage();
  const copy = DESTINATIONS_COPY[language];
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="text-sm font-medium text-ink-muted"
      >
        {loading
          ? copy.loading
          : total !== undefined
            ? `${total.toLocaleString(language)} ${copy.results}`
            : ''}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="secondary"
          className="min-h-11 lg:hidden"
          disabled={!filtersReady}
          onClick={onOpenFilters}
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          {copy.filters}
          {filterCount ? ` (${filterCount})` : ''}
        </Button>
        <div className="flex min-w-0 items-center gap-2">
          <label htmlFor="destination-sort" className="sr-only">
            {copy.sort}
          </label>
          <select
            id="destination-sort"
            value={state.sort}
            onChange={(event) => onUpdate({ sort: event.target.value as DestinationSort })}
            className="min-h-11 max-w-full rounded-xl border border-border bg-surface-card px-3 text-sm text-ink"
          >
            {Object.entries(copy.sortLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div
          role="group"
          aria-label={copy.view}
          className="flex rounded-xl border border-border bg-surface-card p-1"
        >
          {(['grid', 'list'] as const).map((view) => {
            const Icon = view === 'grid' ? LayoutGrid : List;
            return (
              <button
                key={view}
                type="button"
                aria-label={copy[view]}
                aria-pressed={state.view === view}
                onClick={() => onUpdate({ view })}
                className={cn(
                  'flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold',
                  state.view === view
                    ? 'bg-forest text-warm-white dark:bg-nature'
                    : 'text-ink-muted hover:bg-surface-muted',
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">{copy[view]}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
