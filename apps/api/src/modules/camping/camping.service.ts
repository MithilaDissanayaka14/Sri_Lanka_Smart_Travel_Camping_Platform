import { Injectable, NotFoundException } from '@nestjs/common';
import {
  type CampingCategory,
  ModerationStatus,
  OperationalStatus,
  VisibilityStatus,
} from '@prisma/client';
import type {
  CampingSiteCardDto,
  PublicMediaSummary,
  SupportedLanguage,
} from '@sl-travel/shared-types';
import { PrismaService } from '@/database/prisma.service';
import { mapPublicMediaGallery, pickPrimaryPublicMedia } from '@/modules/media/media.mapper';

@Injectable()
export class CampingService {
  constructor(private readonly prisma: PrismaService) {}

  public async findFeaturedCampingSites(
    lang: SupportedLanguage,
    category?: CampingCategory,
    limit = 4,
  ): Promise<CampingSiteCardDto[]> {
    const boundedLimit = Math.min(12, Math.max(1, limit));

    const records = await this.prisma.campingSite.findMany({
      where: {
        moderationStatus: ModerationStatus.APPROVED,
        operationalStatus: OperationalStatus.ACTIVE,
        visibility: VisibilityStatus.PUBLIC,
        ...(category ? { campingCategory: category } : { isFeatured: true }),
      },
      orderBy: [{ featuredOrder: 'asc' }, { nameEn: 'asc' }],
      take: boundedLimit,
      include: {
        media: {
          where: { moderationStatus: ModerationStatus.APPROVED },
          orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }],
        },
      },
    });

    return records.map((site) => {
      const numericPrice = site.priceAmount !== null ? Number(site.priceAmount) : null;
      const fallbackNote =
        lang === 'si'
          ? (site.priceNoteSi ?? site.priceNoteEn ?? 'මිල සත්‍යාපනය කර නැත')
          : (site.priceNoteEn ?? 'Price not verified');

      const priceDisplay =
        numericPrice !== null && site.priceCurrency
          ? `${site.priceCurrency} ${numericPrice.toLocaleString('en-US')}`
          : fallbackNote;

      return {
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
        priceAmount: numericPrice,
        priceCurrency: site.priceCurrency,
        priceDisplay,
        facilities: site.facilities,
        verificationStatus: site.verificationStatus,
        sourceName: site.sourceName,
        lastVerifiedAt: site.lastVerifiedAt ? site.lastVerifiedAt.toISOString() : null,
        primaryImage: pickPrimaryPublicMedia(site.media, lang),
        detailRoute: `/camping?site=${site.slug}`,
      };
    });
  }

  public async findPublicMediaGalleryBySlug(
    slug: string,
    lang: SupportedLanguage,
  ): Promise<PublicMediaSummary[]> {
    const site = await this.prisma.campingSite.findFirst({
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

    if (!site) {
      throw new NotFoundException('Camping site not found');
    }

    return mapPublicMediaGallery(site.media, lang);
  }
}
