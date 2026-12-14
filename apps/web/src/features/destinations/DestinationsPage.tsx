import { useEffect, useState } from 'react';
import { Compass, Info, SearchX } from 'lucide-react';
import { Link, useLocation } from 'react-router';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useLanguage } from '@/hooks/useLanguage';
import { cn } from '@/utils/cn';
import { ActiveFilterChips } from './components/ActiveFilterChips';
import { DestinationCard } from './components/DestinationCard';
import { DestinationFilterDrawer } from './components/DestinationFilterDrawer';
import { DestinationFilters } from './components/DestinationFilters';
import { DestinationResultsSkeleton } from './components/DestinationResultsSkeleton';
import { DestinationResultsToolbar } from './components/DestinationResultsToolbar';
import { DestinationSearchBar } from './components/DestinationSearchBar';
import { DESTINATIONS_COPY } from './data/destinations.i18n';
import {
  EMPTY_FILTERS,
  readDestinationState,
  validateDestinationFilters,
  writeDestinationState,
} from './hooks/destination-search-state';
import { useDestinationSearchParams } from './hooks/useDestinationSearchParams';
import { useDestinationFilterOptions, useDestinations } from './hooks/useDestinations';
import { destinationsDataSource } from './services/destinations.service';
import type { DestinationFilters as Filters } from './types/destination.types';

export function DestinationsPage() {
  const { language } = useLanguage();
  const copy = DESTINATIONS_COPY[language];
  const location = useLocation();
  const { state, params, setParams, update } = useDestinationSearchParams();
  const optionsQuery = useDestinationFilterOptions();
  const options = optionsQuery.data;
  const filters: Filters = options
    ? validateDestinationFilters(state, options)
    : {
        provinces: state.provinces,
        districts: state.districts,
        categories: state.categories,
        statuses: state.statuses,
      };
  const filterCount = Object.values(filters).reduce((count, values) => count + values.length, 0);
  // Never send invalid dependent districts to the data adapter, even before URL correction.
  const resultsQuery = useDestinations({ ...state, ...filters }, Boolean(options));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const pendingDetails = params.has('place');
  const preservedReturn = (location.state as { returnTo?: unknown } | null)?.returnTo;
  const returnTo =
    typeof preservedReturn === 'string' && /^\/destinations(?:\?|$)/.test(preservedReturn)
      ? preservedReturn
      : null;

  useEffect(() => {
    if (!options) return;
    const previous = readDestinationState(params);
    const valid = validateDestinationFilters(previous, options);
    const before = {
      provinces: previous.provinces,
      districts: previous.districts,
      categories: previous.categories,
      statuses: previous.statuses,
    };
    if (JSON.stringify(before) !== JSON.stringify(valid)) {
      setParams(writeDestinationState(params, { ...previous, ...valid, page: 1 }), {
        replace: true,
        preventScrollReset: true,
        state: location.state,
      });
    }
  }, [options, params, setParams, location.state]);

  const returnedPage = resultsQuery.data?.pagination.page;
  useEffect(() => {
    if (returnedPage !== undefined && returnedPage !== state.page) {
      setParams(
        (current) =>
          writeDestinationState(current, {
            ...readDestinationState(current),
            page: returnedPage,
          }),
        { replace: true, preventScrollReset: true },
      );
    }
  }, [returnedPage, state.page, setParams]);

  const loading = optionsQuery.isPending || resultsQuery.isPending;
  const hasError = optionsQuery.isError || resultsQuery.isError;
  const data = resultsQuery.data;
  const retry = () => {
    if (optionsQuery.isError) void optionsQuery.refetch();
    else void resultsQuery.refetch();
  };
  const commitFilters = (next: Filters) =>
    update(options ? validateDestinationFilters(next, options) : next);
  const clearFilters = () => commitFilters(EMPTY_FILTERS);
  const backToResults = () => {
    if (returnTo) return returnTo;
    const next = new URLSearchParams(params);
    next.delete('place');
    return `/destinations${next.size ? `?${next}` : ''}`;
  };

  return (
    <div className="space-y-6 motion-reduce:[&_*]:transform-none motion-reduce:[&_*]:transition-none">
      <header className="max-w-3xl">
        <p className="mb-2 text-xs font-semibold tracking-wider text-forest uppercase dark:text-sage">
          {copy.eyebrow}
        </p>
        <h1 className="text-3xl leading-snug font-bold tracking-tight text-ink sm:text-4xl">
          {copy.title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted sm:text-base">
          {copy.description}
        </p>
      </header>
      {destinationsDataSource.mode === 'unavailable' ? (
        <Card className="py-10 text-center">
          <Compass className="mx-auto mb-4 h-8 w-8 text-nature dark:text-sage" aria-hidden="true" />
          <h2 className="text-xl font-bold">{copy.unavailable}</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-ink-muted">
            {copy.unavailableDescription}
          </p>
          <Link
            to="/"
            className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-forest px-4 text-sm font-semibold text-warm-white dark:bg-nature"
          >
            {copy.home}
          </Link>
        </Card>
      ) : (
        <>
          <DestinationSearchBar query={state.q} onSearch={(q) => update({ q })} />
          <details className="rounded-xl border border-border bg-surface-elevated px-4 py-3 text-xs text-ink-muted">
            <summary className="cursor-pointer font-semibold text-ink">{copy.demo}</summary>
            <p className="mt-2 max-w-3xl leading-relaxed">{copy.demoDescription}</p>
          </details>
          {pendingDetails ? (
            <div
              role="status"
              className="rounded-xl border border-border bg-surface-muted p-4 text-sm"
            >
              <p>{copy.detailsPending}</p>
              <Link
                to={backToResults()}
                className="mt-2 inline-flex min-h-11 items-center rounded-lg font-semibold underline underline-offset-4"
              >
                {copy.returnResults}
              </Link>
            </div>
          ) : null}
          {params.get('view') === 'map' || params.has('nearby') ? (
            <div className="flex items-start gap-2 rounded-xl border border-border bg-surface-muted p-4 text-sm text-ink-muted">
              <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p>{copy.mapUnavailable}</p>
            </div>
          ) : null}
          <div className="grid items-start gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
            {options ? (
              <aside
                aria-label={copy.filters}
                className="hidden rounded-2xl border border-border bg-surface-card p-4 lg:block"
              >
                <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-bold">{copy.filters}</h2>
                  {filterCount > 0 ? (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="min-h-11 rounded-lg text-xs font-semibold text-ink-muted underline underline-offset-4"
                    >
                      {copy.clearAll}
                    </button>
                  ) : null}
                </div>
                <DestinationFilters value={filters} options={options} onChange={commitFilters} />
              </aside>
            ) : (
              <div
                aria-hidden="true"
                className="hidden min-h-96 rounded-2xl bg-surface-muted lg:block"
              />
            )}
            <section aria-label={copy.searchLabel} className="min-w-0 space-y-5">
              {options ? (
                <ActiveFilterChips
                  filters={filters}
                  options={options}
                  onClear={clearFilters}
                  onRemove={(key, value) =>
                    commitFilters({
                      ...filters,
                      [key]: filters[key].filter((item) => item !== value),
                    })
                  }
                />
              ) : null}
              <div>
                <DestinationResultsToolbar
                  state={state}
                  total={hasError ? undefined : data?.pagination.totalItems}
                  loading={!hasError && loading}
                  filterCount={filterCount}
                  filtersReady={Boolean(options)}
                  onUpdate={update}
                  onOpenFilters={() => {
                    if (options) setDrawerOpen(true);
                  }}
                />
              </div>
              {hasError ? (
                <Card role="alert" className="py-10 text-center">
                  <h2 className="text-xl font-bold">{copy.error}</h2>
                  <p className="mt-2 text-sm text-ink-muted">{copy.errorDescription}</p>
                  <Button variant="secondary" onClick={retry} className="mt-4 min-h-11">
                    {copy.retry}
                  </Button>
                </Card>
              ) : loading ? (
                <DestinationResultsSkeleton view={state.view} />
              ) : data?.items.length ? (
                <>
                  <div
                    className={cn(
                      'grid gap-4',
                      state.view === 'grid' && 'sm:grid-cols-2 xl:grid-cols-3',
                    )}
                    aria-busy={resultsQuery.isFetching}
                  >
                    {data.items.map((destination) => (
                      <DestinationCard
                        key={destination.id}
                        destination={destination}
                        view={state.view}
                        returnTo={`${location.pathname}${location.search}`}
                      />
                    ))}
                  </div>
                  <nav
                    aria-label={copy.pagination}
                    className="flex flex-wrap items-center justify-center gap-3 border-t border-border pt-5"
                  >
                    <Button
                      variant="secondary"
                      className="min-h-11"
                      disabled={data.pagination.page <= 1 || resultsQuery.isFetching}
                      onClick={() => update({ page: data.pagination.page - 1 })}
                    >
                      {copy.previous}
                    </Button>
                    <span className="text-sm text-ink-muted">
                      {copy.page} {data.pagination.page} {copy.of} {data.pagination.totalPages}
                    </span>
                    <Button
                      variant="secondary"
                      className="min-h-11"
                      disabled={
                        data.pagination.page >= data.pagination.totalPages ||
                        resultsQuery.isFetching
                      }
                      onClick={() => update({ page: data.pagination.page + 1 })}
                    >
                      {copy.next}
                    </Button>
                  </nav>
                </>
              ) : (
                <Card className="py-12 text-center">
                  <SearchX
                    className="mx-auto mb-4 h-8 w-8 text-nature dark:text-sage"
                    aria-hidden="true"
                  />
                  <h2 className="text-xl font-bold">{copy.empty}</h2>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
                    {copy.emptyDescription}
                  </p>
                  <div className="mt-5 flex flex-wrap justify-center gap-2">
                    <Button
                      variant="secondary"
                      className="min-h-11"
                      onClick={() => document.getElementById('destination-search')?.focus()}
                    >
                      {copy.editSearch}
                    </Button>
                    <Button variant="secondary" className="min-h-11" onClick={clearFilters}>
                      {copy.clearFilters}
                    </Button>
                  </div>
                </Card>
              )}
            </section>
          </div>
          {drawerOpen && options ? (
            <DestinationFilterDrawer
              value={filters}
              options={options}
              onApply={commitFilters}
              onClose={() => setDrawerOpen(false)}
            />
          ) : null}
        </>
      )}
    </div>
  );
}
