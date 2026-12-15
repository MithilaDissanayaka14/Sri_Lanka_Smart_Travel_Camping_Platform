import { BadRequestException, Injectable } from '@nestjs/common';
import { CampingCategory, Prisma, VerificationStatus } from '@prisma/client';
import type {
  CampingFilterCatalogue,
  CampingListingItem,
  PaginatedResponse,
  SupportedLanguage,
} from '@sl-travel/shared-types';
import { PrismaService } from '@/database/prisma.service';
import { pickPrimaryPublicMedia } from '@/modules/media/media.mapper';
import { ListCampingQueryDto } from './dto/list-camping-query.dto';

export const PUBLIC_CAMPING = {
  moderationStatus: 'APPROVED',
  operationalStatus: 'ACTIVE',
  visibility: 'PUBLIC',
} as const;

@Injectable()
export class CampingListingService {
  constructor(private readonly prisma: PrismaService) {}

  async filters(lang: SupportedLanguage): Promise<CampingFilterCatalogue> {
    const [districts, facilities] = await Promise.all([
      this.prisma.campingSite.groupBy({
        by: ['districtEn', 'districtSi'],
        where: PUBLIC_CAMPING,
        orderBy: { districtEn: 'asc' },
        take: 100,
      }),
      this.prisma.$queryRaw<{ value: string }[]>(Prisma.sql`
        SELECT DISTINCT unnest("facilities") AS value FROM "camping_sites"
        WHERE "moderation_status" = 'APPROVED' AND "operational_status" = 'ACTIVE'
          AND "visibility" = 'PUBLIC' ORDER BY value LIMIT 500
      `),
    ]);
    return {
      districts: districts.map((d) => ({
        value: d.districtEn,
        label: lang === 'si' ? d.districtSi : d.districtEn,
      })),
      facilities: facilities.map((f) => f.value).filter(Boolean),
      types: Object.values(CampingCategory),
      statuses: Object.values(VerificationStatus),
    };
  }

  async list(query: ListCampingQueryDto): Promise<PaginatedResponse<CampingListingItem>> {
    const lang = query.lang ?? 'en';
    if (query.district?.length || query.facility?.length) {
      const catalogue = await this.filters(lang);
      if (
        query.district?.some((value) => !catalogue.districts.some((d) => d.value === value)) ||
        query.facility?.some((value) => !catalogue.facilities.includes(value))
      ) {
        throw new BadRequestException('Unknown public district or facility');
      }
    }
    const q = query.q?.trim().normalize('NFC');
    const where: Prisma.CampingSiteWhereInput = {
      ...PUBLIC_CAMPING,
      ...(q
        ? {
            OR: [
              'nameEn',
              'nameSi',
              'areaEn',
              'areaSi',
              'districtEn',
              'districtSi',
              'shortDescEn',
              'shortDescSi',
            ].map((field) => ({ [field]: { contains: q, mode: 'insensitive' } })),
          }
        : {}),
      ...(query.district?.length ? { districtEn: { in: query.district } } : {}),
      ...(query.type?.length ? { campingCategory: { in: query.type } } : {}),
      ...(query.status?.length ? { verificationStatus: { in: query.status } } : {}),
      ...(query.facility?.length ? { facilities: { hasEvery: query.facility } } : {}),
    };
    const page = query.page ?? 1,
      limit = query.limit ?? 12;
    const name = lang === 'si' ? 'nameSi' : 'nameEn';
    const orderBy: Prisma.CampingSiteOrderByWithRelationInput[] =
      query.sort === 'updated'
        ? [{ updatedAt: 'desc' }, { id: 'asc' }]
        : [{ [name]: query.sort === 'name-desc' ? 'desc' : 'asc' }, { id: 'asc' }];
    const [total, rows] = await this.prisma.$transaction(
      [
        this.prisma.campingSite.count({ where }),
        this.prisma.campingSite.findMany({
          where,
          orderBy,
          skip: (page - 1) * limit,
          take: limit,
          select: {
            id: true,
            slug: true,
            nameEn: true,
            nameSi: true,
            areaEn: true,
            areaSi: true,
            districtEn: true,
            districtSi: true,
            shortDescEn: true,
            shortDescSi: true,
            campingCategory: true,
            authorityName: true,
            permitRequired: true,
            permitSummaryEn: true,
            permitSummarySi: true,
            facilities: true,
            verificationStatus: true,
            sourceName: true,
            lastVerifiedAt: true,
            updatedAt: true,
            media: {
              where: {
                moderationStatus: 'APPROVED',
                resourceType: 'IMAGE',
                isPrimary: true,
                entityType: 'CAMPING_SITE',
              },
              orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
              take: 1,
            },
          },
        }),
      ],
      { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead },
    );
    const items = rows.map((site) => ({
      id: site.id,
      slug: site.slug,
      name: lang === 'si' ? site.nameSi : site.nameEn,
      area: lang === 'si' ? site.areaSi : site.areaEn,
      district: lang === 'si' ? site.districtSi : site.districtEn,
      shortDescription: lang === 'si' ? site.shortDescSi : site.shortDescEn,
      campingCategory: site.campingCategory,
      authorityName: site.authorityName,
      permitRequired: site.permitRequired,
      permitSummary:
        lang === 'si' ? (site.permitSummarySi ?? site.permitSummaryEn) : site.permitSummaryEn,
      facilities: site.facilities,
      verificationStatus: site.verificationStatus,
      sourceName: site.sourceName,
      lastVerifiedAt: site.lastVerifiedAt?.toISOString() ?? null,
      updatedAt: site.updatedAt.toISOString(),
      primaryImage: pickPrimaryPublicMedia(
        site.media.filter((m) => m.entityId === site.id && m.campingSiteId === site.id),
        lang,
      ),
      detailRoute: `/camping?site=${encodeURIComponent(site.slug)}`,
    }));
    return { items, total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) };
  }
}
