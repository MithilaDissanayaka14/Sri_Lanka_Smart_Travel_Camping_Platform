import { Search, SlidersHorizontal, X } from 'lucide-react';
import type { MapMarkerType, VerificationStatus } from '@sl-travel/shared-types';
import { Button } from '@/components/ui/Button';
import type { MapScreenCopy } from '@/features/map/data/map.i18n';
import { cn } from '@/utils/cn';

interface MapSearchPanelProps {
  copy: MapScreenCopy;
  searchText: string;
  onSearchTextChange: (value: string) => void;
  selectedType: 'all' | MapMarkerType;
  onTypeChange: (type: 'all' | MapMarkerType) => void;
  district: string;
  onDistrictChange: (district: string) => void;
  province: string;
  onProvinceChange: (province: string) => void;
  categorySlug: string;
  onCategorySlugChange: (slug: string) => void;
  verificationStatus: VerificationStatus | '';
  onVerificationChange: (status: VerificationStatus | '') => void;
  facility: string;
  onFacilityChange: (facility: string) => void;
  filtersOpen: boolean;
  onToggleFilters: () => void;
  onClearFilters: () => void;
  filterOptions: {
    districts: Array<{ value: string; label: string }>;
    provinces: string[];
    categories: Array<{ slug: string; name: string }>;
    facilities: string[];
  };
  activeFilterCount: number;
}

const VERIFICATION_STATES: VerificationStatus[] = [
  'OFFICIALLY_VERIFIED',
  'COMMUNITY_REPORTED',
  'ESTIMATED',
  'OUTDATED',
  'UNVERIFIED',
];

export function MapSearchPanel({
  copy,
  searchText,
  onSearchTextChange,
  selectedType,
  onTypeChange,
  district,
  onDistrictChange,
  province,
  onProvinceChange,
  categorySlug,
  onCategorySlugChange,
  verificationStatus,
  onVerificationChange,
  facility,
  onFacilityChange,
  filtersOpen,
  onToggleFilters,
  onClearFilters,
  filterOptions,
  activeFilterCount,
}: MapSearchPanelProps) {
  const typeButtons: Array<{ id: 'all' | MapMarkerType; label: string }> = [
    { id: 'all', label: copy.types.all },
    { id: 'destination', label: copy.types.destination },
    { id: 'attraction', label: copy.types.attraction },
    { id: 'camping_site', label: copy.types.camping_site },
  ];

  return (
    <div className="space-y-3 border-b border-border bg-surface-card p-4">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchText}
            onChange={(e) => onSearchTextChange(e.target.value)}
            placeholder={copy.searchPlaceholder}
            aria-label={copy.searchAriaLabel}
            className="h-10 w-full rounded-xl border border-border bg-surface pr-8 pl-9 text-sm text-ink placeholder:text-ink-muted/75 focus:border-nature focus:outline-none"
          />
          {searchText ? (
            <button
              type="button"
              onClick={() => onSearchTextChange('')}
              aria-label="Clear search"
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1 text-ink-muted hover:text-ink"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <Button
          type="button"
          size="sm"
          variant={filtersOpen || activeFilterCount > 0 ? 'primary' : 'secondary'}
          onClick={onToggleFilters}
          aria-expanded={filtersOpen}
          className="h-10 shrink-0 px-3"
        >
          <SlidersHorizontal className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
          <span>{copy.filtersButton}</span>
          {activeFilterCount > 0 ? (
            <span className="ml-1.5 rounded-full bg-white/25 px-1.5 text-[10px] font-bold">
              {activeFilterCount}
            </span>
          ) : null}
        </Button>
      </div>

      {/* Type pills */}
      <div role="group" aria-label="Place type filter" className="flex flex-wrap gap-1.5">
        {typeButtons.map((btn) => {
          const active = selectedType === btn.id;
          return (
            <button
              key={btn.id}
              type="button"
              aria-pressed={active}
              onClick={() => onTypeChange(btn.id)}
              className={cn(
                'cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition-colors',
                active
                  ? 'border-forest bg-forest text-warm-white dark:border-nature dark:bg-nature'
                  : 'border-border bg-surface text-ink-muted hover:border-nature/45 hover:text-ink',
              )}
            >
              {btn.label}
            </button>
          );
        })}
      </div>

      {/* Collapsible Advanced Filters */}
      {filtersOpen ? (
        <div className="space-y-2.5 rounded-xl border border-border bg-surface-elevated/50 p-3">
          <div className="grid gap-2.5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="map-filter-province"
                className="block text-[11px] font-semibold text-ink-muted"
              >
                {copy.filterLabels.province}
              </label>
              <select
                id="map-filter-province"
                value={province}
                onChange={(e) => onProvinceChange(e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-2.5 text-xs text-ink"
              >
                <option value="">{copy.filterLabels.any}</option>
                {filterOptions.provinces.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="map-filter-district"
                className="block text-[11px] font-semibold text-ink-muted"
              >
                {copy.filterLabels.district}
              </label>
              <select
                id="map-filter-district"
                value={district}
                onChange={(e) => onDistrictChange(e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-2.5 text-xs text-ink"
              >
                <option value="">{copy.filterLabels.any}</option>
                {filterOptions.districts.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="map-filter-category"
                className="block text-[11px] font-semibold text-ink-muted"
              >
                {copy.filterLabels.category}
              </label>
              <select
                id="map-filter-category"
                value={categorySlug}
                onChange={(e) => onCategorySlugChange(e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-2.5 text-xs text-ink"
              >
                <option value="">{copy.filterLabels.any}</option>
                {filterOptions.categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="map-filter-verification"
                className="block text-[11px] font-semibold text-ink-muted"
              >
                {copy.filterLabels.verification}
              </label>
              <select
                id="map-filter-verification"
                value={verificationStatus}
                onChange={(e) =>
                  onVerificationChange((e.target.value as VerificationStatus | '') ?? '')
                }
                className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-2.5 text-xs text-ink"
              >
                <option value="">{copy.filterLabels.any}</option>
                {VERIFICATION_STATES.map((status) => (
                  <option key={status} value={status}>
                    {copy.verificationLabels[status]}
                  </option>
                ))}
              </select>
            </div>

            {filterOptions.facilities.length > 0 ? (
              <div className="sm:col-span-2">
                <label
                  htmlFor="map-filter-facility"
                  className="block text-[11px] font-semibold text-ink-muted"
                >
                  {copy.filterLabels.facility}
                </label>
                <select
                  id="map-filter-facility"
                  value={facility}
                  onChange={(e) => onFacilityChange(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-border bg-surface px-2.5 text-xs text-ink"
                >
                  <option value="">{copy.filterLabels.any}</option>
                  {filterOptions.facilities.map((fac) => (
                    <option key={fac} value={fac}>
                      {fac}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
          </div>

          {activeFilterCount > 0 ? (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClearFilters}
                className="cursor-pointer text-xs font-semibold text-nature hover:underline"
              >
                {copy.clearFilters}
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
