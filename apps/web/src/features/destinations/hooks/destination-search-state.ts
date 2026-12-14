import type {
  DestinationFilters,
  DestinationFilterOptions,
  DestinationSearchState,
} from '../types/destination.types';

export const EMPTY_FILTERS: DestinationFilters = {
  provinces: [],
  districts: [],
  categories: [],
  statuses: [],
};
const STATUSES = [
  'OFFICIALLY_VERIFIED',
  'COMMUNITY_REPORTED',
  'ESTIMATED',
  'OUTDATED',
  'UNVERIFIED',
] as const;
const STATE_KEYS = ['q', 'province', 'district', 'category', 'status', 'sort', 'page', 'view'];
const unique = (values: string[]) => [...new Set(values.filter(Boolean))].sort();

export function readDestinationState(params: URLSearchParams): DestinationSearchState {
  const sort = params.get('sort');
  const pageValue = params.get('page') ?? '1';
  const page = /^\d+$/.test(pageValue) ? Number(pageValue) : 1;
  return {
    q: (params.get('q') ?? '').trim().slice(0, 200),
    provinces: unique(params.getAll('province')),
    districts: unique(params.getAll('district')),
    categories: unique(
      params
        .getAll('category')
        .map((value) =>
          value === 'attraction' ? 'attractions' : value === 'destination' ? 'destinations' : value,
        ),
    ),
    statuses: STATUSES.filter((status) => params.getAll('status').includes(status)),
    sort: sort === 'name-asc' || sort === 'name-desc' ? sort : 'default',
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
    view: params.get('view') === 'list' ? 'list' : 'grid',
  };
}

export function validateDestinationFilters(
  filters: DestinationFilters,
  options: DestinationFilterOptions,
): DestinationFilters {
  const provinces = unique(
    filters.provinces.filter((value) => options.provinces.some((option) => option.value === value)),
  );
  return {
    provinces,
    districts: unique(
      filters.districts.filter((value) =>
        options.districts.some(
          (option) =>
            option.value === value && (!provinces.length || provinces.includes(option.province)),
        ),
      ),
    ),
    categories: unique(
      filters.categories.filter((value) =>
        options.categories.some((option) => option.value === value),
      ),
    ),
    statuses: filters.statuses.filter((value) => options.statuses.includes(value)),
  };
}

export function writeDestinationState(
  current: URLSearchParams,
  state: DestinationSearchState,
): URLSearchParams {
  const next = new URLSearchParams(current);
  STATE_KEYS.forEach((key) => next.delete(key));
  if (state.q) next.set('q', state.q);
  for (const [key, values] of [
    ['province', state.provinces],
    ['district', state.districts],
    ['category', state.categories],
    ['status', state.statuses],
  ] as const) {
    unique([...values]).forEach((value) => next.append(key, value));
  }
  if (state.sort !== 'default') next.set('sort', state.sort);
  if (state.page > 1) next.set('page', String(state.page));
  if (state.view !== 'grid') next.set('view', state.view);
  return next;
}
