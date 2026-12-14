import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import type { HomePagePayloadDto } from '@sl-travel/shared-types';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PreferencesProvider } from '@/app/providers/PreferencesProvider';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { AuthProvider } from '@/features/auth/providers/AuthProvider';
import { FeaturePlaceholderPage } from '@/features/home/FeaturePlaceholderPage';
import { HomePage } from '@/features/home/HomePage';
import * as homeService from '@/features/home/services/home.service';

const MOCK_HOME_EN: HomePagePayloadDto = {
  language: 'en',
  categories: [
    {
      id: 'cat-1',
      slug: 'destinations',
      name: 'Destinations',
      description: 'Regions and coastal bases across Sri Lanka.',
      iconKey: 'compass',
      targetRoute: '/explore',
      itemCount: 9,
    },
  ],
  popularDestinations: [
    {
      id: 'dest-1',
      slug: 'sigiriya',
      name: 'Sigiriya Rock Fortress',
      district: 'Matale',
      province: 'Central Province',
      shortDescription: '5th-century CE UNESCO World Heritage rock citadel.',
      kind: 'ATTRACTION',
      categorySlug: 'attractions',
      categoryName: 'Tourist Attractions',
      verificationStatus: 'OFFICIALLY_VERIFIED',
      sourceName: 'Central Cultural Fund / UNESCO',
      lastVerifiedAt: '2026-12-12T00:00:00.000Z',
      visitingGuidance: 'Early morning climbs recommended.',
      primaryImage: null,
      detailRoute: '/explore?place=sigiriya',
    },
  ],
  featuredCampingSites: [
    {
      id: 'camp-1',
      slug: 'horton-plains-park-campsites',
      name: 'Horton Plains Designated Campsites',
      area: 'Horton Plains National Park',
      district: 'Nuwara Eliya',
      shortDescription: 'Official DWC-designated highland campsites.',
      campingCategory: 'GOVERNMENT_NATIONAL_PARK',
      authorityName: 'Department of Wildlife Conservation (DWC)',
      permitRequired: true,
      permitSummary: 'Advance DWC reservation required.',
      priceAmount: null,
      priceCurrency: null,
      priceDisplay: 'Price not verified — check official DWC domestic/foreign tariff.',
      facilities: ['Official DWC zone', 'DWC tracker assigned'],
      verificationStatus: 'OFFICIALLY_VERIFIED',
      sourceName: 'Department of Wildlife Conservation (DWC)',
      lastVerifiedAt: '2026-12-12T00:00:00.000Z',
      primaryImage: null,
      detailRoute: '/camping?site=horton-plains-park-campsites',
    },
  ],
  mapPreview: {
    markers: [
      {
        id: 'm-ella',
        slug: 'ella',
        type: 'destination',
        name: 'Ella',
        district: 'Badulla',
        shortDescription: 'Highland valley town known for Ella Gap viewpoints.',
        visitingGuidance: 'Check train schedules.',
        latitude: 6.87,
        longitude: 81.05,
        coordinatePrecision: 'APPROXIMATE',
        verificationStatus: 'COMMUNITY_REPORTED',
        primaryImage: null,
        detailRoute: '/explore?place=ella',
      },
      {
        id: 'm-sigiriya',
        slug: 'sigiriya',
        type: 'attraction',
        name: 'Sigiriya Rock Fortress',
        district: 'Matale',
        shortDescription: '5th-century CE rock citadel.',
        visitingGuidance: null,
        latitude: 7.957,
        longitude: 80.7603,
        coordinatePrecision: 'EXACT_PUBLIC',
        verificationStatus: 'OFFICIALLY_VERIFIED',
        primaryImage: {
          id: 'img-1',
          publicId: 'sl-travel/destinations/sigiriya/cover',
          url: 'https://res.cloudinary.com/demo/image/upload/c_fill,w_960,h_720,q_auto,f_auto/sigiriya.jpg',
          thumbnailUrl:
            'https://res.cloudinary.com/demo/image/upload/c_fill,w_480,h_360,q_auto,f_auto/sigiriya.jpg',
          altText: 'Sigiriya rock fortress at dawn',
          width: 960,
          height: 720,
        },
        detailRoute: '/explore?place=sigiriya',
      },
    ],
    totalReturned: 2,
    mapboxConfigured: false,
  },
  responsibleTourismTips: [
    {
      id: 'tip-1',
      slug: 'wildlife-protection',
      title: 'Wildlife Protection',
      summary: 'Maintain safe viewing distances and never feed wildlife.',
      category: 'wildlife',
      iconKey: 'paw',
      targetRoute: '/responsible-tourism#wildlife',
      sourceName: 'Department of Wildlife Conservation (DWC)',
    },
  ],
  travelIntelligence: {
    status: 'unavailable',
    lastUpdatedAt: null,
    notice: 'External live feeds are not configured yet. No fabricated figures are displayed.',
    items: [
      {
        id: 'unavailable-weather',
        type: 'WEATHER',
        title: 'Weather & Safety',
        summary: 'Live weather provider is not configured yet.',
        status: 'unavailable',
        statusLabel: 'Unavailable',
        sourceName: null,
        verificationStatus: 'UNVERIFIED',
        observedAt: null,
        validUntil: null,
        targetRoute: '/explore',
      },
    ],
  },
  plannerConfig: {
    defaultDurationDays: 3,
    minDurationDays: 1,
    maxDurationDays: 30,
    currency: 'LKR',
  },
  generatedAt: '2026-12-12T10:00:00.000Z',
};

function renderHome(initialEntries: string[] = ['/']) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  return render(
    <PreferencesProvider>
      <QueryClientProvider client={client}>
        <AuthProvider skipInitialRestore>
          <MemoryRouter initialEntries={initialEntries}>
            <Navbar />
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route
                path="/destinations"
                element={
                  <FeaturePlaceholderPage
                    title="Explore Destinations"
                    description="Explorer placeholder"
                  />
                }
              />
              <Route
                path="/planner"
                element={
                  <FeaturePlaceholderPage
                    title="AI Smart Trip Planner"
                    description="Planner placeholder"
                  />
                }
              />
              <Route
                path="/camping"
                element={
                  <FeaturePlaceholderPage
                    title="Camping Explorer"
                    description="Camping placeholder"
                  />
                }
              />
            </Routes>
            <Footer />
          </MemoryRouter>
        </AuthProvider>
      </QueryClientProvider>
    </PreferencesProvider>,
  );
}

describe('HomePage (API-backed)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('renders API-backed Home Page sections, neutral photo fallback, and unavailable intelligence state', async () => {
    vi.spyOn(homeService, 'fetchHomePagePayload').mockResolvedValue(MOCK_HOME_EN);

    renderHome();

    expect(
      screen.getByRole('heading', { level: 1, name: /Explore Sri Lanka\. Travel Smarter\./i }),
    ).toBeInTheDocument();

    expect(
      await screen.findByRole('heading', { level: 3, name: 'Sigiriya Rock Fortress' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: 'Horton Plains Designated Campsites' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Price not verified/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Authentic photograph pending upload/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/External live feeds are not configured yet/i)).toBeInTheDocument();
  });

  it('renders the associated primary Cloudinary image returned for a destination', async () => {
    const image = MOCK_HOME_EN.mapPreview.markers[1]!.primaryImage!;
    vi.spyOn(homeService, 'fetchHomePagePayload').mockResolvedValue({
      ...MOCK_HOME_EN,
      popularDestinations: [{ ...MOCK_HOME_EN.popularDestinations[0]!, primaryImage: image }],
    });
    renderHome();
    const photo = await screen.findByRole('img', { name: image.altText });
    expect(photo).toHaveAttribute('src', image.url);
  });

  it('queries backend search suggestions and navigates with query parameters', async () => {
    vi.spyOn(homeService, 'fetchHomePagePayload').mockResolvedValue(MOCK_HOME_EN);
    const suggestSpy = vi.spyOn(homeService, 'fetchSearchSuggestions').mockResolvedValue([
      {
        id: 'd-ella',
        slug: 'ella',
        type: 'destination',
        name: 'Ella',
        district: 'Badulla',
        verificationStatus: 'COMMUNITY_REPORTED',
        detailRoute: '/explore?place=ella',
      },
    ]);

    renderHome();

    const input = screen.getByPlaceholderText(/Try Ella, Sigiriya/i);
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: 'Ella' } });

    await waitFor(() => {
      expect(suggestSpy).toHaveBeenCalledWith(
        expect.objectContaining({ q: 'Ella', type: 'all', lang: 'en' }),
      );
    });

    expect(await screen.findByRole('listbox', { name: /Search suggestions/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^Search$/i }));
    expect(
      await screen.findByRole('heading', { name: /Explore Destinations/i }),
    ).toBeInTheDocument();
  });

  it('selects map markers, filters map via backend endpoint, and closes preview', async () => {
    vi.spyOn(homeService, 'fetchHomePagePayload').mockResolvedValue(MOCK_HOME_EN);
    const mapSpy = vi.spyOn(homeService, 'fetchMapPreview').mockResolvedValue({
      markers: [
        {
          id: 'm-camp',
          slug: 'horton-plains-park-campsites',
          type: 'camping_site',
          name: 'Horton Plains Designated Campsites',
          district: 'Nuwara Eliya',
          shortDescription: 'Official DWC-designated highland campsites.',
          visitingGuidance: 'DWC permit required.',
          latitude: 6.81,
          longitude: 80.8,
          coordinatePrecision: 'APPROXIMATE',
          verificationStatus: 'OFFICIALLY_VERIFIED',
          primaryImage: null,
          detailRoute: '/camping?site=horton-plains-park-campsites',
        },
      ],
      totalReturned: 1,
      mapboxConfigured: false,
    });

    renderHome();

    const sigiriyaMarker = await screen.findByRole('button', {
      name: /Sigiriya Rock Fortress \(Matale\)/i,
    });
    fireEvent.click(sigiriyaMarker);

    expect(screen.getByText(/5th-century CE rock citadel\./i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^Camping$/i }));
    await waitFor(() => {
      expect(mapSpy).toHaveBeenCalledWith(
        expect.objectContaining({ category: 'camping_site', lang: 'en' }),
      );
    });
    expect(await screen.findByText(/1 featured locations/i)).toBeInTheDocument();

    const closeButtons = screen.getAllByRole('button', { name: /Close preview/i });
    fireEvent.click(closeButtons[0]!);
    expect(screen.getByText(/Select any marker on the map/i)).toBeInTheDocument();
  });

  it('shows graceful error + retry when /api/v1/home fails', async () => {
    const spy = vi
      .spyOn(homeService, 'fetchHomePagePayload')
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce(MOCK_HOME_EN);

    renderHome();

    expect(
      (await screen.findAllByText(/Unable to load live Home Page data/i)).length,
    ).toBeGreaterThan(0);
    const retryButtons = screen.getAllByRole('button', { name: /Retry/i });
    fireEvent.click(retryButtons[0]!);

    await waitFor(() => {
      expect(spy).toHaveBeenCalledTimes(2);
    });
    expect(
      await screen.findByRole('heading', { level: 3, name: 'Sigiriya Rock Fortress' }),
    ).toBeInTheDocument();
  });

  it('passes AI Smart Trip Planner quick inputs and switches EN/Sinhala + Dark theme', async () => {
    vi.spyOn(homeService, 'fetchHomePagePayload').mockResolvedValue(MOCK_HOME_EN);

    renderHome();

    fireEvent.click(screen.getByRole('button', { name: /02 · Sigiriya/i }));
    expect(screen.getByText(/02\/05/)).toBeInTheDocument();

    const langButton = screen.getByRole('button', { name: /Switch language/i });
    fireEvent.click(langButton);
    expect(
      screen.getByRole('heading', { level: 1, name: /ශ්‍රී ලංකාව ගවේෂණය කරන්න/i }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /අඳුරු තේමාවට මාරු වන්න/i }));
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    fireEvent.click(screen.getByRole('button', { name: /Generate My Trip|මගේ චාරිකාව සාදන්න/i }));
    expect(
      await screen.findByRole('heading', { name: /AI Smart Trip Planner/i }),
    ).toBeInTheDocument();
  });
});
