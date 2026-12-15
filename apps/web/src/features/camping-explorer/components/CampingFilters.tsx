import type { CampingFilterCatalogue } from '@sl-travel/shared-types';
import { useLanguage } from '@/hooks/useLanguage';
import { filterGroups } from '../camping-filter-groups';
import type { CampingState, FilterKey } from '../camping-state';
export type Filters = Pick<CampingState, FilterKey>;
export function CampingFilters({
  value,
  options,
  onChange,
}: {
  value: Filters;
  options: CampingFilterCatalogue;
  onChange: (filters: Filters) => void;
}) {
  const { language } = useLanguage();
  return (
    <div className="space-y-5">
      {filterGroups(options, language).map((group) => (
        <fieldset key={group.key} className="min-w-0">
          <legend className="mb-2 text-sm font-semibold">{group.label}</legend>
          {group.options.map((option) => (
            <label
              key={option.value}
              className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-2 text-sm text-ink-muted hover:bg-surface-muted"
            >
              <input
                type="checkbox"
                className="h-4 w-4 shrink-0 accent-nature"
                checked={value[group.key].some((v) => v === option.value)}
                onChange={(e) =>
                  onChange({
                    ...value,
                    [group.key]: e.target.checked
                      ? [...value[group.key], option.value]
                      : value[group.key].filter((v) => v !== option.value),
                  })
                }
              />
              <span className="min-w-0 break-words">{option.label}</span>
            </label>
          ))}
        </fieldset>
      ))}
    </div>
  );
}
