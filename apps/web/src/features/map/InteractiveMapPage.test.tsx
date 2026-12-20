import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type {
  MapLocationsResponseDto,
  MapRouteResponseDto,
  NearbyServicesResponseDto,
} from '@sl-travel/shared-types';
import { PreferencesProvider } from '@/app/providers/PreferencesProvider';
import { AuthProvider } from '@/features/auth/providers/AuthProvider';
import { InteractiveMapPage } from '@/features/map/InteractiveMapPage';
import * as mapService from '@/features/map/services/map.service';

const MOCK_LOCATIONS: MapLocationsResponseDto = {
  items: [
    {
      id: 'dest-sigiriya',
      slug: 'sigiriya',
      type: 'destination',
      name: 'Sigiriya Rock Fortress',
      district: 'Matale',
      province: 'Central Province',
      categorySlug: 'heritage',
      categoryName: 'Heritage',
      campingCategory: null,
      facilities: [],
      shortDescription: 'Ancient palace fortress and UNESCO World Heritage site.',
      visitingGuidance: 'Open daily 05:00 to 17:00',
      latitude: 7.957,
      longitude: 80.7603,
      coordinatePrecision: 'EXACT_PUBLIC',
      verificationStatus: 'OFFICIALLY_VERIFIED',
      sourceName: 'Central Cultural Fund',
      primaryImage: null,
      detailRoute: '/destinations/sigiriya',
    },
    {
      id: 'camp-knuckles',
      slug: 'knuckles-base',
      type: 'camping_site',
      name: 'Knuckles Cloud Ridge Camp',
      district: 'Matale',
      province: null,
      categorySlug: null,
      categoryName: null,
      campingCategory: 'PAID',
      facilities: ['Drinking Water'],
      shortDescription: 'Permitted upland campsite near Knuckles ridge.',
      visitingGuidance: 'Forest conservation permit required.',
      latitude: 7.45,
      longitude: 80.78,
      coordinatePrecision: 'APPROXIMATE',
      verificationStatus: 'COMMUNITY_REPORTED',
      sourceName: 'Forest Department Guidance',
      primaryImage: null,
      detailRoute: '/camping?site=knuckles-base',
    },
  ],
  pagination: { page: 1, limit: 80, totalItems: 2, totalPages: 1 },
  districts: [{ value: 'Matale', label: 'Matale' }],
  provinces: ['Central Province'],
  categories: [{ slug: 'heritage', name: 'Heritage' }],
  facilities: ['Drinking Water'],
  mapboxConfigured: false,
};

const MOCK_NEARBY_PARTIAL: NearbyServicesResponseDto = {
  items: [
    {
      id: 'np-1',
      slug: 'inamaluwa-fuel',
      providerPlaceId: null,
      name: 'Inamaluwa Ceypetco Fuel',
      category: 'FUEL_STATION',
      shortDescription: '24h petrol & diesel pump',
      address: 'Dambulla-Habarana Rd',
      district: 'Matale',
      latitude: 7.93,
      longitude: 80.72,
      distanceMeters: 4200,
      distanceMethod: 'STRAIGHT_LINE',
      corridorLabel: 'NEAR_DESTINATION',
      sourceType: 'ADMIN_SUBMITTED',
      sourceLabel: 'Admin-Submitted',
      attribution: 'Field survey',
      verificationStatus: 'UNVERIFIED',
      publicPhone: '+94662200111',
      websiteUrl: null,
      openingHoursText: '24 Hours',
      primaryImage: null,
      isLinkedToDestination: true,
    },
    {
      id: 'osm:node:99',
      slug: null,
      providerPlaceId: 'osm:node:99',
      name: 'Dambulla Base Hospital',
      category: 'HOSPITAL',
      shortDescription: null,
      address: 'Kandy Rd, Dambulla',
      district: 'Matale',
      latitude: 7.86,
      longitude: 80.65,
      distanceMeters: 12500,
      distanceMethod: 'STRAIGHT_LINE',
      corridorLabel: 'NEAR_DESTINATION',
      sourceType: 'EXTERNAL_PROVIDER',
      sourceLabel: 'External Listing · OpenStreetMap',
      attribution: '© OpenStreetMap contributors',
      verificationStatus: 'UNVERIFIED',
      publicPhone: null,
      websiteUrl: null,
      openingHoursText: null,
      primaryImage: null,
      isLinkedToDestination: false,
    },
  ],
  sourceStatus: {
    externalProvider: 'unavailable',
    externalProviderName: 'OpenStreetMap Overpass',
    curatedStatus: 'available',
    notice: 'External OpenStreetMap listings timed out; showing platform-curated records only.',
    attribution: '© OpenStreetMap contributors',
  },
  searchPoint: { latitude: 7.957, longitude: 80.7603 },
  radiusMeters: 10000,
};

function renderInteractiveMap(initialPath = '/map') {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  return render(
    <PreferencesProvider>
      <QueryClientProvider client={client}>
        <AuthProvider skipInitialRestore>
          <MemoryRouter initialEntries={[initialPath]}>
            <Routes>
              <Route path="/map" element={<InteractiveMapPage />} />
              <Route path="/destinations/:slug" element={<h1>Destination Detail Screen</h1>} />
              <Route path="/planner" element={<h1>Planner Screen</h1>} />
            </Routes>
          </MemoryRouter>
        </AuthProvider>
      </QueryClientProvider>
    </PreferencesProvider>,
  );
}

describe('Screen 04 – Interactive Sri Lanka Map', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('renders bounded locations, synchronizes marker selection, and supports honest empty filter reset', async () => {
    const fetchLocationsSpy = vi
      .spyOn(mapService, 'fetchMapLocations')
      .mockResolvedValueOnce(MOCK_LOCATIONS)
      .mockResolvedValueOnce({
        ...MOCK_LOCATIONS,
        items: [],
        pagination: { page: 1, limit: 80, totalItems: 0, totalPages: 1 },
      })
      .mockResolvedValueOnce(MOCK_LOCATIONS);

    renderInteractiveMap();

    expect(await screen.findByText('Sigiriya Rock Fortress')).toBeInTheDocument();
    expect(screen.getByText('Knuckles Cloud Ridge Camp')).toBeInTheDocument();
    expect(screen.getByTestId('map-fallback-canvas')).toBeInTheDocument();

    // Select marker from sidebar
    fireEvent.click(screen.getByText('Sigiriya Rock Fortress'));
    expect(await screen.findByText('Central Cultural Fund')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /View Details/i })).toHaveAttribute(
      'href',
      '/destinations/sigiriya',
    );
    expect(screen.getByRole('link', { name: /Add to Trip/i })).toHaveAttribute(
      'href',
      '/planner?destination=sigiriya',
    );

    // Search producing empty state -> Clear filters restores
    fireEvent.change(screen.getByLabelText(/Search map locations/i), {
      target: { value: 'nonexistent-place-xyz' },
    });

    await waitFor(() => {
      expect(fetchLocationsSpy).toHaveBeenCalledTimes(2);
    });
    expect(await screen.findByText(/No matching public places/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Clear filters/i }));
    expect(await screen.findByText(/2 public locations/i)).toBeInTheDocument();
  });

  it('displays curated & external nearby services separately, retains curated on partial failure, and submits error reports', async () => {
    vi.spyOn(mapService, 'fetchMapLocations').mockResolvedValue(MOCK_LOCATIONS);
    vi.spyOn(mapService, 'fetchNearbyServices').mockResolvedValue(MOCK_NEARBY_PARTIAL);
    const reportSpy = vi
      .spyOn(mapService, 'submitNearbyPlaceReport')
      .mockResolvedValue({ id: 'rep-1', status: 'PENDING' });

    renderInteractiveMap();
    fireEvent.click(await screen.findByText('Sigiriya Rock Fortress'));
    fireEvent.click(screen.getByRole('button', { name: /Nearby Services/i }));

    expect(await screen.findByText('Inamaluwa Ceypetco Fuel')).toBeInTheDocument();
    expect(screen.getByText('Dambulla Base Hospital')).toBeInTheDocument();
    expect(screen.getByText(/External OpenStreetMap listings timed out/i)).toBeInTheDocument();
    expect(screen.getByText('Admin-Submitted')).toBeInTheDocument();
    expect(screen.getByText('External Listing · OSM')).toBeInTheDocument();

    // Open error report modal for curated place
    fireEvent.click(screen.getByRole('button', { name: /Report issue/i }));
    fireEvent.change(screen.getByLabelText(/Details for reviewers/i), {
      target: { value: 'Fuel pump is currently under maintenance until Friday.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Submit Report/i }));

    await waitFor(() => {
      expect(reportSpy).toHaveBeenCalledWith('np-1', {
        reason: 'INCORRECT_DETAILS',
        comment: 'Fuel pump is currently under maintenance until Friday.',
      });
    });
    expect(await screen.findByText(/queued for administrator review/i)).toBeInTheDocument();
  });

  it('shows honest error when directions fail and loads route + along-route services when available', async () => {
    vi.spyOn(mapService, 'fetchMapLocations').mockResolvedValue(MOCK_LOCATIONS);
    vi.spyOn(mapService, 'fetchNearbyServices').mockResolvedValue(MOCK_NEARBY_PARTIAL);

    const mockRoute: MapRouteResponseDto = {
      mode: 'driving',
      providerName: 'OpenRouteService',
      distanceMeters: 168500,
      durationSeconds: 13200,
      geometry: {
        type: 'LineString',
        coordinates: [
          [79.8428, 6.9344],
          [80.6337, 7.2906],
          [80.7603, 7.957],
        ],
      },
      steps: [
        { instruction: 'Head east on A1 Highway', distanceMeters: 12000, durationSeconds: 900 },
      ],
      origin: { latitude: 6.9344, longitude: 79.8428 },
      destination: { latitude: 7.957, longitude: 80.7603 },
      attribution: '© openrouteservice.org by HeiGIT | Map data © OpenStreetMap contributors',
    };

    const routeSpy = vi
      .spyOn(mapService, 'fetchMapDirections')
      .mockRejectedValueOnce(new Error('OPENROUTESERVICE_API_KEY is not configured.'))
      .mockResolvedValueOnce(mockRoute);

    const alongRouteSpy = vi.spyOn(mapService, 'fetchAlongRouteNearbyServices').mockResolvedValue({
      ...MOCK_NEARBY_PARTIAL,
      items: [
        {
          ...MOCK_NEARBY_PARTIAL.items[0]!,
          corridorLabel: 'ALONG_ROUTE',
        },
      ],
    });

    renderInteractiveMap();
    fireEvent.click(await screen.findByText('Sigiriya Rock Fortress'));
    fireEvent.click(screen.getByRole('button', { name: /Get Directions/i }));

    fireEvent.click(screen.getByRole('button', { name: /Get Route/i }));
    expect(
      await screen.findByText(/OPENROUTESERVICE_API_KEY is not configured/i),
    ).toBeInTheDocument();

    // Retry when provider is available
    fireEvent.click(screen.getByRole('button', { name: /Walking/i }));
    fireEvent.click(screen.getByRole('button', { name: /Get Route/i }));

    expect(await screen.findByText('168.5 km')).toBeInTheDocument();
    expect(screen.getByText('3 hr 40 min')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Services Along Route/i }));
    await waitFor(() => {
      expect(alongRouteSpy).toHaveBeenCalledTimes(1);
    });
    expect(await screen.findByText('Along route')).toBeInTheDocument();
    expect(routeSpy).toHaveBeenCalledTimes(2);
  });
});
