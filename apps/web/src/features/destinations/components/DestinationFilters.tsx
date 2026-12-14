import { HOME_COPY } from '@/features/home/data/home.i18n';
import { useLanguage } from '@/hooks/useLanguage';
import { DESTINATIONS_COPY } from '../data/destinations.i18n';
import { validateDestinationFilters } from '../hooks/destination-search-state';
import type {
  DestinationFilters as Filters,
  DestinationFilterOptions,
  FilterOption,
} from '../types/destination.types';

export function DestinationFilters({
  value,
  options,
  onChange,
}: {
  value: Filters;
  options: DestinationFilterOptions;
  onChange: (filters: Filters) => void;
}) {
  const { language } = useLanguage();
  const copy = DESTINATIONS_COPY[language];
  const groups: { key: keyof Filters; label: string; options: FilterOption[] }[] = [
    { key: 'provinces', label: copy.province, options: options.provinces },
    {
      key: 'districts',
      label: copy.district,
      options: options.districts.filter(
        (option) => !value.provinces.length || value.provinces.includes(option.province),
      ),
    },
    { key: 'categories', label: copy.category, options: options.categories },
    {
      key: 'statuses',
      label: copy.status,
      options: options.statuses.map((status) => ({
        value: status,
        label: HOME_COPY[language].verificationLabels[status],
      })),
    },
  ];
  return (
    <div className="space-y-6">
      {groups.map((group) => (
        <fieldset key={group.key} className="min-w-0">
          <legend className="mb-2 text-sm font-semibold text-ink">{group.label}</legend>
          {group.key === 'districts' ? (
            <p className="mb-2 text-xs leading-relaxed text-ink-muted">{copy.districtHint}</p>
          ) : null}
          <div className="space-y-1">
            {group.options.map((option) => (
              <label
                key={option.value}
                className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg px-2 py-2 text-sm text-ink-muted hover:bg-surface-muted"
              >
                <input
                  type="checkbox"
                  checked={value[group.key].some((selected) => selected === option.value)}
                  onChange={(event) =>
                    onChange(
                      validateDestinationFilters(
                        {
                          ...value,
                          [group.key]: event.target.checked
                            ? [...value[group.key], option.value]
                            : value[group.key].filter((item) => item !== option.value),
                        },
                        options,
                      ),
                    )
                  }
                  className="h-4 w-4 shrink-0 accent-nature"
                />
                <span className="min-w-0 break-words">{option.label}</span>
              </label>
            ))}
            {group.key === 'districts' && !group.options.length ? (
              <p className="text-xs text-ink-muted">{copy.noDistricts}</p>
            ) : null}
          </div>
        </fieldset>
      ))}
    </div>
  );
}
