import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import type { DestinationDetailsDto } from '@sl-travel/shared-types';
import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest';
import { PreferencesProvider } from '@/app/providers/PreferencesProvider';
import { ApiClientError, apiClient } from '@/lib/api-client';
import {
  DestinationDiscoveryRoute,
  LegacyExploreRedirect,
} from '@/features/destinations/LegacyExploreRedirect';
import { DestinationDetailsPage } from './DestinationDetailsPage';
import * as service from './services/destination-details.service';
import { DestinationGallery } from './components/DestinationGallery';

const photo = {
  id: 'a',
  publicId: 'ella',
  url: '/ella.jpg',
  altText: 'Ella hills',
  thumbnailUrl: '/ella.jpg',
  width: 1200,
  height: 800,
  caption: 'Recorded photo caption',
};
const destination: DestinationDetailsDto = {
  id: 'd',
  slug: 'ella',
  name: 'Ella',
  district: 'Badulla',
  province: 'Uva Province',
  shortDescription: 'Approved public summary.',
  kind: 'DESTINATION',
  categorySlug: 'destinations',
  categoryName: 'Destinations',
  verificationStatus: 'COMMUNITY_REPORTED',
  sourceName: 'Community reference',
  sourceUrl: 'https://example.com/source',
  lastVerifiedAt: null,
  updatedAt: '2026-12-12T00:00:00Z',
  visitingGuidance: 'Recorded visitor guidance.',
  primaryImage: photo,
  gallery: [
    photo,
    { ...photo, id: 'b', url: '/other.jpg', altText: 'Another Ella view', caption: null },
  ],
  detailRoute: '/destinations/ella',
};
function setup(url = '/destinations/ella', state?: unknown) {
  const client = new QueryClient({ defaultOptions: { queries: { retryDelay: 0, gcTime: 0 } } });
  const router = createMemoryRouter(
    [
      { path: '/destinations/:slug', element: <DestinationDetailsPage /> },
      { path: '/explore', element: <LegacyExploreRedirect /> },
      { path: '/destinations', element: <DestinationDiscoveryRoute /> },
    ],
    {
      initialEntries: [
        {
          pathname: url.split('?')[0],
          search: url.includes('?') ? '?' + url.split('?')[1] : '',
          state,
        },
      ],
    },
  );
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
  vi.spyOn(service, 'fetchDestinationDetails').mockResolvedValue(destination);
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText: vi.fn().mockResolvedValue(undefined) },
  });
  Object.defineProperty(navigator, 'share', { configurable: true, value: undefined });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
describe('Destination Details', () => {
  it('recovers a broken image when approved media changes URL without changing its ID', () => {
    const renderGallery = (url: string) => (
      <PreferencesProvider>
        <DestinationGallery name="Ella" images={[{ ...photo, url }]} />
      </PreferencesProvider>
    );
    const view = render(renderGallery('/old.jpg'));
    fireEvent.error(screen.getByAltText('Ella hills'));
    expect(
      screen.getByRole('img', { name: 'Ella: Destination photograph unavailable' }),
    ).toBeInTheDocument();
    view.rerender(renderGallery('/replacement.jpg'));
    expect(screen.getByAltText('Ella hills')).toHaveAttribute('src', '/replacement.jpg');
  });
  it('renders approved content and keeps unsupported facts and actions absent', async () => {
    setup();
    await screen.findByRole('heading', { level: 1, name: 'Ella' });
    expect(screen.getByRole('heading', { name: 'Overview' })).toBeInTheDocument();
    expect(screen.getByText('Approved public summary.')).toBeInTheDocument();
    expect(screen.getByText('Fee not verified')).toBeInTheDocument();
    expect(screen.getByText(/Permit requirements unknown/)).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Save|Directions|View Map|Write review/ }),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Facilities' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Reviews' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Community reports' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Community reference' })).toHaveAttribute(
      'href',
      'https://example.com/source',
    );
  });
  it('uses inline keyboard-accessible gallery controls and a broken-media fallback', async () => {
    setup();
    await screen.findByAltText('Ella hills');
    fireEvent.click(screen.getByRole('button', { name: 'Next photograph' }));
    expect(screen.getByAltText('Another Ella view')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Photograph 2' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    fireEvent.keyDown(screen.getByRole('button', { name: 'Photograph 2' }), { key: 'ArrowLeft' });
    expect(screen.getByAltText('Ella hills')).toBeInTheDocument();
    fireEvent.error(screen.getByAltText('Ella hills'));
    expect(
      screen.getByRole('img', { name: 'Ella: Destination photograph unavailable' }),
    ).toBeInTheDocument();
  });
  it('supports partial records without image controls or empty category metadata', async () => {
    vi.mocked(service.fetchDestinationDetails).mockResolvedValue({
      ...destination,
      primaryImage: null,
      gallery: [],
      categoryName: null,
      province: null,
      visitingGuidance: null,
      sourceName: null,
      sourceUrl: null,
    });
    setup();
    await screen.findByRole('heading', { level: 1, name: 'Ella' });
    expect(screen.getByRole('img', { name: /photograph unavailable/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Next photograph' })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Visitor guidance' })).not.toBeInTheDocument();
  });
  it.each([403, 404])('uses the same generic unavailable state for HTTP %i', async (status) => {
    vi.mocked(service.fetchDestinationDetails).mockRejectedValue(
      new ApiClientError('Private detail must not render', status, 'NOT_FOUND'),
    );
    setup();
    await screen.findByRole('heading', { name: 'Destination unavailable' });
    expect(screen.queryByText('Private detail must not render')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Retry' })).not.toBeInTheDocument();
    expect(service.fetchDestinationDetails).toHaveBeenCalledTimes(1);
  });
  it('shows layout skeletons while loading and then the core profile', async () => {
    let finish: (value: DestinationDetailsDto) => void = () => {};
    vi.mocked(service.fetchDestinationDetails).mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finish = resolve;
        }),
    );
    setup();
    expect(screen.getByRole('status', { name: 'Loading destination…' })).toBeInTheDocument();
    await act(async () => finish(destination));
    await screen.findByRole('heading', { level: 1, name: 'Ella' });
  });
  it('shows a retryable network error without fixture substitution', async () => {
    const spy = vi
      .mocked(service.fetchDestinationDetails)
      .mockRejectedValue(new ApiClientError('Stack private', 500, 'HTTP_ERROR'));
    setup();
    await screen.findByRole('heading', { name: 'Unable to load this destination' });
    expect(screen.queryByText('Stack private')).not.toBeInTheDocument();
    expect(screen.queryByText('Approved public summary.')).not.toBeInTheDocument();
    spy.mockResolvedValue(destination);
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    await screen.findByRole('heading', { level: 1, name: 'Ella' });
  });
  it('copies a canonical URL without discovery queries, coordinates or private context', async () => {
    setup('/destinations/ella?lat=6.123456&lng=81.12345&view=map');
    await screen.findByRole('heading', { level: 1, name: 'Ella' });
    fireEvent.click(screen.getByRole('button', { name: 'Copy link' }));
    await screen.findByText('Link copied');
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
      window.location.origin + '/destinations/ella',
    );
  });
  it('uses native share and handles cancellation without copying', async () => {
    const share = vi.fn().mockRejectedValue(new DOMException('Cancelled', 'AbortError'));
    Object.defineProperty(navigator, 'share', { configurable: true, value: share });
    setup();
    await screen.findByRole('heading', { level: 1, name: 'Ella' });
    fireEvent.click(screen.getByRole('button', { name: 'Share' }));
    await waitFor(() => expect(share).toHaveBeenCalled());
    await waitFor(() => expect(screen.getByRole('button', { name: 'Share' })).toBeEnabled());
    expect(navigator.clipboard.writeText).not.toHaveBeenCalled();
  });
  it('offers a manual link when clipboard permission is denied', async () => {
    vi.mocked(navigator.clipboard.writeText).mockRejectedValue(new Error('Denied'));
    setup();
    await screen.findByRole('heading', { level: 1, name: 'Ella' });
    fireEvent.click(screen.getByRole('button', { name: 'Share' }));
    expect(await screen.findByRole('textbox', { name: 'Destination link' })).toHaveValue(
      window.location.origin + '/destinations/ella',
    );
  });
  it.each(['/explore?place=ella&q=Ella&view=list', '/destinations?place=ella&q=Ella&view=list'])(
    'resolves legacy links and preserves discovery context: %s',
    async (url) => {
      const router = setup(url);
      await screen.findByRole('heading', { level: 1, name: 'Ella' });
      expect(router.state.location.pathname).toBe('/destinations/ella');
      expect(screen.getByRole('link', { name: 'Destinations' })).toHaveAttribute(
        'href',
        '/destinations?q=Ella&view=list',
      );
    },
  );
  it('ignores external return paths and uses shared Sinhala/dark preferences', async () => {
    localStorage.setItem('sl_travel_language', 'si');
    localStorage.setItem('sl_travel_theme', 'dark');
    setup('/destinations/ella', { returnTo: '//evil.test' });
    await screen.findByRole('heading', { level: 1, name: 'Ella' });
    expect(document.documentElement).toHaveClass('dark');
    expect(screen.getByRole('link', { name: 'ගමනාන්ත' })).toHaveAttribute('href', '/destinations');
    expect(screen.getByRole('heading', { name: 'සමාලෝචන' })).toBeInTheDocument();
  });
  it('uses the shared typed API client with slug encoding, language and cancellation', async () => {
    vi.mocked(service.fetchDestinationDetails).mockRestore();
    const get = vi
      .spyOn(apiClient, 'get')
      .mockResolvedValue({ data: { success: true, data: destination } });
    const controller = new AbortController();
    await service.fetchDestinationDetails('ella', 'si', controller.signal);
    expect(get).toHaveBeenCalledWith('/destinations/ella', {
      params: { lang: 'si' },
      signal: controller.signal,
    });
  });
});
