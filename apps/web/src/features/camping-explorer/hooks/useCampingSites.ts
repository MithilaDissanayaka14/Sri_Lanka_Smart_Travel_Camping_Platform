import { useQuery } from '@tanstack/react-query';
import type { SupportedLanguage } from '@sl-travel/shared-types';
import type { CampingState } from '../camping-state';
import { fetchCampingSites } from '../services/camping-explorer.service';
export function useCampingSites(state: CampingState, lang: SupportedLanguage) {
  const { view: _view, ...query } = state;
  return useQuery({
    queryKey: ['camping-explorer', lang, query],
    queryFn: ({ signal }) => fetchCampingSites(query, lang, signal),
  });
}
