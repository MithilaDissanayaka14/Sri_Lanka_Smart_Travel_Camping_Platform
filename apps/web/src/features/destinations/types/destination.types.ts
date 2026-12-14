import type {
  DestinationCardDto,
  PaginationMeta,
  SupportedLanguage,
  VerificationStatus,
} from '@sl-travel/shared-types';

// Screen-local adapter, not an agreed HTTP contract. See INTEGRATION.md.
export type DestinationSort = 'default' | 'name-asc' | 'name-desc';
export type DestinationView = 'grid' | 'list';
export interface DestinationFilters {
  provinces: string[];
  districts: string[];
  categories: string[];
  statuses: VerificationStatus[];
}
export interface DestinationSearchState extends DestinationFilters {
  q: string;
  sort: DestinationSort;
  page: number;
  view: DestinationView;
}
export interface FilterOption {
  value: string;
  label: string;
}
export interface DestinationFilterOptions {
  provinces: FilterOption[];
  districts: (FilterOption & { province: string })[];
  categories: FilterOption[];
  statuses: VerificationStatus[];
}
export interface DestinationResults {
  items: DestinationCardDto[];
  pagination: PaginationMeta;
}
export interface DestinationDataSource {
  mode: 'development' | 'unavailable';
  getFilterOptions: (
    language: SupportedLanguage,
    signal?: AbortSignal,
  ) => Promise<DestinationFilterOptions>;
  list: (
    state: DestinationSearchState,
    language: SupportedLanguage,
    signal?: AbortSignal,
  ) => Promise<DestinationResults>;
}
