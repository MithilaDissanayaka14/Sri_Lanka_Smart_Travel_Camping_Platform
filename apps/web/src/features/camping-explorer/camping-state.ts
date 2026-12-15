import type { CampingListingQuery } from '@sl-travel/shared-types';
export const FILTER_KEYS = ['district', 'type', 'facility', 'status'] as const;
export type FilterKey = (typeof FILTER_KEYS)[number];
export type CampingState = Required<
  Pick<CampingListingQuery, 'q' | 'district' | 'type' | 'facility' | 'status' | 'sort' | 'page'>
> & { view: 'grid' | 'list' };
export const EMPTY_FILTERS = { district: [], type: [], facility: [], status: [] };
export function readCampingState(params: URLSearchParams): CampingState {
  const page = Number(params.get('page') || 1),
    sort = params.get('sort');
  return {
    q: (params.get('q') || '').trim().slice(0, 120),
    district: [...new Set(params.getAll('district'))],
    type: params.getAll('type') as CampingState['type'],
    facility: [...new Set(params.getAll('facility'))],
    status: params.getAll('status') as CampingState['status'],
    sort: sort === 'updated' || sort === 'name-desc' ? sort : 'name-asc',
    page: Number.isInteger(page) && page > 0 && page <= 500 ? page : 1,
    view: params.get('view') === 'list' ? 'list' : 'grid',
  };
}
export function writeCampingState(params: URLSearchParams, state: CampingState) {
  const next = new URLSearchParams(params);
  ['q', 'sort', 'page', 'view', ...FILTER_KEYS].forEach((k) => next.delete(k));
  if (state.q) next.set('q', state.q);
  FILTER_KEYS.forEach((k) => [...new Set(state[k])].sort().forEach((v) => next.append(k, v)));
  if (state.sort !== 'name-asc') next.set('sort', state.sort);
  if (state.page > 1) next.set('page', String(state.page));
  if (state.view === 'list') next.set('view', 'list');
  return next;
}
