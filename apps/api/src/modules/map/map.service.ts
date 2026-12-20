import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import {
  DestinationKind,
  ModerationStatus,
  OperationalStatus,
  Prisma,
  VisibilityStatus,
} from '@prisma/client';
import type {
  MapLocationItemDto,
  MapLocationsResponseDto,
  MapMarkerDto,
  MapRouteResponseDto,
  SupportedLanguage,
} from '@sl-travel/shared-types';
import { PrismaService } from '@/database/prisma.service';
import { MAP_PROVIDER_TOKEN, type MapProvider } from '@/integrations/maps/maps.interface';
import type { MapPreviewQueryDto } from '@/modules/map/dto/map-preview-query.dto';
import type { MapDirectionsQueryDto, MapLocationsQueryDto } from '@/modules/map/dto/map-screen.dto';
import { pickPrimaryPublicMedia } from '@/modules/media/media.mapper';

function generalizeCoord(value: number): number {
  return Math.round(value * 100) / 100;
}

@Injectable()
export class MapService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(MAP_PROVIDER_TOKEN) private readonly mapProvider: MapProvider,
  ) {}

  public async getPreview(query: MapPreviewQueryDto): Promise<{
    markers: MapMarkerDto[];
    totalReturned: number;
    mapboxConfigured: boolean;
  }> {
    const lang: SupportedLanguage = query.lang ?? 'en';
    const category = query.category ?? 'all';
    const limit = Math.min(15, Math.max(1, query.limit ?? 15));

    const bounds = this.validateBounds(query);

    let boundedDestinationIds: string[] | null = null;
    let boundedCampingIds: string[] | null = null;

    if (bounds) {
      const [destRows, campRows] = await Promise.all([
        this.prisma.$queryRaw<Array<{ id: string }>>(Prisma.sql`
          SELECT "id"
          FROM "destinations"
          WHERE "moderation_status" = 'APPROVED'
            AND "operational_status" = 'ACTIVE'
            AND "visibility" = 'PUBLIC'
            AND "location" IS NOT NULL
            AND ST_Intersects(
              "location",
              ST_MakeEnvelope(${bounds.minLng}, ${bounds.minLat}, ${bounds.maxLng}, ${bounds.maxLat}, 4326)::geography
            )
          LIMIT 30
        `),
        this.prisma.$queryRaw<Array<{ id: string }>>(Prisma.sql`
          SELECT "id"
          FROM "camping_sites"
          WHERE "moderation_status" = 'APPROVED'
            AND "operational_status" = 'ACTIVE'
            AND "visibility" = 'PUBLIC'
            AND "location" IS NOT NULL
            AND ST_Intersects(
              "location",
              ST_MakeEnvelope(${bounds.minLng}, ${bounds.minLat}, ${bounds.maxLng}, ${bounds.maxLat}, 4326)::geography
            )
          LIMIT 30
        `),
      ]);
      boundedDestinationIds = destRows.map((r) => r.id);
      boundedCampingIds = campRows.map((r) => r.id);
    }

    const markers: MapMarkerDto[] = [];

    if (category === 'all' || category === 'destination' || category === 'attraction') {
      const kindFilter =
        category === 'destination'
          ? DestinationKind.DESTINATION
          : category === 'attraction'
            ? DestinationKind.ATTRACTION
            : undefined;

      const destinations = await this.prisma.destination.findMany({
        where: {
          moderationStatus: ModerationStatus.APPROVED,
          operationalStatus: OperationalStatus.ACTIVE,
          visibility: VisibilityStatus.PUBLIC,
          ...(bounds ? { id: { in: boundedDestinationIds ?? [] } } : { isMapFeatured: true }),
          ...(kindFilter ? { kind: kindFilter } : {}),
        },
        orderBy: [{ isFeatured: 'desc' }, { featuredOrder: 'asc' }, { nameEn: 'asc' }],
        take: limit,
        include: {
          media: {
            where: { moderationStatus: ModerationStatus.APPROVED },
            orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }],
          },
        },
      });

      for (const dest of destinations) {
        markers.push({
          id: dest.id,
          slug: dest.slug,
          type: dest.kind === DestinationKind.ATTRACTION ? 'attraction' : 'destination',
          name: lang === 'si' ? dest.nameSi : dest.nameEn,
          district: lang === 'si' ? dest.districtSi : dest.districtEn,
          shortDescription: lang === 'si' ? dest.shortDescSi : dest.shortDescEn,
          visitingGuidance:
            lang === 'si'
              ? (dest.visitingGuidanceSi ?? dest.visitingGuidanceEn)
              : dest.visitingGuidanceEn,
          latitude:
            dest.coordinatePrecision === 'APPROXIMATE'
              ? generalizeCoord(dest.latitude)
              : dest.latitude,
          longitude:
            dest.coordinatePrecision === 'APPROXIMATE'
              ? generalizeCoord(dest.longitude)
              : dest.longitude,
          coordinatePrecision: dest.coordinatePrecision,
          verificationStatus: dest.verificationStatus,
          primaryImage: pickPrimaryPublicMedia(dest.media, lang),
          detailRoute: `/destinations/${encodeURIComponent(dest.slug)}`,
        });
      }
    }

    if (category === 'all' || category === 'camping_site') {
      const campingSites = await this.prisma.campingSite.findMany({
        where: {
          moderationStatus: ModerationStatus.APPROVED,
          operationalStatus: OperationalStatus.ACTIVE,
          visibility: VisibilityStatus.PUBLIC,
          latitude: { not: null },
          longitude: { not: null },
          ...(bounds ? { id: { in: boundedCampingIds ?? [] } } : { isMapFeatured: true }),
        },
        orderBy: [{ isFeatured: 'desc' }, { featuredOrder: 'asc' }, { nameEn: 'asc' }],
        take: limit,
        include: {
          media: {
            where: { moderationStatus: ModerationStatus.APPROVED },
            orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }],
          },
        },
      });

      for (const site of campingSites) {
        if (site.latitude === null || site.longitude === null) {
          continue;
        }
        const shouldGeneralize =
          site.suppressExactCoords || site.coordinatePrecision === 'APPROXIMATE';

        markers.push({
          id: site.id,
          slug: site.slug,
          type: 'camping_site',
          name: lang === 'si' ? site.nameSi : site.nameEn,
          district: lang === 'si' ? site.districtSi : site.districtEn,
          shortDescription: lang === 'si' ? site.shortDescSi : site.shortDescEn,
          visitingGuidance:
            lang === 'si' ? (site.permitSummarySi ?? site.permitSummaryEn) : site.permitSummaryEn,
          latitude: shouldGeneralize ? generalizeCoord(site.latitude) : site.latitude,
          longitude: shouldGeneralize ? generalizeCoord(site.longitude) : site.longitude,
          coordinatePrecision: shouldGeneralize ? 'APPROXIMATE' : 'EXACT_PUBLIC',
          verificationStatus: site.verificationStatus,
          primaryImage: pickPrimaryPublicMedia(site.media, lang),
          detailRoute: `/camping?site=${site.slug}`,
        });
      }
    }

    const bounded = markers.slice(0, limit);
    return {
      markers: bounded,
      totalReturned: bounded.length,
      mapboxConfigured: this.mapProvider.isConfigured(),
    };
  }

  public async searchLocations(query: MapLocationsQueryDto): Promise<MapLocationsResponseDto> {
    const lang: SupportedLanguage = query.lang ?? 'en';
    const type = query.type ?? 'all';
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 60));
    const bounds = this.validateBounds(query);
    const q = query.q?.trim().normalize('NFC');

    let boundedDestIds: string[] | null = null;
    let boundedCampIds: string[] | null = null;

    if (bounds) {
      const [destRows, campRows] = await Promise.all([
        this.prisma.$queryRaw<Array<{ id: string }>>(Prisma.sql`
          SELECT "id"
          FROM "destinations"
          WHERE "moderation_status" = 'APPROVED'
            AND "operational_status" = 'ACTIVE'
            AND "visibility" = 'PUBLIC'
            AND "location" IS NOT NULL
            AND ST_Intersects(
              "location",
              ST_MakeEnvelope(${bounds.minLng}, ${bounds.minLat}, ${bounds.maxLng}, ${bounds.maxLat}, 4326)::geography
            )
          LIMIT 200
        `),
        this.prisma.$queryRaw<Array<{ id: string }>>(Prisma.sql`
          SELECT "id"
          FROM "camping_sites"
          WHERE "moderation_status" = 'APPROVED'
            AND "operational_status" = 'ACTIVE'
            AND "visibility" = 'PUBLIC'
            AND "location" IS NOT NULL
            AND ST_Intersects(
              "location",
              ST_MakeEnvelope(${bounds.minLng}, ${bounds.minLat}, ${bounds.maxLng}, ${bounds.maxLat}, 4326)::geography
            )
          LIMIT 200
        `),
      ]);
      boundedDestIds = destRows.map((r) => r.id);
      boundedCampIds = campRows.map((r) => r.id);
    }

    const items: MapLocationItemDto[] = [];
    const includeDestinations =
      (type === 'all' || type === 'destination' || type === 'attraction') &&
      !query.campingCategory &&
      !query.facility;
    const includeCamping =
      (type === 'all' || type === 'camping_site') && !query.categorySlug && !query.province;

    if (includeDestinations) {
      const kindFilter =
        type === 'destination'
          ? DestinationKind.DESTINATION
          : type === 'attraction'
            ? DestinationKind.ATTRACTION
            : undefined;

      const destinations = await this.prisma.destination.findMany({
        where: {
          moderationStatus: ModerationStatus.APPROVED,
          operationalStatus: OperationalStatus.ACTIVE,
          visibility: VisibilityStatus.PUBLIC,
          ...(boundedDestIds ? { id: { in: boundedDestIds } } : {}),
          ...(kindFilter ? { kind: kindFilter } : {}),
          ...(query.district ? { districtEn: query.district } : {}),
          ...(query.province ? { provinceEn: query.province } : {}),
          ...(query.verificationStatus ? { verificationStatus: query.verificationStatus } : {}),
          ...(query.categorySlug ? { category: { slug: query.categorySlug, isActive: true } } : {}),
          ...(q
            ? {
                OR: [
                  { nameEn: { contains: q, mode: 'insensitive' } },
                  { nameSi: { contains: q, mode: 'insensitive' } },
                  { districtEn: { contains: q, mode: 'insensitive' } },
                  { districtSi: { contains: q, mode: 'insensitive' } },
                  { provinceEn: { contains: q, mode: 'insensitive' } },
                  { shortDescEn: { contains: q, mode: 'insensitive' } },
                ],
              }
            : {}),
        },
        orderBy: [{ isFeatured: 'desc' }, { featuredOrder: 'asc' }, { nameEn: 'asc' }],
        take: 100,
        include: {
          category: { select: { slug: true, nameEn: true, nameSi: true, isActive: true } },
          media: {
            where: { moderationStatus: ModerationStatus.APPROVED },
            orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }],
          },
        },
      });

      for (const dest of destinations) {
        const activeCategory = dest.category?.isActive ? dest.category : null;
        items.push({
          id: dest.id,
          slug: dest.slug,
          type: dest.kind === DestinationKind.ATTRACTION ? 'attraction' : 'destination',
          name: lang === 'si' ? dest.nameSi : dest.nameEn,
          district: lang === 'si' ? dest.districtSi : dest.districtEn,
          province: dest.provinceEn,
          categorySlug: activeCategory?.slug ?? null,
          categoryName: activeCategory
            ? lang === 'si'
              ? activeCategory.nameSi
              : activeCategory.nameEn
            : null,
          campingCategory: null,
          facilities: [],
          shortDescription: lang === 'si' ? dest.shortDescSi : dest.shortDescEn,
          visitingGuidance:
            lang === 'si'
              ? (dest.visitingGuidanceSi ?? dest.visitingGuidanceEn)
              : dest.visitingGuidanceEn,
          latitude:
            dest.coordinatePrecision === 'APPROXIMATE'
              ? generalizeCoord(dest.latitude)
              : dest.latitude,
          longitude:
            dest.coordinatePrecision === 'APPROXIMATE'
              ? generalizeCoord(dest.longitude)
              : dest.longitude,
          coordinatePrecision: dest.coordinatePrecision,
          verificationStatus: dest.verificationStatus,
          sourceName: dest.sourceName,
          primaryImage: pickPrimaryPublicMedia(dest.media, lang),
          detailRoute: `/destinations/${encodeURIComponent(dest.slug)}`,
        });
      }
    }

    if (includeCamping) {
      const campingSites = await this.prisma.campingSite.findMany({
        where: {
          moderationStatus: ModerationStatus.APPROVED,
          operationalStatus: OperationalStatus.ACTIVE,
          visibility: VisibilityStatus.PUBLIC,
          latitude: { not: null },
          longitude: { not: null },
          ...(boundedCampIds ? { id: { in: boundedCampIds } } : {}),
          ...(query.district ? { districtEn: query.district } : {}),
          ...(query.verificationStatus ? { verificationStatus: query.verificationStatus } : {}),
          ...(query.campingCategory ? { campingCategory: query.campingCategory } : {}),
          ...(query.facility ? { facilities: { has: query.facility } } : {}),
          ...(q
            ? {
                OR: [
                  { nameEn: { contains: q, mode: 'insensitive' } },
                  { nameSi: { contains: q, mode: 'insensitive' } },
                  { areaEn: { contains: q, mode: 'insensitive' } },
                  { areaSi: { contains: q, mode: 'insensitive' } },
                  { districtEn: { contains: q, mode: 'insensitive' } },
                  { districtSi: { contains: q, mode: 'insensitive' } },
                ],
              }
            : {}),
        },
        orderBy: [{ isFeatured: 'desc' }, { featuredOrder: 'asc' }, { nameEn: 'asc' }],
        take: 100,
        include: {
          media: {
            where: { moderationStatus: ModerationStatus.APPROVED },
            orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }],
          },
        },
      });

      for (const site of campingSites) {
        if (site.latitude === null || site.longitude === null) continue;
        const shouldGeneralize =
          site.suppressExactCoords || site.coordinatePrecision === 'APPROXIMATE';

        items.push({
          id: site.id,
          slug: site.slug,
          type: 'camping_site',
          name: lang === 'si' ? site.nameSi : site.nameEn,
          district: lang === 'si' ? site.districtSi : site.districtEn,
          province: null,
          categorySlug: null,
          categoryName: null,
          campingCategory: site.campingCategory,
          facilities: site.facilities,
          shortDescription: lang === 'si' ? site.shortDescSi : site.shortDescEn,
          visitingGuidance:
            lang === 'si' ? (site.permitSummarySi ?? site.permitSummaryEn) : site.permitSummaryEn,
          latitude: shouldGeneralize ? generalizeCoord(site.latitude) : site.latitude,
          longitude: shouldGeneralize ? generalizeCoord(site.longitude) : site.longitude,
          coordinatePrecision: shouldGeneralize ? 'APPROXIMATE' : 'EXACT_PUBLIC',
          verificationStatus: site.verificationStatus,
          sourceName: site.sourceName,
          primaryImage: pickPrimaryPublicMedia(site.media, lang),
          detailRoute: `/camping?site=${site.slug}`,
        });
      }
    }

    const totalItems = items.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / limit));
    const safePage = Math.min(page, totalPages);
    const pagedItems = items.slice((safePage - 1) * limit, safePage * limit);

    const [destMeta, campMeta, categories] = await Promise.all([
      this.prisma.destination.findMany({
        where: {
          moderationStatus: ModerationStatus.APPROVED,
          operationalStatus: OperationalStatus.ACTIVE,
          visibility: VisibilityStatus.PUBLIC,
        },
        select: { districtEn: true, districtSi: true, provinceEn: true },
        distinct: ['districtEn', 'provinceEn'],
        take: 100,
      }),
      this.prisma.campingSite.findMany({
        where: {
          moderationStatus: ModerationStatus.APPROVED,
          operationalStatus: OperationalStatus.ACTIVE,
          visibility: VisibilityStatus.PUBLIC,
        },
        select: { districtEn: true, districtSi: true, facilities: true },
        take: 100,
      }),
      this.prisma.category.findMany({
        where: { isActive: true },
        orderBy: { displayOrder: 'asc' },
        select: { slug: true, nameEn: true, nameSi: true },
      }),
    ]);

    const districtMap = new Map<string, string>();
    const provinceSet = new Set<string>();
    const facilitySet = new Set<string>();

    for (const d of destMeta) {
      districtMap.set(d.districtEn, lang === 'si' ? d.districtSi : d.districtEn);
      if (d.provinceEn) provinceSet.add(d.provinceEn);
    }
    for (const c of campMeta) {
      if (!districtMap.has(c.districtEn)) {
        districtMap.set(c.districtEn, lang === 'si' ? c.districtSi : c.districtEn);
      }
      for (const f of c.facilities) {
        if (f) facilitySet.add(f);
      }
    }

    return {
      items: pagedItems,
      pagination: {
        page: safePage,
        limit,
        totalItems,
        totalPages,
      },
      districts: Array.from(districtMap.entries())
        .map(([value, label]) => ({ value, label }))
        .sort((a, b) => a.label.localeCompare(b.label)),
      provinces: Array.from(provinceSet).sort(),
      categories: categories.map((c) => ({
        slug: c.slug,
        name: lang === 'si' ? c.nameSi : c.nameEn,
      })),
      facilities: Array.from(facilitySet).sort(),
      mapboxConfigured: this.mapProvider.isConfigured(),
    };
  }

  public async getDirections(query: MapDirectionsQueryDto): Promise<MapRouteResponseDto> {
    return this.mapProvider.fetchDirections(
      { latitude: query.originLat, longitude: query.originLng },
      { latitude: query.destLat, longitude: query.destLng },
      query.mode ?? 'driving',
    );
  }

  private validateBounds(query: {
    minLat?: number;
    maxLat?: number;
    minLng?: number;
    maxLng?: number;
  }): { minLat: number; maxLat: number; minLng: number; maxLng: number } | null {
    const provided = [query.minLat, query.maxLat, query.minLng, query.maxLng].filter(
      (v) => v !== undefined,
    );
    if (provided.length === 0) {
      return null;
    }
    if (provided.length !== 4) {
      throw new BadRequestException(
        'minLat, maxLat, minLng, and maxLng must all be provided together',
      );
    }

    const minLat = query.minLat!;
    const maxLat = query.maxLat!;
    const minLng = query.minLng!;
    const maxLng = query.maxLng!;

    if (minLat >= maxLat || minLng >= maxLng) {
      throw new BadRequestException('Invalid map bounds: min coordinates must be less than max');
    }

    return { minLat, maxLat, minLng, maxLng };
  }
}
