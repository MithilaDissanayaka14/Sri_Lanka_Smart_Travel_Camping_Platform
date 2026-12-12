import { Injectable } from '@nestjs/common';
import { ModerationStatus, OperationalStatus, VisibilityStatus } from '@prisma/client';
import type { CategoryItemDto, SupportedLanguage } from '@sl-travel/shared-types';
import { PrismaService } from '@/database/prisma.service';

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  public async findActiveCategories(lang: SupportedLanguage): Promise<CategoryItemDto[]> {
    const [categories, publicCampingCount] = await Promise.all([
      this.prisma.category.findMany({
        where: { isActive: true },
        orderBy: { displayOrder: 'asc' },
        include: {
          _count: {
            select: {
              destinations: {
                where: {
                  moderationStatus: ModerationStatus.APPROVED,
                  operationalStatus: OperationalStatus.ACTIVE,
                  visibility: VisibilityStatus.PUBLIC,
                },
              },
            },
          },
        },
      }),
      this.prisma.campingSite.count({
        where: {
          moderationStatus: ModerationStatus.APPROVED,
          operationalStatus: OperationalStatus.ACTIVE,
          visibility: VisibilityStatus.PUBLIC,
        },
      }),
    ]);

    return categories.map((cat) => ({
      id: cat.id,
      slug: cat.slug,
      name: lang === 'si' ? cat.nameSi : cat.nameEn,
      description: lang === 'si' ? cat.descriptionSi : cat.descriptionEn,
      iconKey: cat.iconKey,
      targetRoute: cat.targetRoute,
      itemCount: cat.slug === 'camping' ? publicCampingCount : cat._count.destinations,
    }));
  }
}

