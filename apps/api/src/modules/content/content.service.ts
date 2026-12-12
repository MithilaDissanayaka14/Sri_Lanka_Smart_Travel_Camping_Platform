import { Injectable } from '@nestjs/common';
import type { ResponsibleTourismTipDto, SupportedLanguage } from '@sl-travel/shared-types';
import { PrismaService } from '@/database/prisma.service';

@Injectable()
export class ContentService {
  constructor(private readonly prisma: PrismaService) {}

  public async findActiveTips(lang: SupportedLanguage): Promise<ResponsibleTourismTipDto[]> {
    const tips = await this.prisma.responsibleTourismTip.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: 'asc' },
    });

    return tips.map((tip) => ({
      id: tip.id,
      slug: tip.slug,
      title: lang === 'si' ? tip.titleSi : tip.titleEn,
      summary: lang === 'si' ? tip.summarySi : tip.summaryEn,
      category: tip.category,
      iconKey: tip.iconKey,
      targetRoute: tip.targetRoute,
      sourceName: tip.sourceName,
    }));
  }
}

