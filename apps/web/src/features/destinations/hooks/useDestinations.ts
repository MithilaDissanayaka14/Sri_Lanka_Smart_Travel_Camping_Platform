import { useQuery } from '@tanstack/react-query';
import { useLanguage } from '@/hooks/useLanguage';
import { destinationsDataSource } from '../services/destinations.service';
import type { DestinationSearchState } from '../types/destination.types';

export function useDestinationFilterOptions() {
  const { language } = useLanguage();
  return useQuery({
    queryKey: ['destinations', destinationsDataSource.mode, 'filters', language],
    queryFn: ({ signal }) => destinationsDataSource.getFilterOptions(language, signal),
    enabled: destinationsDataSource.mode !== 'unavailable',
  });
}

export function useDestinations(state: DestinationSearchState, enabled: boolean) {
  const { language } = useLanguage();
  // Presentation does not affect the data query or cause a network request.
  const { view: _view, ...query } = state;
  return useQuery({
    queryKey: ['destinations', destinationsDataSource.mode, language, query],
    queryFn: ({ signal }) =>
      destinationsDataSource.list({ ...query, view: 'grid' }, language, signal),
    enabled: enabled && destinationsDataSource.mode !== 'unavailable',
  });
}
