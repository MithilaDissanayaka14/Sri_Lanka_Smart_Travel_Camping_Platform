import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useLanguage } from '@/hooks/useLanguage';
import { DESTINATIONS_COPY } from '../data/destinations.i18n';
import { EMPTY_FILTERS } from '../hooks/destination-search-state';
import { DestinationFilters } from './DestinationFilters';
import type {
  DestinationFilters as Filters,
  DestinationFilterOptions,
} from '../types/destination.types';

export function DestinationFilterDrawer({
  value,
  options,
  onApply,
  onClose,
}: {
  value: Filters;
  options: DestinationFilterOptions;
  onApply: (filters: Filters) => void;
  onClose: () => void;
}) {
  const { language } = useLanguage();
  const copy = DESTINATIONS_COPY[language];
  const [draft, setDraft] = useState(value);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    element?.showModal();
    element?.querySelector('button')?.focus();
    document.body.style.overflow = 'hidden';
    const media = window.matchMedia('(min-width: 1024px)');
    const closeOnDesktop = () => {
      if (media.matches) element?.close();
    };
    media.addEventListener('change', closeOnDesktop);
    return () => {
      element?.close();
      document.body.style.overflow = previousOverflow;
      media.removeEventListener('change', closeOnDesktop);
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, []);
  return (
    <dialog
      ref={dialog}
      aria-labelledby="destination-filter-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialog.current) onClose();
      }}
      className="fixed inset-0 m-0 ml-auto h-dvh max-h-dvh w-full max-w-md border-l border-border bg-surface-card p-0 text-ink shadow-xl backdrop:bg-black/50"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
          <h2 id="destination-filter-title" className="text-lg font-bold">
            {copy.filters}
          </h2>
          <button
            type="button"
            aria-label={copy.close}
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded-xl hover:bg-surface-muted"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          <DestinationFilters value={draft} options={options} onChange={setDraft} />
        </div>
        <div className="flex flex-wrap gap-2 border-t border-border p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <Button variant="secondary" className="min-h-11" onClick={() => setDraft(EMPTY_FILTERS)}>
            {copy.clear}
          </Button>
          <Button
            className="min-h-11 flex-1"
            onClick={() => {
              onApply(draft);
              onClose();
            }}
          >
            {copy.apply}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
