import { Injectable, NotFoundException } from '@nestjs/common';
import { ModerationStatus, OperationalStatus, VisibilityStatus } from '@prisma/client';
import type {
  DestinationCardDto,
  PublicMediaSummary,
  SupportedLanguage,
} from '@sl-travel/shared-types';
import { PrismaService } from '@/database/prisma.service';
import { mapPublicMediaGallery, pickPrimaryPublicMedia } from '@/modules/media/media.mapper';

@Injectable()
export class DestinationsService {
  constructor(private readonly prisma: PrismaService) {}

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
      detailRoute: `/explore?place=${dest.slug}`,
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
          where: { moderationStatus: ModerationStatus.APPROVED },
          orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }],
        },
      },
    });

    if (!dest) {
      throw new NotFoundException('Destination not found');
    }

    return mapPublicMediaGallery(dest.media, lang);
  }
}
