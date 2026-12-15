import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PreferencesProvider } from '@/app/providers/PreferencesProvider';
import { MainLayout } from '@/app/layouts/MainLayout';
import { AuthProvider } from '@/features/auth/providers/AuthProvider';
import { DestinationsPage } from './DestinationsPage';
import { LegacyExploreRedirect } from './LegacyExploreRedirect';
import { destinationsDataSource } from './services/destinations.service';
import { fixtureDataSource } from './data/destinations.fixture';
import { readDestinationState } from './hooks/destination-search-state';
import { DestinationCard } from './components/DestinationCard';

function renderPage(url = '/destinations', withLayout = false) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  const routes = [
    { path: '/destinations', element: <DestinationsPage /> },
    { path: '/explore', element: <LegacyExploreRedirect /> },
    { path: '/destinations/:slug', element: <h1>Destination Details</h1> },
  ];
  const router = createMemoryRouter(
    withLayout ? [{ element: <MainLayout />, children: routes }] : routes,
    { initialEntries: [url] },
  );
  render(
    <PreferencesProvider>
      <QueryClientProvider client={client}>
        <AuthProvider skipInitialRestore>
          <RouterProvider router={router} />
        </AuthProvider>
      </QueryClientProvider>
    </PreferencesProvider>,
  );
  return router;
}

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })),
  );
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
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('Explore Destinations discovery', () => {
  it('renders a labelled preview, pagination, supported controls and no fabricated services', async () => {
    renderPage();
    expect(
      await screen.findByRole('heading', { name: 'Sigiriya Rock Fortress' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Development preview · sample data')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('8 destinations');
    expect(screen.getAllByRole('article')).toHaveLength(6);
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next' })).toBeEnabled();
    expect(screen.queryByRole('button', { name: /^Map$|Save|Nearby/ })).not.toBeInTheDocument();
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
      'Default order',
      'Name A–Z',
      'Name Z–A',
    ]);
  });

  it('combines search with filters, clears search and keeps keyboard focus after Enter', async () => {
    const router = renderPage(
      '/destinations?province=Uva+Province&category=attractions&page=9&view=list',
    );
    const input = screen.getByRole('searchbox');
    await screen.findByRole('heading', { name: 'Nine Arch Bridge (Demodara)' });
    input.focus();
    fireEvent.change(input, { target: { value: 'Ella' } });
    fireEvent.submit(screen.getByRole('search'));
    await waitFor(() => expect(router.state.location.search).toContain('q=Ella'));
    expect(input).toHaveFocus();
    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(1));
    expect(router.state.location.search).toContain('view=list');
    expect(router.state.location.search).not.toContain('page=');
    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    await waitFor(() => expect(router.state.location.search).not.toContain('q='));
    expect(router.state.location.search).toContain('category=attractions');
  });

  it('narrows district options, removes invalid selections and resets the page', async () => {
    const router = renderPage('/destinations?district=Badulla&view=list');
    await screen.findByRole('heading', { name: 'Ella' });
    fireEvent.click(screen.getByRole('checkbox', { name: 'Central Province' }));
    await screen.findByRole('heading', { name: 'Sigiriya Rock Fortress' });
    expect(router.state.location.search).not.toContain('district=');
    expect(router.state.location.search).toContain('province=Central+Province');
    expect(router.state.location.search).toContain('view=list');
    expect(screen.queryByRole('checkbox', { name: 'Badulla' })).not.toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'Matale' })).toBeInTheDocument();
  });

  it('restores URL, search input and view through Back and Forward without refetching for view changes', async () => {
    const spy = vi.spyOn(destinationsDataSource, 'list');
    const router = renderPage('/destinations?q=Ella');
    await screen.findByRole('heading', { name: 'Ella' });
    const calls = spy.mock.calls.length;
    fireEvent.click(screen.getByRole('button', { name: 'List' }));
    await waitFor(() => expect(router.state.location.search).toContain('view=list'));
    expect(spy).toHaveBeenCalledTimes(calls);
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'Sigiriya' } });
    fireEvent.submit(screen.getByRole('search'));
    await screen.findByRole('heading', { name: 'Sigiriya Rock Fortress' });
    await act(() => router.navigate(-1));
    await screen.findByRole('heading', { name: 'Ella' });
    expect(screen.getByRole('searchbox')).toHaveValue('Ella');
    expect(screen.getByRole('button', { name: 'List' })).toHaveAttribute('aria-pressed', 'true');
    await act(() => router.navigate(1));
    await screen.findByRole('heading', { name: 'Sigiriya Rock Fortress' });
    expect(screen.getByRole('searchbox')).toHaveValue('Sigiriya');
  });

  it('restores shared links and pagination, preserves sort and disables the last page action', async () => {
    const router = renderPage('/destinations?page=2&sort=name-asc&view=list');
    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(2));
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
    expect(screen.getByLabelText('Sort by')).toHaveValue('name-asc');
    fireEvent.click(screen.getByRole('button', { name: 'Previous' }));
    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(6));
    expect(router.state.location.search).toContain('sort=name-asc');
    expect(router.state.location.search).toContain('view=list');
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(2));
    expect(router.state.location.search).toContain('page=2');
  });

  it('stages mobile filters, discards on close, applies atomically, and restores opener focus', async () => {
    const router = renderPage();
    await screen.findByRole('heading', { name: 'Ella' });
    const opener = screen.getByRole('button', { name: 'Filters' });
    opener.focus();
    fireEvent.click(opener);
    let drawer = screen.getByRole('dialog');
    expect(within(drawer).getByRole('button', { name: 'Close filters' })).toHaveFocus();
    fireEvent.click(within(drawer).getByRole('checkbox', { name: 'Uva Province' }));
    expect(router.state.location.search).toBe('');
    fireEvent.click(within(drawer).getByRole('button', { name: 'Close filters' }));
    expect(opener).toHaveFocus();
    fireEvent.click(opener);
    drawer = screen.getByRole('dialog');
    expect(within(drawer).getByRole('checkbox', { name: 'Uva Province' })).not.toBeChecked();
    fireEvent.click(within(drawer).getByRole('checkbox', { name: 'Uva Province' }));
    fireEvent.click(within(drawer).getByRole('button', { name: 'Apply filters' }));
    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(2));
    expect(router.state.location.search).toContain('province=Uva+Province');
    expect(screen.getByRole('button', { name: 'Filters (1)' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Remove: Uva Province' }));
    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(6));
  });

  it('shows empty results with Edit Search and Clear Filters', async () => {
    renderPage('/destinations?q=not-a-place&category=destinations');
    await screen.findByRole('heading', { name: 'No destinations found' });
    fireEvent.click(screen.getByRole('button', { name: 'Edit Search' }));
    expect(screen.getByRole('searchbox')).toHaveFocus();
    fireEvent.click(screen.getByRole('button', { name: 'Clear Filters' }));
    expect(screen.getByRole('searchbox')).toHaveValue('not-a-place');
    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    await screen.findByRole('heading', { name: 'Ella' });
  });

  it('shows skeletons and a retryable error without substituting sample results for an error', async () => {
    let fail: (error: Error) => void = () => {};
    vi.spyOn(destinationsDataSource, 'list').mockImplementationOnce(
      () =>
        new Promise((_resolve, reject) => {
          fail = reject;
        }),
    );
    renderPage('/destinations?q=Ella');
    await waitFor(() => expect(destinationsDataSource.list).toHaveBeenCalled());
    expect(screen.getByRole('status')).toHaveTextContent('Loading destinations');
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
    await act(async () => fail(new Error('Server error')));
    await screen.findByRole('alert');
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    await screen.findByRole('heading', { name: 'Ella' });
    expect(screen.getByRole('searchbox')).toHaveValue('Ella');
  });

  it('opens canonical details and retains the discovery state in history', async () => {
    const router = renderPage('/destinations?q=Ella&view=list');
    const details = await screen.findByRole('link', { name: 'View Details: Ella' });
    expect(details).toHaveAttribute('href', '/destinations/ella');
    fireEvent.click(details);
    await screen.findByRole('heading', { name: 'Destination Details' });
    expect(router.state.location.pathname).toBe('/destinations/ella');
    await act(() => router.navigate(-1));
    await waitFor(() => expect(router.state.location.search).toBe('?q=Ella&view=list'));
  });

  it('redirects legacy Home category links and marks Explore active in the shared navigation', async () => {
    const router = renderPage('/explore?category=attraction&q=Sigiriya', true);
    await screen.findByRole('heading', { name: 'Sigiriya Rock Fortress' });
    expect(router.state.location.pathname).toBe('/destinations');
    expect(
      screen
        .getAllByRole('link', { name: 'Explore' })
        .some((link) => link.getAttribute('aria-current') === 'page'),
    ).toBe(true);
    expect(screen.getByRole('checkbox', { name: 'Tourist Attractions' })).toBeChecked();
  });

  it('keeps map and nearby requests non-blocking without requesting location', async () => {
    const getCurrentPosition = vi.fn();
    vi.stubGlobal('navigator', { ...navigator, geolocation: { getCurrentPosition } });
    renderPage('/destinations?view=map&nearby=1');
    await screen.findByRole('heading', { name: 'Ella' });
    expect(screen.getByText(/Map and nearby search are not available yet/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'List' }));
    expect(screen.getByRole('button', { name: 'List' })).toHaveAttribute('aria-pressed', 'true');
    expect(getCurrentPosition).not.toHaveBeenCalled();
  });

  it('uses shared Sinhala and dark preferences for labels, results and filters', async () => {
    localStorage.setItem('sl_travel_language', 'si');
    localStorage.setItem('sl_travel_theme', 'dark');
    renderPage('/destinations?q=ඇල්ල');
    await screen.findByRole('heading', { name: 'ඇල්ල' });
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('ගමනාන්ත ගවේෂණය කරන්න');
    expect(screen.getByRole('checkbox', { name: 'ඌව පළාත' })).toBeInTheDocument();
    expect(document.documentElement).toHaveClass('dark');
    expect(document.documentElement.lang).toBe('si');
  });

  it('shows a neutral fallback when an approved destination image fails', async () => {
    const data = await fixtureDataSource.list(
      readDestinationState(new URLSearchParams('q=Ella')),
      'en',
    );
    const destination = data.items[0]!;
    render(
      <PreferencesProvider>
        <RouterProvider
          router={createMemoryRouter([
            {
              path: '/',
              element: (
                <DestinationCard
                  destination={{
                    ...destination,
                    primaryImage: {
                      id: 'image',
                      publicId: 'image',
                      url: '/missing.jpg',
                      thumbnailUrl: '/missing.jpg',
                      altText: 'Ella valley',
                      width: null,
                      height: null,
                    },
                  }}
                  view="grid"
                  returnTo="/destinations"
                />
              ),
            },
          ])}
        />
      </PreferencesProvider>,
    );
    fireEvent.error(screen.getByAltText('Ella valley'));
    expect(
      screen.getByRole('img', { name: 'Ella: Destination photograph unavailable' }),
    ).toBeInTheDocument();
  });
});
