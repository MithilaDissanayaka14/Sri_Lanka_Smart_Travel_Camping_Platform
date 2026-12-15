import type {
  ApiSuccessResponse,
  CampingFilterCatalogue,
  CampingListingItem,
  PaginatedResponse,
  SupportedLanguage,
} from '@sl-travel/shared-types';
import { apiClient, unwrapApiResponse } from '@/lib/api-client';
import type { CampingState } from '../camping-state';
export function fetchCampingFilters(lang: SupportedLanguage, signal?: AbortSignal) {
  return unwrapApiResponse(
    apiClient.get<ApiSuccessResponse<CampingFilterCatalogue>>('/camping-sites/filters', {
      params: { lang },
      signal,
    }),
  );
}
export function fetchCampingSites(
  state: Omit<CampingState, 'view'>,
  lang: SupportedLanguage,
  signal?: AbortSignal,
) {
  const params = new URLSearchParams({
    lang,
    page: String(state.page),
    limit: '12',
    sort: state.sort,
  });
  if (state.q) params.set('q', state.q);
  (['district', 'type', 'facility', 'status'] as const).forEach((key) =>
    state[key].forEach((value) => params.append(key, value)),
  );
  return unwrapApiResponse(
    apiClient.get<ApiSuccessResponse<PaginatedResponse<CampingListingItem>>>('/camping-sites', {
      params,
      signal,
    }),
  );
}
