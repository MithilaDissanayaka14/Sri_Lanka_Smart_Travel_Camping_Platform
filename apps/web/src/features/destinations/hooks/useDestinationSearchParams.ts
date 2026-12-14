import { useSearchParams } from 'react-router';
import { readDestinationState, writeDestinationState } from './destination-search-state';
import type { DestinationSearchState } from '../types/destination.types';

export function useDestinationSearchParams() {
  const [params, setParams] = useSearchParams();
  const state = readDestinationState(params);
  const update = (patch: Partial<DestinationSearchState>, replace = false) => {
    setParams(
      (current) => {
        const previous = readDestinationState(current);
        const resetsPage = ['q', 'provinces', 'districts', 'categories', 'statuses', 'sort'].some(
          (key) => key in patch,
        );
        return writeDestinationState(current, {
          ...previous,
          ...patch,
          page: patch.page ?? (resetsPage ? 1 : previous.page),
        });
      },
      { replace, preventScrollReset: true },
    );
  };
  return { state, params, setParams, update };
}
