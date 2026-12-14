import { ApiClientError } from '@/lib/api-client';
import type { DestinationDataSource } from '../types/destination.types';

// No public listing endpoint exists yet. Do not call an assumed route or turn
// API failures into sample results. Vite removes this import from production.
const useDevelopmentFixture =
  import.meta.env.DEV && import.meta.env.VITE_DESTINATIONS_DEV_FIXTURE !== 'false';

const unavailable = async (): Promise<never> => {
  throw new ApiClientError('Public destination listing is pending', 503, 'DESTINATIONS_PENDING');
};

export const destinationsDataSource: DestinationDataSource = useDevelopmentFixture
  ? {
      mode: 'development',
      getFilterOptions: async (...args) =>
        (await import('../data/destinations.fixture')).fixtureDataSource.getFilterOptions(...args),
      list: async (...args) =>
        (await import('../data/destinations.fixture')).fixtureDataSource.list(...args),
    }
  : { mode: 'unavailable', getFilterOptions: unavailable, list: unavailable };
