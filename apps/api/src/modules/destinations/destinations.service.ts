import { Injectable, NotFoundException } from '@nestjs/common';
import { ModerationStatus, OperationalStatus, VisibilityStatus } from '@prisma/client';
import type {
  DestinationCardDto,
  DestinationDetailsDto,
  PublicMediaSummary,
  SupportedLanguage,
} from '@sl-travel/shared-types';
import { PrismaService } from '@/database/prisma.service';
import { mapPublicMediaGallery, pickPrimaryPublicMedia } from '@/modules/media/media.mapper';

@Injectable()
export class DestinationsService {
  constructor(private readonly prisma: PrismaService) {}

  public async findPublicDetails(
    slug: string,
    lang: SupportedLanguage,
  ): Promise<DestinationDetailsDto> {
    // Match the public directory policy. No hidden coordinates are fetched.
    if (!slug || slug.length > 120 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      throw new NotFoundException('Destination not found');
    }
    const dest = await this.prisma.destination.findFirst({
      where: {
        slug,
        moderationStatus: 'APPROVED',
        operationalStatus: 'ACTIVE',
        visibility: 'PUBLIC',
      },
      select: {
        id: true,
        slug: true,
        nameEn: true,
        nameSi: true,
        districtEn: true,
        districtSi: true,
        provinceEn: true,
        shortDescEn: true,
        shortDescSi: true,
        kind: true,
        verificationStatus: true,
        sourceName: true,
        sourceUrl: true,
        lastVerifiedAt: true,
        updatedAt: true,
        visitingGuidanceEn: true,
        visitingGuidanceSi: true,
        category: { select: { slug: true, nameEn: true, nameSi: true, isActive: true } },
        media: {
          where: { moderationStatus: 'APPROVED', resourceType: 'IMAGE', entityType: 'DESTINATION' },
          orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }, { id: 'asc' }],
          take: 24,
        },
      },
    });
    if (!dest) throw new NotFoundException('Destination not found');
    const media = dest.media.filter(
      (asset) =>
        asset.entityId === dest.id &&
        asset.destinationId === dest.id &&
        asset.entityType === 'DESTINATION',
    );
    const category = dest.category?.isActive ? dest.category : null;
    let sourceUrl: string | null = null;
    try {
      const url = new URL(dest.sourceUrl ?? '');
      if (['http:', 'https:'].includes(url.protocol) && !url.username && !url.password)
        sourceUrl = url.href;
    } catch {
      /* Missing/invalid source links are omitted, never repaired with guessed URLs. */
    }
    return {
      id: dest.id,
      slug: dest.slug,
      name: lang === 'si' ? dest.nameSi : dest.nameEn,
      district: lang === 'si' ? dest.districtSi : dest.districtEn,
      province: dest.provinceEn,
      shortDescription: lang === 'si' ? dest.shortDescSi : dest.shortDescEn,
      kind: dest.kind,
      categorySlug: category?.slug ?? null,
      categoryName: category ? (lang === 'si' ? category.nameSi : category.nameEn) : null,
      verificationStatus: dest.verificationStatus,
      sourceName: dest.sourceName,
      sourceUrl,
      lastVerifiedAt: dest.lastVerifiedAt?.toISOString() ?? null,
      updatedAt: dest.updatedAt.toISOString(),
      visitingGuidance:
        lang === 'si'
          ? (dest.visitingGuidanceSi ?? dest.visitingGuidanceEn)
          : dest.visitingGuidanceEn,
      primaryImage: pickPrimaryPublicMedia(media, lang),
      gallery: mapPublicMediaGallery(media, lang),
      detailRoute: `/destinations/${encodeURIComponent(dest.slug)}`,
    };
  }

  public async findPopularDestinations(
    lang: SupportedLanguage,
    limit = 4,
  ): Promise<DestinationCardDto[]> {
    const boundedLimit = Math.min(12, Math.max(1, limit));

    const records = await this.prisma.destination.findMany({
      where: {
        moderationStatus: ModerationStatus.APPROVED,
        operationalStatus: OperationalStatus.ACTIVE,
        visibility: VisibilityStatus.PUBLIC,
        isFeatured: true,
      },
      orderBy: [{ featuredOrder: 'asc' }, { nameEn: 'asc' }],
      take: boundedLimit,
      include: {
        category: true,
        media: {
          where: {
            moderationStatus: ModerationStatus.APPROVED,
          },
          orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }],
        },
      },
    });

    return records.map((dest) => ({
      id: dest.id,
      slug: dest.slug,
      name: lang === 'si' ? dest.nameSi : dest.nameEn,
      district: lang === 'si' ? dest.districtSi : dest.districtEn,
      province: dest.provinceEn,
      shortDescription: lang === 'si' ? dest.shortDescSi : dest.shortDescEn,
      kind: dest.kind,
      categorySlug: dest.category?.slug ?? null,
      categoryName: dest.category
        ? lang === 'si'
          ? dest.category.nameSi
          : dest.category.nameEn
        : null,
      verificationStatus: dest.verificationStatus,
      sourceName: dest.sourceName,
      lastVerifiedAt: dest.lastVerifiedAt ? dest.lastVerifiedAt.toISOString() : null,
      visitingGuidance:
        lang === 'si'
          ? (dest.visitingGuidanceSi ?? dest.visitingGuidanceEn)
          : dest.visitingGuidanceEn,
      primaryImage: pickPrimaryPublicMedia(dest.media, lang),
      detailRoute: `/destinations/${encodeURIComponent(dest.slug)}`,
    }));
  }

  public async findPublicMediaGalleryBySlug(
    slug: string,
    lang: SupportedLanguage,
  ): Promise<PublicMediaSummary[]> {
    const dest = await this.prisma.destination.findFirst({
      where: {
        slug,
        moderationStatus: ModerationStatus.APPROVED,
        operationalStatus: OperationalStatus.ACTIVE,
        visibility: VisibilityStatus.PUBLIC,
      },
      include: {
        media: {
          where: {
            moderationStatus: ModerationStatus.APPROVED,
            resourceType: 'IMAGE',
            entityType: 'DESTINATION',
          },
          orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }, { id: 'asc' }],
          take: 24,
        },
      },
    });

    if (!dest) {
      throw new NotFoundException('Destination not found');
    }

    return mapPublicMediaGallery(
      dest.media.filter(
        (asset) =>
          asset.entityId === dest.id &&
          asset.destinationId === dest.id &&
          asset.entityType === 'DESTINATION',
      ),
      lang,
    );
  }
}
