import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PreferencesProvider } from '@/app/providers/PreferencesProvider';
import type { CampingFilterCatalogue, CampingListingItem } from '@sl-travel/shared-types';
import { CampingExplorerPage } from './CampingExplorerPage';
import * as service from './services/camping-explorer.service';
import { apiClient } from '@/lib/api-client';
import { readCampingState } from './camping-state';

const catalogue: CampingFilterCatalogue = {
  districts: [{ value: 'Badulla', label: 'Badulla' }],
  types: ['PRIVATE', 'FREE'],
  facilities: ['Water', 'Parking'],
  statuses: ['COMMUNITY_REPORTED', 'OFFICIALLY_VERIFIED'],
};
const site: CampingListingItem = {
  id: 'a',
  slug: 'ella-camp',
  name: 'Ella Camp',
  area: 'Ella',
  district: 'Badulla',
  shortDescription: 'Public camping site',
  campingCategory: 'PRIVATE',
  authorityName: null,
  permitRequired: false,
  permitSummary: null,
  facilities: ['Water'],
  verificationStatus: 'COMMUNITY_REPORTED',
  sourceName: 'Community',
  lastVerifiedAt: null,
  updatedAt: '2026-12-12T00:00:00Z',
  primaryImage: null,
  detailRoute: '/camping?site=ella-camp',
};
function setup(url = '/camping') {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  const router = createMemoryRouter([{ path: '/camping', element: <CampingExplorerPage /> }], {
    initialEntries: [url],
  });
  render(
    <PreferencesProvider>
      <QueryClientProvider client={client}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </PreferencesProvider>,
  );
  return router;
}
beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
    configurable: true,
    value: function (this: HTMLDialogElement) {
      this.open = true;
    },
  });
  Object.defineProperty(HTMLDialogElement.prototype, 'close', {
    configurable: true,
    value: function (this: HTMLDialogElement) {
      this.open = false;
    },
  });
  vi.spyOn(service, 'fetchCampingFilters').mockResolvedValue(catalogue);
  vi.spyOn(service, 'fetchCampingSites').mockImplementation(async (state) => ({
    items: state.q === 'missing' ? [] : [site],
    total: state.q === 'missing' ? 0 : 24,
    page: state.page,
    limit: 12,
    totalPages: state.q === 'missing' ? 1 : 2,
  }));
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
describe('Camping Explorer', () => {
  it('shows loading without cards until the actual request resolves', async () => {
    let finish: (value: Awaited<ReturnType<typeof service.fetchCampingSites>>) => void = () => {};
    vi.mocked(service.fetchCampingSites).mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finish = resolve;
        }),
    );
    setup();
    await waitFor(() => expect(service.fetchCampingSites).toHaveBeenCalled());
    expect(screen.getByRole('status')).toHaveTextContent('Loading camping sites');
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
    await act(async () => finish({ items: [site], total: 1, page: 1, limit: 12, totalPages: 1 }));
    await screen.findByRole('heading', { name: 'Ella Camp' });
  });
  it('handles a broken approved photo with the branded neutral fallback', async () => {
    vi.mocked(service.fetchCampingSites).mockResolvedValueOnce({
      items: [
        {
          ...site,
          primaryImage: {
            id: 'm',
            publicId: 'camp',
            url: '/missing.jpg',
            thumbnailUrl: '/missing.jpg',
            altText: 'Ella campsite',
            width: null,
            height: null,
          },
        },
      ],
      total: 1,
      page: 1,
      limit: 12,
      totalPages: 1,
    });
    setup();
    fireEvent.error(await screen.findByAltText('Ella campsite'));
    expect(
      screen.getByRole('img', { name: 'Ella Camp: Campsite photograph unavailable' }),
    ).toBeInTheDocument();
  });
  it('offers edit search and clear filters for empty results', async () => {
    const router = setup('/camping?q=missing&district=Badulla');
    await screen.findByRole('heading', { name: 'No camping sites found' });
    fireEvent.click(screen.getByRole('button', { name: 'Edit Search' }));
    expect(screen.getByRole('searchbox')).toHaveFocus();
    fireEvent.click(screen.getByRole('button', { name: 'Clear Filters' }));
    await waitFor(() => expect(router.state.location.search).toBe('?q=missing'));
  });
  it('renders live results, approved metadata and working controls only', async () => {
    setup();
    await screen.findByRole('heading', { name: 'Ella Camp' });
    expect(screen.getByRole('status')).toHaveTextContent('24 camping sites');
    expect(within(screen.getByRole('article')).getByText('Community Reported')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Save|Nearby|Map/ })).not.toBeInTheDocument();
    expect(screen.queryByText(/LKR/)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'View Details: Ella Camp' })).toHaveAttribute(
      'href',
      '/camping?site=ella-camp',
    );
  });
  it('combines search and filter state, resets pagination and keeps the view', async () => {
    const router = setup('/camping?district=Badulla&page=2&view=list');
    await screen.findByRole('heading', { name: 'Ella Camp' });
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: ' Ella ' } });
    fireEvent.submit(screen.getByRole('search'));
    await waitFor(() => expect(router.state.location.search).toContain('q=Ella'));
    expect(router.state.location.search).toContain('district=Badulla');
    expect(router.state.location.search).not.toContain('page=');
    expect(router.state.location.search).toContain('view=list');
    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    await waitFor(() => expect(router.state.location.search).not.toContain('q='));
  });
  it('restores Back/Forward and does not refetch when switching views', async () => {
    const router = setup('/camping?q=Ella');
    await screen.findByRole('heading', { name: 'Ella Camp' });
    const calls = vi.mocked(service.fetchCampingSites).mock.calls.length;
    fireEvent.click(screen.getByRole('button', { name: 'List' }));
    await waitFor(() => expect(router.state.location.search).toContain('view=list'));
    expect(service.fetchCampingSites).toHaveBeenCalledTimes(calls);
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'missing' } });
    fireEvent.submit(screen.getByRole('search'));
    await screen.findByRole('heading', { name: 'No camping sites found' });
    await act(() => router.navigate(-1));
    await screen.findByRole('heading', { name: 'Ella Camp' });
    expect(screen.getByRole('searchbox')).toHaveValue('Ella');
    await act(() => router.navigate(1));
    await screen.findByRole('heading', { name: 'No camping sites found' });
  });
  it('stages mobile draft filters, cancels, applies and restores focus', async () => {
    const router = setup();
    await screen.findByRole('heading', { name: 'Ella Camp' });
    const opener = screen.getByRole('button', { name: 'Filters' });
    opener.focus();
    fireEvent.click(opener);
    let dialog = screen.getByRole('dialog');
    fireEvent.click(within(dialog).getByRole('checkbox', { name: 'Water' }));
    expect(router.state.location.search).toBe('');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Close filters' }));
    expect(opener).toHaveFocus();
    fireEvent.click(opener);
    dialog = screen.getByRole('dialog');
    expect(within(dialog).getByRole('checkbox', { name: 'Water' })).not.toBeChecked();
    fireEvent.click(within(dialog).getByRole('checkbox', { name: 'Water' }));
    fireEvent.click(within(dialog).getByRole('button', { name: 'Apply filters' }));
    await waitFor(() => expect(router.state.location.search).toContain('facility=Water'));
    expect(screen.getByRole('button', { name: 'Filters (1)' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Remove: Water' }));
    await waitFor(() => expect(router.state.location.search).not.toContain('facility='));
  });
  it('preserves filters and sort on pagination and disables the last action', async () => {
    const router = setup('/camping?type=PRIVATE&sort=updated');
    await screen.findByRole('heading', { name: 'Ella Camp' });
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    await waitFor(() => expect(router.state.location.search).toContain('page=2'));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled());
    expect(router.state.location.search).toContain('sort=updated');
    expect(router.state.location.search).toContain('type=PRIVATE');
  });
  it('keeps errors distinct from empty data and retries without changing the URL', async () => {
    vi.mocked(service.fetchCampingSites).mockRejectedValueOnce(new Error('Offline'));
    const router = setup('/camping?q=Ella');
    await screen.findByRole('alert');
    expect(screen.queryByText('No camping sites found')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    await screen.findByRole('heading', { name: 'Ella Camp' });
    expect(router.state.location.search).toBe('?q=Ella');
  });
  it('restores discovery after the existing pending detail route', async () => {
    const router = setup('/camping?q=Ella&view=list');
    fireEvent.click(await screen.findByRole('link', { name: 'View Details: Ella Camp' }));
    await screen.findByText('Camping Site Details is being prepared by the team.');
    fireEvent.click(screen.getByRole('link', { name: 'Back to results' }));
    await waitFor(() => expect(router.state.location.search).toBe('?q=Ella&view=list'));
  });
  it('uses shared Sinhala and dark preferences, and labels unavailable maps', async () => {
    localStorage.setItem('sl_travel_language', 'si');
    localStorage.setItem('sl_travel_theme', 'dark');
    setup('/camping?view=map');
    await screen.findByRole('heading', { name: 'Ella Camp' });
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('කඳවුරු ගවේෂණය');
    expect(document.documentElement).toHaveClass('dark');
    expect(screen.getByText(/සිතියම සහ ආසන්න/)).toBeInTheDocument();
  });
  it('serializes repeated API filters with the shared Axios client and cancellation', async () => {
    vi.mocked(service.fetchCampingSites).mockRestore();
    const get = vi.spyOn(apiClient, 'get').mockResolvedValue({
      data: { success: true, data: { items: [], total: 0, page: 1, limit: 12, totalPages: 1 } },
    });
    const controller = new AbortController();
    await service.fetchCampingSites(
      readCampingState(
        new URLSearchParams('type=FREE&type=PRIVATE&facility=Water&district=Badulla'),
      ),
      'si',
      controller.signal,
    );
    const [url, config] = get.mock.calls[0]!;
    expect(url).toBe('/camping-sites');
    expect((config?.params as URLSearchParams).getAll('type')).toEqual(['FREE', 'PRIVATE']);
    expect(config?.signal).toBe(controller.signal);
  });
});
