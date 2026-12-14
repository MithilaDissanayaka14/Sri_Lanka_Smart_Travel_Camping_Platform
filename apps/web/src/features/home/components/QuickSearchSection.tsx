import { type FormEvent, useEffect, useState } from 'react';
import {
  Compass,
  Landmark,
  Loader2,
  LocateFixed,
  MapPin,
  Search,
  Tent,
  Wrench,
} from 'lucide-react';
import { useNavigate } from 'react-router';
import { Button } from '@/components/ui/Button';
import { HOME_COPY } from '@/features/home/data/home.i18n';
import { useSearchSuggestions } from '@/features/home/hooks/useHomeData';
import type { SearchCategory } from '@/features/home/types/home.types';
import { useLanguage } from '@/hooks/useLanguage';
import { cn } from '@/utils/cn';

export function QuickSearchSection() {
  const { language } = useLanguage();
  const copy = HOME_COPY[language];
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [category, setCategory] = useState<SearchCategory>('all');
  const [focused, setFocused] = useState(false);
  const [locationState, setLocationState] = useState<'idle' | 'ready' | 'unavailable'>('idle');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 220);
    return () => window.clearTimeout(timer);
  }, [query]);

  const apiType = category === 'service' ? 'all' : category;
  const suggestionsQuery = useSearchSuggestions(debouncedQuery, apiType);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) {
      params.set('q', query.trim());
    }
    if (category !== 'all') {
      params.set('category', category);
    }
    if (locationState === 'ready') {
      params.set('nearby', '1');
    }

    const baseRoute =
      category === 'camping_site' ? '/camping' : category === 'service' ? '/map' : '/destinations';
    const qs = params.toString();
    navigate(qs ? `${baseRoute}?${qs}` : baseRoute);
  };

  const handleNearMe = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setLocationState('unavailable');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      () => setLocationState('ready'),
      () => setLocationState('unavailable'),
      { timeout: 6000 },
    );
  };

  const categories: Array<{ id: SearchCategory; label: string }> = [
    { id: 'all', label: copy.quickSearch.categories.all },
    { id: 'destination', label: copy.quickSearch.categories.destination },
    { id: 'camping_site', label: copy.quickSearch.categories.camping },
    { id: 'attraction', label: copy.quickSearch.categories.attraction },
    { id: 'service', label: copy.quickSearch.categories.service },
  ];

  const categoryIcon = (cat: 'destination' | 'camping_site' | 'attraction') => {
    switch (cat) {
      case 'camping_site':
        return <Tent className="h-4 w-4 text-nature" aria-hidden="true" />;
      case 'attraction':
        return <Landmark className="h-4 w-4 text-gold-deep dark:text-gold" aria-hidden="true" />;
      default:
        return <Compass className="h-4 w-4 text-nature" aria-hidden="true" />;
    }
  };

  const showDropdown = focused && query.trim().length >= 2;
  const suggestions = suggestionsQuery.data ?? [];

  return (
    <section
      aria-label={copy.quickSearch.label}
      className="relative z-20 mx-auto -mt-10 max-w-6xl px-4 sm:px-6 lg:px-8"
    >
      <div className="rounded-2xl border border-border bg-surface-card p-4 shadow-xl sm:p-6">
        <div
          role="tablist"
          aria-label="Search category filter"
          className="mb-4 flex flex-wrap gap-2"
        >
          {categories.map((item) => {
            const selected = category === item.id;
            return (
              <button
                key={item.id}
                role="tab"
                aria-selected={selected}
                type="button"
                onClick={() => setCategory(item.id)}
                className={cn(
                  'cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors sm:text-sm',
                  selected
                    ? 'bg-forest text-warm-white dark:bg-nature dark:text-white'
                    : 'bg-surface-muted text-ink-muted hover:text-ink',
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="relative flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <label htmlFor="quick-search-input" className="sr-only">
              {copy.quickSearch.label}
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              id="quick-search-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => {
                window.setTimeout(() => setFocused(false), 150);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setFocused(false);
                }
              }}
              placeholder={copy.quickSearch.placeholder}
              autoComplete="off"
              className="w-full rounded-xl border border-border bg-surface-elevated py-3 pr-4 pl-11 text-sm text-ink placeholder:text-ink-muted/75 focus:border-nature focus:bg-surface-card focus:outline-none sm:text-base"
            />

            {showDropdown ? (
              <div
                role="listbox"
                aria-label="Search suggestions"
                className="absolute right-0 left-0 z-30 mt-2 overflow-hidden rounded-xl border border-border bg-surface-card shadow-xl"
              >
                {suggestionsQuery.isFetching ? (
                  <div className="flex items-center gap-2 px-4 py-3 text-xs text-ink-muted">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-nature" aria-hidden="true" />
                    <span>{copy.quickSearch.loadingSuggestions}</span>
                  </div>
                ) : suggestionsQuery.isError ? (
                  <p className="px-4 py-3 text-xs text-ink-muted">
                    {copy.quickSearch.suggestionsError}
                  </p>
                ) : suggestions.length > 0 ? (
                  <ul className="divide-y divide-border">
                    {suggestions.map((item) => (
                      <li key={`${item.type}-${item.id}`}>
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => navigate(item.detailRoute)}
                          className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-elevated"
                        >
                          <div className="flex items-center gap-3">
                            {categoryIcon(item.type)}
                            <div>
                              <p className="text-sm font-semibold text-ink">{item.name}</p>
                              <p className="flex items-center gap-1 text-xs text-ink-muted">
                                <MapPin className="h-3 w-3" aria-hidden="true" />
                                {item.district}
                              </p>
                            </div>
                          </div>
                          <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-[11px] font-medium text-ink-muted capitalize">
                            {item.type.replace('_', ' ')}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="px-4 py-3 text-xs text-ink-muted">
                    {copy.quickSearch.noSuggestions}
                  </p>
                )}
              </div>
            ) : null}
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <Button
              type="button"
              variant="secondary"
              onClick={handleNearMe}
              className="justify-center whitespace-nowrap"
            >
              {category === 'service' ? (
                <Wrench className="h-4 w-4 text-ink-muted" aria-hidden="true" />
              ) : (
                <LocateFixed
                  className={cn(
                    'h-4 w-4',
                    locationState === 'ready' ? 'text-nature' : 'text-ink-muted',
                  )}
                  aria-hidden="true"
                />
              )}
              <span>
                {locationState === 'ready'
                  ? copy.quickSearch.nearMeActive
                  : locationState === 'unavailable'
                    ? copy.quickSearch.nearMeUnavailable
                    : copy.quickSearch.nearMe}
              </span>
            </Button>

            <Button type="submit" variant="primary" size="md" className="min-w-[132px]">
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>{copy.quickSearch.searchButton}</span>
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}
