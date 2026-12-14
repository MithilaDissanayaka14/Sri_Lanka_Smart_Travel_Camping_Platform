import { X } from 'lucide-react';
import { HOME_COPY } from '@/features/home/data/home.i18n';
import { useLanguage } from '@/hooks/useLanguage';
import { DESTINATIONS_COPY } from '../data/destinations.i18n';
import type { DestinationFilters, DestinationFilterOptions } from '../types/destination.types';

export function ActiveFilterChips({
  filters,
  options,
  onRemove,
  onClear,
}: {
  filters: DestinationFilters;
  options: DestinationFilterOptions;
  onRemove: (key: keyof DestinationFilters, value: string) => void;
  onClear: () => void;
}) {
  const { language } = useLanguage();
  const copy = DESTINATIONS_COPY[language];
  const chips = (Object.keys(filters) as (keyof DestinationFilters)[]).flatMap((key) =>
    filters[key].map((value) => ({
      key,
      value,
      label:
        key === 'statuses'
          ? HOME_COPY[language].verificationLabels[
              value as keyof typeof HOME_COPY.en.verificationLabels
            ]
          : (options[key].find((option) => option.value === value)?.label ?? value),
    })),
  );
  if (!chips.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <button
          key={`${chip.key}-${chip.value}`}
          type="button"
          aria-label={`${copy.remove}: ${chip.label}`}
          onClick={() => onRemove(chip.key, chip.value)}
          className="inline-flex min-h-11 max-w-full items-center gap-2 rounded-full border border-border bg-surface-muted px-3 text-left text-xs font-medium text-ink hover:border-nature"
        >
          <span className="min-w-0 break-words">{chip.label}</span>
          <X className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </button>
      ))}
      <button
        type="button"
        onClick={onClear}
        className="min-h-11 rounded-lg px-2 text-sm font-semibold text-ink-muted underline underline-offset-4 hover:text-ink"
      >
        {copy.clearAll}
      </button>
    </div>
  );
}
