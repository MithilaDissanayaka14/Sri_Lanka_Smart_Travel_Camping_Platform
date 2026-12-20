import { BadRequestException } from '@nestjs/common';
import {
  CampingCategory,
  CoordinatePrecision,
  DestinationKind,
  MediaEntityType,
  MediaResourceKind,
  ModerationStatus,
  OperationalStatus,
  VerificationStatus,
  VisibilityStatus,
} from '@prisma/client';
import type { PrismaService } from '@/database/prisma.service';
import type { MapProvider } from '@/integrations/maps/maps.interface';
import type { WeatherProvider } from '@/integrations/weather/weather.interface';
import { CampingService } from '@/modules/camping/camping.service';
import { DestinationsService } from '@/modules/destinations/destinations.service';
import { MapService } from '@/modules/map/map.service';
import { pickPrimaryPublicMedia } from '@/modules/media/media.mapper';
import { SearchService } from '@/modules/search/search.service';
import { TravelIntelligenceService } from '@/modules/travel-intelligence/travel-intelligence.service';

describe('Home Page domain services', () => {
  it('pickPrimaryPublicMedia returns null when no approved image exists and applies Cloudinary transforms when present', () => {
    expect(pickPrimaryPublicMedia([], 'en')).toBeNull();

    const pendingOnly = [
      {
        id: 'm1',
        entityType: MediaEntityType.DESTINATION,
        entityId: 'd1',
        destinationId: 'd1',
        campingSiteId: null,
        nearbyPlaceId: null,
        provider: 'CLOUDINARY',
        publicId: 'sl-travel/destinations/sigiriya/cover',
        secureUrl:
          'https://res.cloudinary.com/demo/image/upload/v123/sl-travel/destinations/sigiriya/cover.jpg',
        resourceType: MediaResourceKind.IMAGE,
        format: 'jpg',
        width: 1600,
        height: 1200,
        bytes: 300000,
        altTextEn: 'Sigiriya sunrise',
        altTextSi: 'සීගිරිය උදෑසන',
        captionEn: null,
        captionSi: null,
        isPrimary: true,
        sortOrder: 0,
        moderationStatus: ModerationStatus.PENDING,
        uploadedById: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];
    expect(pickPrimaryPublicMedia(pendingOnly, 'en')).toBeNull();

    const approved = [{ ...pendingOnly[0]!, moderationStatus: ModerationStatus.APPROVED }];
    const result = pickPrimaryPublicMedia(approved, 'si');
    expect(result).not.toBeNull();
    expect(result!.url).toContain('/upload/c_fill,w_960,h_720,q_auto,f_auto/');
    expect(result!.thumbnailUrl).toContain('/upload/c_fill,w_480,h_360,q_auto,f_auto/');
    expect(result!.altText).toBe('සීගිරිය උදෑසන');
  });

  it('DestinationsService queries only APPROVED, ACTIVE, PUBLIC featured records', async () => {
    const findMany = jest.fn().mockResolvedValue([]);
    const prisma = { destination: { findMany } } as unknown as PrismaService;
    const service = new DestinationsService(prisma);

    await service.findPopularDestinations('en', 4);

    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          moderationStatus: ModerationStatus.APPROVED,
          operationalStatus: OperationalStatus.ACTIVE,
          visibility: VisibilityStatus.PUBLIC,
          isFeatured: true,
        },
        take: 4,
      }),
    );
  });

  it('public destination media requires an approved, active, public destination', async () => {
    const findFirst = jest.fn().mockResolvedValue(null);
    const service = new DestinationsService({
      destination: { findFirst },
    } as unknown as PrismaService);
    await expect(service.findPublicMediaGalleryBySlug('sigiriya', 'en')).rejects.toThrow(
      'Destination not found',
    );
    expect(findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          slug: 'sigiriya',
          moderationStatus: 'APPROVED',
          operationalStatus: 'ACTIVE',
          visibility: 'PUBLIC',
        },
        include: {
          media: {
            where: {
              moderationStatus: 'APPROVED',
              resourceType: 'IMAGE',
              entityType: 'DESTINATION',
            },
            orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }, { id: 'asc' }],
            take: 24,
          },
        },
      }),
    );
  });

  it('CampingService never turns null price into 0 and uses explicit unverified price note', async () => {
    const findMany = jest.fn().mockResolvedValue([
      {
        id: 'c1',
        slug: 'horton-plains-park-campsites',
        nameEn: 'Horton Plains Designated Campsites',
        nameSi: 'හෝටන් තැන්න නිල කඳවුරු',
        areaEn: 'Horton Plains',
        areaSi: 'හෝටන් තැන්න',
        districtEn: 'Nuwara Eliya',
        districtSi: 'නුවරඑළිය',
        shortDescEn: 'Official DWC campsite',
        shortDescSi: 'නිල කඳවුරු භූමිය',
        campingCategory: CampingCategory.GOVERNMENT_NATIONAL_PARK,
        authorityName: 'DWC',
        permitRequired: true,
        permitSummaryEn: 'DWC permit required',
        permitSummarySi: 'DWC බලපත්‍ර අවශ්‍යයි',
        priceAmount: null,
        priceCurrency: null,
        priceNoteEn: 'Price not verified — check official DWC domestic/foreign tariff.',
        priceNoteSi: 'මිල සත්‍යාපනය කර නැත.',
        facilities: ['DWC tracker'],
        verificationStatus: VerificationStatus.OFFICIALLY_VERIFIED,
        sourceName: 'DWC',
        lastVerifiedAt: null,
        media: [],
      },
    ]);
    const prisma = { campingSite: { findMany } } as unknown as PrismaService;
    const service = new CampingService(prisma);

    const sites = await service.findFeaturedCampingSites('en');
    expect(sites[0]!.priceAmount).toBeNull();
    expect(sites[0]!.priceDisplay).toContain('Price not verified');
    expect(sites[0]!.primaryImage).toBeNull();
  });

  it('MapService generalizes suppressed coordinates and rejects invalid bounding boxes', async () => {
    const prisma = {
      $queryRaw: jest.fn().mockResolvedValue([]),
      destination: {
        findMany: jest.fn().mockResolvedValue([
          {
            id: 'd1',
            slug: 'sigiriya',
            nameEn: 'Sigiriya',
            nameSi: 'සීගිරිය',
            districtEn: 'Matale',
            districtSi: 'මාතලේ',
            shortDescEn: 'Rock citadel',
            shortDescSi: 'පර්වත බලකොටුව',
            kind: DestinationKind.ATTRACTION,
            latitude: 7.957123,
            longitude: 80.760345,
            coordinatePrecision: CoordinatePrecision.EXACT_PUBLIC,
            visitingGuidanceEn: null,
            visitingGuidanceSi: null,
            verificationStatus: VerificationStatus.OFFICIALLY_VERIFIED,
            media: [],
          },
        ]),
      },
      campingSite: {
        findMany: jest.fn().mockResolvedValue([
          {
            id: 'c1',
            slug: 'yala-camp',
            nameEn: 'Yala Camp',
            nameSi: 'යාල කඳවුර',
            districtEn: 'Hambantota',
            districtSi: 'හම්බන්තොට',
            shortDescEn: 'DWC site',
            shortDescSi: 'DWC භූමිය',
            latitude: 6.372891,
            longitude: 81.516944,
            suppressExactCoords: true,
            coordinatePrecision: CoordinatePrecision.APPROXIMATE,
            permitSummaryEn: 'Permit required',
            permitSummarySi: 'අවසර අවශ්‍යයි',
            verificationStatus: VerificationStatus.OFFICIALLY_VERIFIED,
            media: [],
          },
        ]),
      },
    } as unknown as PrismaService;

    const mapProvider = { isConfigured: () => false } as unknown as MapProvider;
    const service = new MapService(prisma, mapProvider);

    const preview = await service.getPreview({ lang: 'en', category: 'all', limit: 15 });
    expect(preview.mapboxConfigured).toBe(false);
    expect(preview.markers).toHaveLength(2);
    const campMarker = preview.markers.find((m) => m.type === 'camping_site')!;
    expect(campMarker.latitude).toBe(6.37);
    expect(campMarker.longitude).toBe(81.52);
    expect(campMarker.coordinatePrecision).toBe('APPROXIMATE');

    await expect(
      service.getPreview({ minLat: 9, maxLat: 6, minLng: 79, maxLng: 82 }),
    ).rejects.toThrow(BadRequestException);
  });

  it('SearchService skips short whitespace queries and ranks prefix matches first', async () => {
    const destFindMany = jest.fn().mockResolvedValue([
      {
        id: 'd2',
        slug: 'ella-gap-view',
        nameEn: 'View of Ella',
        nameSi: 'ඇල්ල දසුන',
        districtEn: 'Badulla',
        districtSi: 'බදුල්ල',
        kind: DestinationKind.ATTRACTION,
        verificationStatus: VerificationStatus.COMMUNITY_REPORTED,
      },
      {
        id: 'd1',
        slug: 'ella',
        nameEn: 'Ella',
        nameSi: 'ඇල්ල',
        districtEn: 'Badulla',
        districtSi: 'බදුල්ල',
        kind: DestinationKind.DESTINATION,
        verificationStatus: VerificationStatus.COMMUNITY_REPORTED,
      },
    ]);
    const campFindMany = jest.fn().mockResolvedValue([]);
    const prisma = {
      destination: { findMany: destFindMany },
      campingSite: { findMany: campFindMany },
    } as unknown as PrismaService;

    const service = new SearchService(prisma);

    expect(await service.suggest({ q: '   a  ' })).toEqual([]);
    expect(destFindMany).not.toHaveBeenCalled();

    const results = await service.suggest({ q: 'Ella', lang: 'en' });
    expect(results[0]!.name).toBe('Ella');
  });

  it('TravelIntelligenceService returns explicit unavailable status when providers and records are absent', async () => {
    const prisma = {
      travelIntelligenceRecord: {
        findMany: jest.fn().mockResolvedValue([]),
      },
    } as unknown as PrismaService;
    const weather = { isConfigured: () => false } as unknown as WeatherProvider;
    const map = { isConfigured: () => false } as unknown as MapProvider;

    const service = new TravelIntelligenceService(prisma, weather, map);
    const summary = await service.getSummary('en');

    expect(summary.status).toBe('unavailable');
    expect(summary.lastUpdatedAt).toBeNull();
    expect(summary.items.every((item) => item.status === 'unavailable')).toBe(true);
  });
});
