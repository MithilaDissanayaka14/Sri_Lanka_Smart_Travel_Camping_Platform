import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useLocation, useSearchParams } from 'react-router';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useLanguage } from '@/hooks/useLanguage';
import { cn } from '@/utils/cn';
import { DestinationResultsSkeleton } from '@/features/destinations/components/DestinationResultsSkeleton';
import { CAMPING_COPY } from './camping.i18n';
import {
  EMPTY_FILTERS,
  FILTER_KEYS,
  readCampingState,
  writeCampingState,
  type CampingState,
} from './camping-state';
import { CampingSearchBar } from './components/CampingSearchBar';
import { CampingFilters } from './components/CampingFilters';
import { filterGroups } from './camping-filter-groups';
import { CampingFilterDrawer } from './components/CampingFilterDrawer';
import { CampingSiteCard } from './components/CampingSiteCard';
import { fetchCampingFilters } from './services/camping-explorer.service';
import { useCampingSites } from './hooks/useCampingSites';
import { GEAR_COPY } from '@/features/camping-gear/gear.i18n';

export function CampingExplorerPage() {
  const { language } = useLanguage(),
    copy = CAMPING_COPY[language];
  const [params, setParams] = useSearchParams();
  const state = readCampingState(params);
  const location = useLocation();
  const [drawer, setDrawer] = useState(false);
  const catalogue = useQuery({
    queryKey: ['camping-explorer', 'filters', language],
    queryFn: ({ signal }) => fetchCampingFilters(language, signal),
  });
  const results = useCampingSites(state, language);
  const update = (patch: Partial<CampingState>) =>
    setParams(
      (current) => {
        const previous = readCampingState(current);
        const reset = ['q', 'sort', ...FILTER_KEYS].some((key) => key in patch);
        return writeCampingState(current, {
          ...previous,
          ...patch,
          page: patch.page ?? (reset ? 1 : previous.page),
        });
      },
      { preventScrollReset: true },
    );
  const count = FILTER_KEYS.reduce((n, key) => n + state[key].length, 0);
  const clear = () => update(EMPTY_FILTERS);
  const groups = catalogue.data ? filterGroups(catalogue.data, language) : [];
  const error = results.isError || catalogue.isError;
  const data = results.data;
  // Redirect a now-unavailable last page without changing committed filters.
  useEffect(() => {
    if (data && data.page > data.totalPages) {
      setParams(
        (current) =>
          writeCampingState(current, { ...readCampingState(current), page: data.totalPages }),
        { replace: true, preventScrollReset: true },
      );
    }
  }, [data, setParams]);
  const returnState = (location.state as { returnTo?: unknown } | null)?.returnTo;
  const returnTo =
    typeof returnState === 'string' && /^\/camping(?:\?|$)/.test(returnState) ? returnState : null;
  const withoutSite = new URLSearchParams(params);
  withoutSite.delete('site');
  return (
    <div className="space-y-6 motion-reduce:[&_*]:transform-none motion-reduce:[&_*]:transition-none">
      <header className="max-w-3xl">
        <p className="mb-2 text-xs font-semibold tracking-wider text-forest uppercase dark:text-sage">
          {copy.eyebrow}
        </p>
        <h1 className="text-3xl leading-snug font-bold tracking-tight sm:text-4xl">{copy.title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted sm:text-base">
          {copy.description}
        </p>
        <Link
          to="/camping-gear"
          className="mt-2 inline-flex min-h-11 items-center rounded-lg font-semibold text-forest underline underline-offset-4 dark:text-sage"
        >
          {GEAR_COPY[language].title}
        </Link>
      </header>
      <CampingSearchBar query={state.q} onSearch={(q) => update({ q })} />
      {params.has('site') ? (
        <Card role="status">
          <p>{copy.detailsPending}</p>
          <Link
            className="inline-flex min-h-11 items-center rounded-lg font-semibold underline"
            to={returnTo ?? `/camping?${withoutSite}`}
          >
            {copy.returnResults}
          </Link>
        </Card>
      ) : null}
      {params.get('view') === 'map' || params.has('nearby') ? (
        <p className="rounded-xl border border-border bg-surface-muted p-4 text-sm text-ink-muted">
          {copy.mapUnavailable}
        </p>
      ) : null}
      <div className="grid items-start gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside
          aria-label={copy.filters}
          className="hidden rounded-2xl border border-border bg-surface-card p-4 lg:block"
        >
          <h2 className="mb-4 font-bold">{copy.filters}</h2>
          {catalogue.data ? (
            <CampingFilters value={state} options={catalogue.data} onChange={update} />
          ) : (
            <p className="text-sm text-ink-muted">
              {catalogue.isError ? copy.error : copy.loading}
            </p>
          )}
        </aside>
        <section aria-label={copy.searchLabel} className="min-w-0 space-y-5">
          {count > 0 ? (
            <div className="flex flex-wrap gap-2">
              {groups.flatMap((g) =>
                state[g.key].map((value) => (
                  <button
                    key={`${g.key}-${value}`}
                    type="button"
                    aria-label={`${copy.remove}: ${g.options.find((o) => o.value === value)?.label ?? value}`}
                    className="min-h-11 max-w-full rounded-full border border-border bg-surface-muted px-3 text-left text-xs break-words"
                    onClick={() => update({ [g.key]: state[g.key].filter((v) => v !== value) })}
                  >
                    {g.options.find((o) => o.value === value)?.label ?? value} ×
                  </button>
                )),
              )}
              <Button variant="ghost" onClick={clear}>
                {copy.clearAll}
              </Button>
            </div>
          ) : null}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p
              role="status"
              aria-live="polite"
              aria-atomic="true"
              className="text-sm text-ink-muted"
            >
              {results.isPending
                ? copy.loading
                : !error && data
                  ? `${data.total} ${copy.results}`
                  : ''}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="secondary"
                className="min-h-11 lg:hidden"
                disabled={!catalogue.data}
                onClick={() => setDrawer(true)}
              >
                {copy.filters}
                {count ? ` (${count})` : ''}
              </Button>
              <label className="sr-only" htmlFor="camping-sort">
                {copy.sort}
              </label>
              <select
                id="camping-sort"
                className="min-h-11 max-w-full rounded-xl border border-border bg-surface-card px-3 text-sm"
                value={state.sort}
                onChange={(e) => update({ sort: e.target.value as CampingState['sort'] })}
              >
                {Object.entries(copy.sortLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              <div
                role="group"
                aria-label={copy.view}
                className="flex rounded-xl border border-border bg-surface-card p-1"
              >
                {(['grid', 'list'] as const).map((view) => (
                  <button
                    key={view}
                    type="button"
                    aria-pressed={state.view === view}
                    className={cn(
                      'min-h-11 rounded-lg px-3 text-xs font-semibold',
                      state.view === view
                        ? 'bg-forest text-warm-white dark:bg-nature'
                        : 'text-ink-muted',
                    )}
                    onClick={() => update({ view })}
                  >
                    {copy[view]}
                  </button>
                ))}
              </div>
            </div>
          </div>
          {error ? (
            <Card role="alert" className="py-10 text-center">
              <h2 className="text-xl font-bold">{copy.error}</h2>
              <p className="mt-2 text-sm text-ink-muted">{copy.errorDescription}</p>
              <Button
                className="mt-4 min-h-11"
                onClick={() => {
                  if (results.isError) void results.refetch();
                  if (catalogue.isError) void catalogue.refetch();
                }}
              >
                {copy.retry}
              </Button>
            </Card>
          ) : results.isPending ? (
            <DestinationResultsSkeleton view={state.view} />
          ) : data?.items.length ? (
            <>
              <div
                aria-busy={results.isFetching}
                className={cn(
                  'grid gap-4',
                  state.view === 'grid' && 'sm:grid-cols-2 xl:grid-cols-3',
                )}
              >
                {data.items.map((site) => (
                  <CampingSiteCard
                    key={site.id}
                    destination={site}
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
                  disabled={data.page <= 1 || results.isFetching}
                  onClick={() => update({ page: data.page - 1 })}
                >
                  {copy.previous}
                </Button>
                <span className="text-sm text-ink-muted">
                  {copy.page} {data.page} {copy.of} {data.totalPages}
                </span>
                <Button
                  variant="secondary"
                  disabled={data.page >= data.totalPages || data.page >= 500 || results.isFetching}
                  onClick={() => update({ page: data.page + 1 })}
                >
                  {copy.next}
                </Button>
              </nav>
            </>
          ) : (
            <Card className="py-12 text-center">
              <h2 className="text-xl font-bold">{copy.empty}</h2>
              <p className="mt-2 text-sm text-ink-muted">{copy.emptyDescription}</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <Button
                  variant="secondary"
                  onClick={() => document.getElementById('camping-search')?.focus()}
                >
                  {copy.editSearch}
                </Button>
                <Button onClick={clear}>{copy.clearFilters}</Button>
              </div>
            </Card>
          )}
        </section>
      </div>
      {drawer && catalogue.data ? (
        <CampingFilterDrawer
          value={state}
          options={catalogue.data}
          onApply={update}
          onClose={() => setDrawer(false)}
        />
      ) : null}
    </div>
  );
}
