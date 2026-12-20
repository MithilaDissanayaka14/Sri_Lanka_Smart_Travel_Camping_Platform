import { randomUUID } from 'node:crypto';
import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  ModerationStatus,
  OperationalStatus,
  Prisma,
  ReviewModerationState,
  VisibilityStatus,
} from '@prisma/client';
import type {
  GeoPoint,
  NearbyServiceCategory,
  NearbyServiceItemDto,
  NearbyServicesResponseDto,
  SupportedLanguage,
} from '@sl-travel/shared-types';
import { PrismaService } from '@/database/prisma.service';
import { PLACES_PROVIDER_TOKEN, type PlacesProvider } from '@/integrations/maps/maps.interface';
import type {
  AlongRouteNearbyServicesDto,
  CreateNearbyPlaceReportDto,
  NearbyServicesQueryDto,
} from '@/modules/map/dto/map-screen.dto';
import {
  deduplicateNearbyServices,
  haversineMeters,
  pointToPolylineMeters,
  sampleRouteCorridorPoints,
} from '@/modules/map/map-geo.util';
import { pickPrimaryPublicMedia } from '@/modules/media/media.mapper';

function generalizeCoord(value: number): number {
  return Math.round(value * 100) / 100;
}

@Injectable()
export class MapNearbyService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(PLACES_PROVIDER_TOKEN) private readonly placesProvider: PlacesProvider,
  ) {}

  public async findNearbyServices(
    query: NearbyServicesQueryDto,
  ): Promise<NearbyServicesResponseDto> {
    const lang: SupportedLanguage = query.lang ?? 'en';
    const radiusMeters = query.radiusMeters ?? 10000;
    const source = query.source ?? 'all';
    const categories = query.categories;

    let searchPoint: GeoPoint;
    let linkedDestinationId: string | undefined;

    if (query.destinationId) {
      const dest = await this.prisma.destination.findFirst({
        where: {
          id: query.destinationId,
          moderationStatus: ModerationStatus.APPROVED,
          operationalStatus: OperationalStatus.ACTIVE,
          visibility: VisibilityStatus.PUBLIC,
        },
        select: {
          id: true,
          latitude: true,
          longitude: true,
          coordinatePrecision: true,
        },
      });
      if (!dest) {
        throw new NotFoundException('Public destination not found');
      }
      linkedDestinationId = dest.id;
      searchPoint = {
        latitude:
          dest.coordinatePrecision === 'APPROXIMATE'
            ? generalizeCoord(dest.latitude)
            : dest.latitude,
        longitude:
          dest.coordinatePrecision === 'APPROXIMATE'
            ? generalizeCoord(dest.longitude)
            : dest.longitude,
      };
    } else if (query.lat !== undefined && query.lng !== undefined) {
      searchPoint = { latitude: query.lat, longitude: query.lng };
    } else {
      throw new BadRequestException(
        'Provide either destinationId or both lat and lng coordinates.',
      );
    }

    const curatedItems =
      source === 'external'
        ? []
        : await this.queryCuratedNearPoint(searchPoint, radiusMeters, {
            lang,
            categories,
            linkedDestinationId,
            searchText: query.q,
          });

    let externalStatus: NearbyServicesResponseDto['sourceStatus'] = {
      externalProvider: source === 'curated' ? 'unavailable' : 'available',
      externalProviderName: 'OpenStreetMap Overpass',
      curatedStatus: 'available',
      notice: null,
      attribution: null,
    };
    let externalItems: NearbyServiceItemDto[] = [];

    if (source !== 'curated') {
      const extResult = await this.placesProvider.searchNearbyPlaces({
        points: [searchPoint],
        radiusMeters: Math.min(radiusMeters, 25000),
        categories,
      });

      externalStatus = {
        externalProvider: extResult.status,
        externalProviderName: extResult.providerName,
        curatedStatus: 'available',
        notice: extResult.notice,
        attribution: extResult.attribution,
      };

      const qLower = query.q?.toLowerCase();
      externalItems = extResult.items
        .filter((item) => !qLower || item.name.toLowerCase().includes(qLower))
        .map((item) => ({
          id: item.providerPlaceId,
          slug: null,
          providerPlaceId: item.providerPlaceId,
          name: item.name,
          category: item.category,
          shortDescription: null,
          address: item.address,
          district: item.district,
          latitude: item.latitude,
          longitude: item.longitude,
          distanceMeters: haversineMeters(searchPoint, {
            latitude: item.latitude,
            longitude: item.longitude,
          }),
          distanceMethod: 'STRAIGHT_LINE',
          corridorLabel: 'NEAR_DESTINATION',
          sourceType: 'EXTERNAL_PROVIDER',
          sourceLabel: 'External Listing · OpenStreetMap',
          attribution: item.attribution,
          verificationStatus: 'UNVERIFIED',
          publicPhone: item.publicPhone,
          websiteUrl: item.websiteUrl,
          openingHoursText: item.openingHoursText,
          primaryImage: null,
          isLinkedToDestination: false,
        }));
    }

    const merged = deduplicateNearbyServices(curatedItems, externalItems).slice(0, 60);
    return {
      items: merged,
      sourceStatus: externalStatus,
      searchPoint,
      radiusMeters,
    };
  }

  public async findAlongRoute(
    dto: AlongRouteNearbyServicesDto,
  ): Promise<NearbyServicesResponseDto> {
    const lang: SupportedLanguage = dto.lang ?? 'en';
    const bufferMeters = dto.bufferMeters ?? 3000;
    const source = dto.source ?? 'all';
    const coordinates = dto.coordinates;

    for (const pair of coordinates) {
      if (
        !Array.isArray(pair) ||
        pair.length !== 2 ||
        typeof pair[0] !== 'number' ||
        typeof pair[1] !== 'number' ||
        pair[0] < -180 ||
        pair[0] > 180 ||
        pair[1] < -90 ||
        pair[1] > 90
      ) {
        throw new BadRequestException(
          'All route coordinates must be valid [longitude, latitude] pairs.',
        );
      }
    }

    const midpoint = coordinates[Math.floor(coordinates.length / 2)]!;
    const searchPoint: GeoPoint = { longitude: midpoint[0], latitude: midpoint[1] };

    const curatedItems =
      source === 'external'
        ? []
        : await this.queryCuratedAlongLine(coordinates, bufferMeters, lang, dto.categories);

    let externalStatus: NearbyServicesResponseDto['sourceStatus'] = {
      externalProvider: source === 'curated' ? 'unavailable' : 'available',
      externalProviderName: 'OpenStreetMap Overpass',
      curatedStatus: 'available',
      notice: null,
      attribution: null,
    };
    let externalItems: NearbyServiceItemDto[] = [];

    if (source !== 'curated') {
      const samplePoints = sampleRouteCorridorPoints(coordinates, 3);
      const extResult = await this.placesProvider.searchNearbyPlaces({
        points: samplePoints,
        radiusMeters: Math.min(bufferMeters, 5000),
        categories: dto.categories,
      });

      externalStatus = {
        externalProvider: extResult.status,
        externalProviderName: extResult.providerName,
        curatedStatus: 'available',
        notice: extResult.notice,
        attribution: extResult.attribution,
      };

      externalItems = extResult.items
        .map((item) => {
          const dist = pointToPolylineMeters(
            { latitude: item.latitude, longitude: item.longitude },
            coordinates,
          );
          return { item, dist };
        })
        .filter(({ dist }) => dist <= bufferMeters)
        .map(({ item, dist }) => ({
          id: item.providerPlaceId,
          slug: null,
          providerPlaceId: item.providerPlaceId,
          name: item.name,
          category: item.category,
          shortDescription: null,
          address: item.address,
          district: item.district,
          latitude: item.latitude,
          longitude: item.longitude,
          distanceMeters: dist,
          distanceMethod: 'STRAIGHT_LINE',
          corridorLabel: 'ALONG_ROUTE',
          sourceType: 'EXTERNAL_PROVIDER',
          sourceLabel: 'External Listing · OpenStreetMap',
          attribution: item.attribution,
          verificationStatus: 'UNVERIFIED',
          publicPhone: item.publicPhone,
          websiteUrl: item.websiteUrl,
          openingHoursText: item.openingHoursText,
          primaryImage: null,
          isLinkedToDestination: false,
        }));
    }

    const merged = deduplicateNearbyServices(curatedItems, externalItems).slice(0, 60);
    return {
      items: merged,
      sourceStatus: externalStatus,
      searchPoint,
      radiusMeters: bufferMeters,
    };
  }

  public async createReport(
    nearbyPlaceId: string,
    dto: CreateNearbyPlaceReportDto,
    reporterUserId?: string,
  ): Promise<{ id: string; status: 'PENDING' }> {
    const place = await this.prisma.nearbyPlace.findFirst({
      where: {
        id: nearbyPlaceId,
        moderationStatus: ModerationStatus.APPROVED,
        operationalStatus: OperationalStatus.ACTIVE,
        visibility: VisibilityStatus.PUBLIC,
      },
      select: { id: true },
    });

    if (!place) {
      throw new NotFoundException('Public nearby place not found');
    }

    const report = await this.prisma.nearbyPlaceReport.create({
      data: {
        id: randomUUID(),
        nearbyPlaceId: place.id,
        reporterUserId: reporterUserId ?? null,
        reason: dto.reason,
        comment: dto.comment,
        moderationState: ReviewModerationState.PENDING,
      },
      select: { id: true },
    });

    return { id: report.id, status: 'PENDING' };
  }

  private async queryCuratedNearPoint(
    point: GeoPoint,
    radiusMeters: number,
    options: {
      lang: SupportedLanguage;
      categories?: NearbyServiceCategory[];
      linkedDestinationId?: string;
      searchText?: string;
    },
  ): Promise<NearbyServiceItemDto[]> {
    const spatialRows = await this.prisma.$queryRaw<Array<{ id: string; dist_m: number }>>(
      Prisma.sql`
        SELECT "id",
               ROUND(ST_Distance("location", ST_SetSRID(ST_MakePoint(${point.longitude}, ${point.latitude}), 4326)::geography))::int AS "dist_m"
        FROM "nearby_places"
        WHERE "moderation_status" = 'APPROVED'
          AND "operational_status" = 'ACTIVE'
          AND "visibility" = 'PUBLIC'
          AND "location" IS NOT NULL
          AND ST_DWithin("location", ST_SetSRID(ST_MakePoint(${point.longitude}, ${point.latitude}), 4326)::geography, ${radiusMeters})
        ORDER BY "dist_m" ASC
        LIMIT 50
      `,
    );

    const distMap = new Map<string, number>();
    for (const r of spatialRows) {
      distMap.set(r.id, r.dist_m);
    }

    const rows = await this.prisma.nearbyPlace.findMany({
      where: {
        moderationStatus: ModerationStatus.APPROVED,
        operationalStatus: OperationalStatus.ACTIVE,
        visibility: VisibilityStatus.PUBLIC,
        ...(options.categories?.length ? { category: { in: options.categories } } : {}),
        AND: [
          ...(options.searchText
            ? [
                {
                  OR: [
                    { nameEn: { contains: options.searchText, mode: 'insensitive' as const } },
                    { nameSi: { contains: options.searchText, mode: 'insensitive' as const } },
                    { districtEn: { contains: options.searchText, mode: 'insensitive' as const } },
                  ],
                },
              ]
            : []),
          {
            OR: [
              { id: { in: spatialRows.map((r) => r.id) } },
              ...(options.linkedDestinationId
                ? [{ destinationLinks: { some: { destinationId: options.linkedDestinationId } } }]
                : []),
            ],
          },
        ],
      },
      include: {
        destinationLinks: options.linkedDestinationId
          ? { where: { destinationId: options.linkedDestinationId }, select: { id: true } }
          : false,
        media: {
          where: { moderationStatus: ModerationStatus.APPROVED },
          orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }],
        },
      },
      take: 50,
    });

    return rows.map((row) => {
      const distanceMeters =
        distMap.get(row.id) ??
        haversineMeters(point, { latitude: row.latitude, longitude: row.longitude });
      const isLinked = Array.isArray(row.destinationLinks) && row.destinationLinks.length > 0;
      return {
        id: row.id,
        slug: row.slug,
        providerPlaceId: null,
        name: options.lang === 'si' ? row.nameSi : row.nameEn,
        category: row.category,
        shortDescription:
          options.lang === 'si' ? (row.shortDescSi ?? row.shortDescEn) : row.shortDescEn,
        address: options.lang === 'si' ? (row.addressSi ?? row.addressEn) : row.addressEn,
        district: options.lang === 'si' ? row.districtSi : row.districtEn,
        latitude: row.latitude,
        longitude: row.longitude,
        distanceMeters,
        distanceMethod: 'STRAIGHT_LINE',
        corridorLabel: 'NEAR_DESTINATION',
        sourceType: row.sourceType,
        sourceLabel: row.sourceType === 'PLATFORM_CURATED' ? 'Platform-Curated' : 'Admin-Submitted',
        attribution: row.sourceName,
        verificationStatus: row.verificationStatus,
        publicPhone: row.publicPhone,
        websiteUrl: row.websiteUrl,
        openingHoursText: row.openingHoursText,
        primaryImage: pickPrimaryPublicMedia(row.media, options.lang),
        isLinkedToDestination: isLinked,
      };
    });
  }

  private async queryCuratedAlongLine(
    coordinates: Array<[number, number]>,
    bufferMeters: number,
    lang: SupportedLanguage,
    categories?: NearbyServiceCategory[],
  ): Promise<NearbyServiceItemDto[]> {
    const wkt = `SRID=4326;LINESTRING(${coordinates.map(([lng, lat]) => `${lng} ${lat}`).join(', ')})`;
    const spatialRows = await this.prisma.$queryRaw<Array<{ id: string; dist_m: number }>>(
      Prisma.sql`
        SELECT "id",
               ROUND(ST_Distance("location", ST_GeogFromText(${wkt})))::int AS "dist_m"
        FROM "nearby_places"
        WHERE "moderation_status" = 'APPROVED'
          AND "operational_status" = 'ACTIVE'
          AND "visibility" = 'PUBLIC'
          AND "location" IS NOT NULL
          AND ST_DWithin("location", ST_GeogFromText(${wkt}), ${bufferMeters})
        ORDER BY "dist_m" ASC
        LIMIT 50
      `,
    );

    if (spatialRows.length === 0) return [];
    const distMap = new Map(spatialRows.map((r) => [r.id, r.dist_m]));

    const rows = await this.prisma.nearbyPlace.findMany({
      where: {
        id: { in: spatialRows.map((r) => r.id) },
        moderationStatus: ModerationStatus.APPROVED,
        operationalStatus: OperationalStatus.ACTIVE,
        visibility: VisibilityStatus.PUBLIC,
        ...(categories?.length ? { category: { in: categories } } : {}),
      },
      include: {
        media: {
          where: { moderationStatus: ModerationStatus.APPROVED },
          orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }],
        },
      },
      take: 50,
    });

    return rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      providerPlaceId: null,
      name: lang === 'si' ? row.nameSi : row.nameEn,
      category: row.category,
      shortDescription: lang === 'si' ? (row.shortDescSi ?? row.shortDescEn) : row.shortDescEn,
      address: lang === 'si' ? (row.addressSi ?? row.addressEn) : row.addressEn,
      district: lang === 'si' ? row.districtSi : row.districtEn,
      latitude: row.latitude,
      longitude: row.longitude,
      distanceMeters: distMap.get(row.id) ?? null,
      distanceMethod: 'STRAIGHT_LINE',
      corridorLabel: 'ALONG_ROUTE',
      sourceType: row.sourceType,
      sourceLabel: row.sourceType === 'PLATFORM_CURATED' ? 'Platform-Curated' : 'Admin-Submitted',
      attribution: row.sourceName,
      verificationStatus: row.verificationStatus,
      publicPhone: row.publicPhone,
      websiteUrl: row.websiteUrl,
      openingHoursText: row.openingHoursText,
      primaryImage: pickPrimaryPublicMedia(row.media, lang),
      isLinkedToDestination: false,
    }));
  }
}
