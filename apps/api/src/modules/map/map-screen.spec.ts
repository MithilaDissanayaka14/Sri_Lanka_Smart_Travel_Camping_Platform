import {
  BadRequestException,
  HttpException,
  HttpStatus,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  ModerationStatus,
  NearbyPlaceReportReason,
  NearbyPlaceSourceType,
  NearbyServiceCategory,
  OperationalStatus,
  VerificationStatus,
  VisibilityStatus,
} from '@prisma/client';
import type { AppEnv } from '@/config/env.schema';
import { type PlacesProvider } from '@/integrations/maps/maps.interface';
import { OpenRouteServiceProvider } from '@/integrations/maps/openrouteservice.provider';
import { AdminNearbyPlacesService } from '@/modules/admin/admin-nearby-places.service';
import { AuditService } from '@/modules/admin/audit.service';
import {
  deduplicateNearbyServices,
  haversineMeters,
  pointToPolylineMeters,
} from '@/modules/map/map-geo.util';
import { MapNearbyService } from '@/modules/map/map-nearby.service';
import { MapService } from '@/modules/map/map.service';

describe('Screen 04 – Interactive Map, Nearby Services & Admin Curated Places', () => {
  it('computes accurate straight-line and polyline corridor distances and deduplicates conservatively', () => {
    const kandy = { latitude: 7.2906, longitude: 80.6337 };
    const peradeniya = { latitude: 7.2699, longitude: 80.5938 };
    const dist = haversineMeters(kandy, peradeniya);
    expect(dist).toBeGreaterThan(4000);
    expect(dist).toBeLessThan(6000);

    const routeLine: Array<[number, number]> = [
      [80.6337, 7.2906],
      [80.7603, 7.957],
    ];
    const onCorridor = pointToPolylineMeters({ latitude: 7.6, longitude: 80.69 }, routeLine);
    expect(onCorridor).toBeLessThan(2000);

    const merged = deduplicateNearbyServices(
      [
        {
          id: 'cur-1',
          slug: 'ceypetco-matale',
          providerPlaceId: null,
          name: 'Ceypetco Fuel Station Matale',
          category: 'FUEL_STATION',
          shortDescription: null,
          address: 'Main St, Matale',
          district: 'Matale',
          latitude: 7.4675,
          longitude: 80.6234,
          distanceMeters: 210,
          distanceMethod: 'STRAIGHT_LINE',
          corridorLabel: 'NEAR_DESTINATION',
          sourceType: 'PLATFORM_CURATED',
          sourceLabel: 'Platform-Curated',
          attribution: 'Manual curation',
          verificationStatus: 'OFFICIALLY_VERIFIED',
          publicPhone: null,
          websiteUrl: null,
          openingHoursText: null,
          primaryImage: null,
          isLinkedToDestination: true,
        },
      ],
      [
        {
          id: 'osm:node:1',
          slug: null,
          providerPlaceId: 'osm:node:1',
          name: 'Ceypetco Fuel Station Matale',
          category: 'FUEL_STATION',
          shortDescription: null,
          address: null,
          district: null,
          latitude: 7.4677,
          longitude: 80.6235,
          distanceMeters: 225,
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
        {
          id: 'osm:node:2',
          slug: null,
          providerPlaceId: 'osm:node:2',
          name: 'Lanka IOC Station',
          category: 'FUEL_STATION',
          shortDescription: null,
          address: null,
          district: null,
          latitude: 7.475,
          longitude: 80.628,
          distanceMeters: 980,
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
    );

    expect(merged).toHaveLength(2);
    expect(merged[0]!.id).toBe('cur-1');
    expect(merged[1]!.id).toBe('osm:node:2');
    expect(merged[1]!.verificationStatus).toBe('UNVERIFIED');
  });

  it('MapService.searchLocations enforces APPROVED/ACTIVE/PUBLIC and generalizes approximate coordinates', async () => {
    const findManyDest = jest.fn().mockResolvedValue([
      {
        id: 'd1',
        slug: 'sigiriya',
        nameEn: 'Sigiriya',
        nameSi: 'සීගිරිය',
        districtEn: 'Matale',
        districtSi: 'මාතලේ',
        provinceEn: 'Central',
        shortDescEn: 'Ancient rock citadel.',
        shortDescSi: 'පුරාණ බලකොටුව.',
        kind: 'DESTINATION',
        latitude: 7.95712,
        longitude: 80.76038,
        coordinatePrecision: 'APPROXIMATE',
        visitingGuidanceEn: null,
        visitingGuidanceSi: null,
        verificationStatus: VerificationStatus.OFFICIALLY_VERIFIED,
        sourceName: 'CCF',
        category: { slug: 'heritage', nameEn: 'Heritage', nameSi: 'උරුමය', isActive: true },
        media: [],
      },
    ]);
    const prismaMock = {
      destination: { findMany: findManyDest },
      campingSite: { findMany: jest.fn().mockResolvedValue([]) },
      category: { findMany: jest.fn().mockResolvedValue([]) },
    };
    const mapProvider = { isConfigured: () => false } as never;
    const service = new MapService(prismaMock as never, mapProvider);

    const res = await service.searchLocations({ lang: 'en', limit: 20 });
    expect(findManyDest).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          moderationStatus: ModerationStatus.APPROVED,
          operationalStatus: OperationalStatus.ACTIVE,
          visibility: VisibilityStatus.PUBLIC,
        }),
      }),
    );
    expect(res.items[0]!.latitude).toBe(7.96);
    expect(res.items[0]!.longitude).toBe(80.76);
    expect(res.mapboxConfigured).toBe(false);

    await expect(service.searchLocations({ minLat: 7.5 })).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('MapNearbyService retains curated places when external Overpass fails and marks external listings UNVERIFIED', async () => {
    const prismaMock = {
      destination: {
        findFirst: jest.fn().mockResolvedValue({
          id: 'dest-1',
          latitude: 7.957,
          longitude: 80.7603,
          coordinatePrecision: 'EXACT_PUBLIC',
        }),
      },
      $queryRaw: jest.fn().mockResolvedValue([{ id: 'place-1', dist_m: 650 }]),
      nearbyPlace: {
        findMany: jest.fn().mockResolvedValue([
          {
            id: 'place-1',
            slug: 'sigiriya-clinic',
            nameEn: 'Sigiriya Rural Clinic',
            nameSi: 'සීගිරිය සායනය',
            category: NearbyServiceCategory.PHARMACY,
            shortDescEn: 'Public dispensary',
            shortDescSi: null,
            addressEn: 'Inamaluwa Rd',
            addressSi: null,
            districtEn: 'Matale',
            districtSi: 'මාතලේ',
            latitude: 7.958,
            longitude: 80.755,
            publicPhone: null,
            websiteUrl: null,
            openingHoursText: null,
            sourceType: NearbyPlaceSourceType.ADMIN_SUBMITTED,
            sourceName: 'Admin survey',
            verificationStatus: VerificationStatus.UNVERIFIED,
            destinationLinks: [{ id: 'link-1' }],
            media: [],
          },
        ]),
        findFirst: jest.fn().mockResolvedValue(null),
      },
    };

    const failingPlacesProvider: PlacesProvider = {
      searchNearbyPlaces: jest.fn().mockResolvedValue({
        status: 'unavailable',
        providerName: 'OpenStreetMap Overpass',
        attribution: '© OpenStreetMap contributors',
        notice: 'Overpass timed out',
        items: [],
      }),
    };

    const nearbyService = new MapNearbyService(prismaMock as never, failingPlacesProvider);
    const res = await nearbyService.findNearbyServices({ destinationId: 'dest-1', lang: 'en' });

    expect(res.sourceStatus.externalProvider).toBe('unavailable');
    expect(res.sourceStatus.curatedStatus).toBe('available');
    expect(res.items).toHaveLength(1);
    expect(res.items[0]!.sourceType).toBe('ADMIN_SUBMITTED');
    expect(res.items[0]!.verificationStatus).toBe('UNVERIFIED');
    expect(res.items[0]!.isLinkedToDestination).toBe(true);

    await expect(
      nearbyService.createReport('missing-id', {
        reason: NearbyPlaceReportReason.CLOSED_BUSINESS,
        comment: 'Appears permanently closed during visit.',
      }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  describe('OpenRouteServiceProvider', () => {
    const origin = { latitude: 6.9271, longitude: 79.8612 };
    const destination = { latitude: 7.2906, longitude: 80.6337 };

    function createProvider(
      apiKey?: string,
      baseUrl = 'https://api.heigit.org/openrouteservice/v2',
    ) {
      const configMock = {
        get: jest.fn((key: string) => {
          if (key === 'OPENROUTESERVICE_API_KEY') return apiKey;
          if (key === 'OPENROUTESERVICE_BASE_URL') return baseUrl;
          return undefined;
        }),
      } as unknown as ConfigService<AppEnv, true>;
      return new OpenRouteServiceProvider(configMock);
    }

    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('rejects directions cleanly when OPENROUTESERVICE_API_KEY is unset', async () => {
      const provider = createProvider(undefined);
      expect(provider.isConfigured()).toBe(false);
      await expect(provider.fetchDirections(origin, destination, 'driving')).rejects.toBeInstanceOf(
        ServiceUnavailableException,
      );
    });

    it.each([
      ['driving', 'driving-car'],
      ['walking', 'foot-walking'],
      ['cycling', 'cycling-regular'],
    ] as const)(
      'calls ORS v2 %s profile (%s) and converts GeoJSON distance, duration, coordinates, and steps',
      async (mode, expectedProfile) => {
        const fetchSpy = jest.spyOn(globalThis, 'fetch').mockResolvedValue({
          ok: true,
          status: 200,
          json: async () => ({
            type: 'FeatureCollection',
            features: [
              {
                type: 'Feature',
                properties: {
                  summary: { distance: 115432.6, duration: 9123.4 },
                  segments: [
                    {
                      distance: 115432.6,
                      duration: 9123.4,
                      steps: [
                        {
                          distance: 450.2,
                          duration: 42.8,
                          instruction: 'Head east on Olcott Mawatha',
                          name: 'Olcott Mawatha',
                        },
                        {
                          distance: 114982.4,
                          duration: 9080.6,
                          instruction: 'Continue onto Kandy Road',
                          name: '-',
                        },
                      ],
                    },
                  ],
                },
                geometry: {
                  type: 'LineString',
                  coordinates: [
                    [79.8612, 6.9271, 8],
                    [80.25, 7.1, 140],
                    [80.6337, 7.2906, 480],
                  ],
                },
              },
            ],
          }),
        } as Response);

        const provider = createProvider('ors-test-key');
        expect(provider.isConfigured()).toBe(true);

        const route = await provider.fetchDirections(origin, destination, mode);

        expect(fetchSpy).toHaveBeenCalledWith(
          `https://api.heigit.org/openrouteservice/v2/directions/${expectedProfile}/geojson`,
          expect.objectContaining({
            method: 'POST',
            headers: expect.objectContaining({
              Authorization: 'ors-test-key',
              'Content-Type': 'application/json; charset=utf-8',
            }),
            body: JSON.stringify({
              coordinates: [
                [origin.longitude, origin.latitude],
                [destination.longitude, destination.latitude],
              ],
              instructions: true,
              geometry: true,
            }),
          }),
        );

        expect(route).toEqual({
          mode,
          providerName: 'OpenRouteService',
          distanceMeters: 115433,
          durationSeconds: 9123,
          geometry: {
            type: 'LineString',
            coordinates: [
              [79.8612, 6.9271],
              [80.25, 7.1],
              [80.6337, 7.2906],
            ],
          },
          steps: [
            {
              instruction: 'Head east on Olcott Mawatha',
              distanceMeters: 450,
              durationSeconds: 43,
              name: 'Olcott Mawatha',
            },
            {
              instruction: 'Continue onto Kandy Road',
              distanceMeters: 114982,
              durationSeconds: 9081,
            },
          ],
          origin,
          destination,
          attribution: '© openrouteservice.org by HeiGIT | Map data © OpenStreetMap contributors',
        });

        // Confirm returned geometry remains directly compatible with MapNearbyService.findAlongRoute
        const prismaCorridorMock = {
          $queryRaw: jest.fn().mockResolvedValue([{ id: 'place-corridor', dist_m: 320 }]),
          nearbyPlace: {
            findMany: jest.fn().mockResolvedValue([
              {
                id: 'place-corridor',
                slug: 'kegalle-fuel',
                nameEn: 'Kegalle Fuel Point',
                nameSi: 'කෑගල්ල ඉන්ධන',
                category: NearbyServiceCategory.FUEL_STATION,
                shortDescEn: null,
                shortDescSi: null,
                addressEn: 'Kandy Rd',
                addressSi: null,
                districtEn: 'Kegalle',
                districtSi: 'කෑගල්ල',
                latitude: 7.25,
                longitude: 80.34,
                publicPhone: null,
                websiteUrl: null,
                openingHoursText: null,
                sourceType: NearbyPlaceSourceType.PLATFORM_CURATED,
                sourceName: 'Field survey',
                verificationStatus: VerificationStatus.UNVERIFIED,
                media: [],
              },
            ]),
          },
        };
        const emptyPlacesProvider: PlacesProvider = {
          searchNearbyPlaces: jest.fn().mockResolvedValue({
            status: 'available',
            providerName: 'OpenStreetMap Overpass',
            attribution: '© OpenStreetMap contributors',
            notice: null,
            items: [],
          }),
        };
        const nearbyService = new MapNearbyService(
          prismaCorridorMock as never,
          emptyPlacesProvider,
        );
        const alongRoute = await nearbyService.findAlongRoute({
          coordinates: route.geometry.coordinates,
          bufferMeters: 3000,
          source: 'curated',
        });
        expect(alongRoute.items).toHaveLength(1);
        expect(alongRoute.items[0]!.corridorLabel).toBe('ALONG_ROUTE');
      },
    );

    it('handles provider timeouts cleanly', async () => {
      const timeoutErr = new Error('The operation was aborted due to timeout');
      timeoutErr.name = 'TimeoutError';
      jest.spyOn(globalThis, 'fetch').mockRejectedValue(timeoutErr);

      const provider = createProvider('ors-test-key');
      await expect(provider.fetchDirections(origin, destination, 'driving')).rejects.toBeInstanceOf(
        ServiceUnavailableException,
      );
    });

    it('handles HTTP 429 rate limits and upstream API error responses', async () => {
      jest.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
        ok: false,
        status: 429,
        json: async () => ({ error: { message: 'Rate limit exceeded' } }),
      } as Response);

      const provider = createProvider('ors-test-key');
      await expect(provider.fetchDirections(origin, destination, 'driving')).rejects.toMatchObject({
        status: HttpStatus.TOO_MANY_REQUESTS,
      });

      jest.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: async () => ({ error: { message: 'Routing engine failure' } }),
      } as Response);

      await expect(provider.fetchDirections(origin, destination, 'driving')).rejects.toBeInstanceOf(
        HttpException,
      );
    });
  });

  it('AdminNearbyPlacesService moderation approval never promotes verificationStatus to OFFICIALLY_VERIFIED', async () => {
    const existingPlace = {
      id: 'np-1',
      slug: 'ella-fuel',
      nameEn: 'Ella Fuel Station',
      nameSi: 'ඇල්ල ඉන්ධන හල',
      category: NearbyServiceCategory.FUEL_STATION,
      shortDescEn: null,
      shortDescSi: null,
      addressEn: null,
      addressSi: null,
      districtEn: 'Badulla',
      districtSi: 'බදුල්ල',
      latitude: 6.8667,
      longitude: 81.0466,
      publicPhone: null,
      websiteUrl: null,
      openingHoursText: null,
      sourceType: NearbyPlaceSourceType.ADMIN_SUBMITTED,
      moderationStatus: ModerationStatus.PENDING,
      operationalStatus: OperationalStatus.ACTIVE,
      visibility: VisibilityStatus.PUBLIC,
      verificationStatus: VerificationStatus.UNVERIFIED,
      sourceName: null,
      sourceUrl: null,
      dateChecked: null,
      lastVerifiedAt: null,
      provenanceNotes: null,
      createdById: 'adm-1',
      reviewedById: null,
      reviewedAt: null,
      rejectionReason: null,
      destinationLinks: [],
      media: [],
      reports: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const updateMock = jest.fn().mockResolvedValue({
      ...existingPlace,
      moderationStatus: ModerationStatus.APPROVED,
    });
    const auditRecordMock = jest.fn().mockResolvedValue(undefined);
    const prismaMock = {
      nearbyPlace: {
        findUnique: jest
          .fn()
          .mockResolvedValueOnce(existingPlace)
          .mockResolvedValueOnce({ ...existingPlace, moderationStatus: ModerationStatus.APPROVED }),
        update: updateMock,
      },
      $transaction: jest.fn(async (cb: (tx: unknown) => Promise<unknown>) =>
        cb({ nearbyPlace: { update: updateMock } }),
      ),
    };
    const auditMock = { record: auditRecordMock } as unknown as AuditService;

    const service = new AdminNearbyPlacesService(prismaMock as never, auditMock);
    const approved = await service.approve(
      'np-1',
      { note: 'Checked fields' },
      { id: 'adm-1', email: 'admin@sl.lk', role: 'ADMIN' } as never,
      {},
    );

    expect(approved.moderationStatus).toBe('APPROVED');
    expect(approved.verificationStatus).toBe('UNVERIFIED');
    expect(auditRecordMock).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ action: 'NEARBY_PLACE_APPROVED' }),
    );
  });
});
