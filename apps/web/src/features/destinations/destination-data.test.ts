import { afterEach, describe, expect, it, vi } from 'vitest';
import { fixtureDataSource } from './data/destinations.fixture';
import {
  readDestinationState,
  validateDestinationFilters,
  writeDestinationState,
} from './hooks/destination-search-state';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('discovery data and URL boundaries', () => {
  it('normalizes malformed URL state and roundtrips multiselect values without losing unrelated parameters', () => {
    const params = new URLSearchParams(
      'q=+Ella+&page=Infinity&sort=rating&view=map&category=attraction&province=Uva+Province&province=Uva+Province&status=ADMIN_APPROVED&ref=home',
    );
    const state = readDestinationState(params);
    expect(state).toMatchObject({
      q: 'Ella',
      page: 1,
      view: 'grid',
      sort: 'default',
      categories: ['attractions'],
      statuses: [],
      provinces: ['Uva Province'],
    });
    const written = writeDestinationState(params, {
      ...state,
      provinces: ['Uva Province', 'Central Province'],
      view: 'list',
      page: 2,
    });
    expect(written.get('ref')).toBe('home');
    expect(readDestinationState(written)).toMatchObject({
      provinces: ['Central Province', 'Uva Province'],
      view: 'list',
      page: 2,
    });
  });

  it('rejects stale districts and unknown taxonomy from shared links', async () => {
    const options = await fixtureDataSource.getFilterOptions('en');
    const valid = validateDestinationFilters(
      {
        provinces: ['Central Province'],
        districts: ['Badulla', 'Matale'],
        categories: ['wildlife', 'attractions'],
        statuses: ['COMMUNITY_REPORTED'],
      },
      options,
    );
    expect(valid).toMatchObject({
      districts: ['Matale'],
      categories: ['attractions'],
      statuses: ['COMMUNITY_REPORTED'],
    });
  });

  it('combines bilingual indexed fields and filters, and retains actual community status', async () => {
    const state = readDestinationState(
      new URLSearchParams(
        'q=බදුල්ල&province=Uva+Province&category=attractions&status=COMMUNITY_REPORTED',
      ),
    );
    const result = await fixtureDataSource.list(state, 'en');
    expect(result.items.map((item) => item.slug)).toEqual(['nine-arch-bridge']);
    expect(result.items[0]?.verificationStatus).toBe('COMMUNITY_REPORTED');
    expect(result.items[0]?.lastVerifiedAt).toBeNull();
    expect(result.items[0]).not.toHaveProperty('latitude');
    expect(result.items[0]).not.toHaveProperty('rating');
  });

  it('uses stable ascending and descending display-name orders and bounds pages', async () => {
    const a = await fixtureDataSource.list(
      readDestinationState(new URLSearchParams('sort=name-asc')),
      'en',
    );
    const b = await fixtureDataSource.list(
      readDestinationState(new URLSearchParams('sort=name-desc')),
      'en',
    );
    expect(a.items[0]?.name).toBe("Adam's Peak (Sri Pada)");
    expect(b.items[0]?.name).toBe('Sigiriya Rock Fortress');
    const last = await fixtureDataSource.list(
      readDestinationState(new URLSearchParams('page=999')),
      'en',
    );
    expect(last.pagination).toEqual({ page: 2, totalPages: 2, totalItems: 8, limit: 6 });
    expect(last.items).toHaveLength(2);
  });

  it('honors aborted requests', async () => {
    const controller = new AbortController();
    controller.abort();
    await expect(
      fixtureDataSource.list(readDestinationState(new URLSearchParams()), 'en', controller.signal),
    ).rejects.toThrow();
  });

  it('never enables fixtures in production even if the preview flag is true', async () => {
    vi.stubEnv('DEV', false);
    vi.stubEnv('VITE_DESTINATIONS_DEV_FIXTURE', 'true');
    const { destinationsDataSource } = await import('./services/destinations.service');
    expect(destinationsDataSource.mode).toBe('unavailable');
    await expect(
      destinationsDataSource.list(readDestinationState(new URLSearchParams()), 'en'),
    ).rejects.toMatchObject({ code: 'DESTINATIONS_PENDING' });
  });

  it('can disable the development fixture without attempting a guessed listing API', async () => {
    vi.stubEnv('DEV', true);
    vi.stubEnv('VITE_DESTINATIONS_DEV_FIXTURE', 'false');
    const { destinationsDataSource } = await import('./services/destinations.service');
    expect(destinationsDataSource.mode).toBe('unavailable');
  });
});
