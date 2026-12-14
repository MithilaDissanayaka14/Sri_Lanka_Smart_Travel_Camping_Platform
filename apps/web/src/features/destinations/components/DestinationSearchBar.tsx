import { useState } from 'react';
import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useLanguage } from '@/hooks/useLanguage';
import { DESTINATIONS_COPY } from '../data/destinations.i18n';

export function DestinationSearchBar({
  query,
  onSearch,
}: {
  query: string;
  onSearch: (query: string) => void;
}) {
  const { language } = useLanguage();
  const copy = DESTINATIONS_COPY[language];
  const [input, setInput] = useState({ query, draft: query });
  // Sync committed navigation during render, retaining the input DOM and its focus.
  if (input.query !== query) setInput({ query, draft: query });
  const draft = input.query === query ? input.draft : query;
  const setDraft = (value: string) => setInput({ query, draft: value });
  return (
    <form
      role="search"
      aria-label={copy.searchLabel}
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(draft.trim());
      }}
      className="flex w-full flex-wrap gap-2 rounded-2xl border border-border bg-surface-card p-2 shadow-xs focus-within:border-nature sm:flex-nowrap"
    >
      <div className="flex min-w-0 flex-1 items-center gap-2 px-2">
        <Search className="h-5 w-5 shrink-0 text-nature dark:text-sage" aria-hidden="true" />
        <label htmlFor="destination-search" className="sr-only">
          {copy.searchLabel}
        </label>
        <input
          id="destination-search"
          name="q"
          type="search"
          maxLength={200}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={copy.searchPlaceholder}
          className="min-h-11 w-full min-w-0 rounded-lg bg-transparent px-1 text-sm text-ink placeholder:text-ink-muted [&::-webkit-search-cancel-button]:appearance-none"
        />
        {draft || query ? (
          <button
            type="button"
            aria-label={copy.clearSearch}
            onClick={() => {
              setDraft('');
              onSearch('');
              document.getElementById('destination-search')?.focus();
            }}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-ink-muted hover:bg-surface-muted"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>
      <Button type="submit" className="min-h-11 w-full shrink-0 sm:w-auto sm:px-6">
        {copy.search}
      </Button>
    </form>
  );
}
