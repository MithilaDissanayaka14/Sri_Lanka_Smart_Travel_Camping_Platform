import { type FormEvent, useMemo, useState } from 'react';
import { LocateFixed, MapPin, Search, Tent, Compass, Landmark, Wrench } from 'lucide-react';
import { useNavigate } from 'react-router';
import { Button } from '@/components/ui/Button';
import {
  FEATURED_CAMPSITES,
  FEATURED_DESTINATIONS,
  FEATURED_MAP_MARKERS,
} from '@/features/home/data/home.data';
import { HOME_COPY } from '@/features/home/data/home.i18n';
import type { SearchCategory } from '@/features/home/types/home.types';
import { useLanguage } from '@/hooks/useLanguage';
import { cn } from '@/utils/cn';

interface SearchSuggestion {
  id: string;
  label: string;
  subtitle: string;
  category: Exclude<SearchCategory, 'all'>;
  to: string;
}

export function QuickSearchSection() {
  const { language } = useLanguage();
  const copy = HOME_COPY[language];
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<SearchCategory>('all');
  const [focused, setFocused] = useState(false);
  const [locationState, setLocationState] = useState<'idle' | 'ready' | 'unavailable'>('idle');

  const searchableItems = useMemo<SearchSuggestion[]>(() => {
    const markerItems: SearchSuggestion[] = FEATURED_MAP_MARKERS.map((m) => ({
      id: `marker-${m.id}`,
      label: m.name[language],
      subtitle: m.district[language],
      category: m.category,
      to:
        m.category === 'camping'
          ? `/camping?site=${m.slug}`
          : `/explore?place=${m.slug}&category=${m.category}`,
    }));

    const destItems: SearchSuggestion[] = FEATURED_DESTINATIONS.map((d) => ({
      id: `dest-${d.id}`,
      label: d.name[language],
      subtitle: d.district[language],
      category: 'destination',
      to: d.to,
    }));

    const campItems: SearchSuggestion[] = FEATURED_CAMPSITES.map((c) => ({
      id: `camp-${c.id}`,
      label: c.name[language],
      subtitle: c.areaAndDistrict[language],
      category: 'camping',
      to: c.to,
    }));

    const seen = new Set<string>();
    return [...markerItems, ...destItems, ...campItems].filter((item) => {
      const key = item.label.toLowerCase();
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }, [language]);

  const suggestions = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      return [];
    }
    return searchableItems
      .filter((item) => {
        const matchesCategory = category === 'all' || item.category === category;
        const matchesQuery =
          item.label.toLowerCase().includes(trimmed) ||
          item.subtitle.toLowerCase().includes(trimmed);
        return matchesCategory && matchesQuery;
      })
      .slice(0, 6);
  }, [category, query, searchableItems]);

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
      category === 'camping' ? '/camping' : category === 'service' ? '/map' : '/explore';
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
    { id: 'camping', label: copy.quickSearch.categories.camping },
    { id: 'attraction', label: copy.quickSearch.categories.attraction },
    { id: 'service', label: copy.quickSearch.categories.service },
  ];

  const categoryIcon = (cat: Exclude<SearchCategory, 'all'>) => {
    switch (cat) {
      case 'camping':
        return <Tent className="h-4 w-4 text-nature" aria-hidden="true" />;
      case 'attraction':
        return <Landmark className="h-4 w-4 text-gold-deep dark:text-gold" aria-hidden="true" />;
      case 'service':
        return <Wrench className="h-4 w-4 text-ink-muted" aria-hidden="true" />;
      default:
        return <Compass className="h-4 w-4 text-nature" aria-hidden="true" />;
    }
  };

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
                // Delay close slightly so click on suggestion registers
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

            {focused && query.trim().length > 0 ? (
              <div
                role="listbox"
                aria-label="Search suggestions"
                className="absolute right-0 left-0 z-30 mt-2 overflow-hidden rounded-xl border border-border bg-surface-card shadow-xl"
              >
                {suggestions.length > 0 ? (
                  <ul className="divide-y divide-border">
                    {suggestions.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => navigate(item.to)}
                          className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-elevated"
                        >
                          <div className="flex items-center gap-3">
                            {categoryIcon(item.category)}
                            <div>
                              <p className="text-sm font-semibold text-ink">{item.label}</p>
                              <p className="flex items-center gap-1 text-xs text-ink-muted">
                                <MapPin className="h-3 w-3" aria-hidden="true" />
                                {item.subtitle}
                              </p>
                            </div>
                          </div>
                          <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-[11px] font-medium text-ink-muted capitalize">
                            {item.category}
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
              <LocateFixed
                className={cn(
                  'h-4 w-4',
                  locationState === 'ready' ? 'text-nature' : 'text-ink-muted',
                )}
                aria-hidden="true"
              />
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
