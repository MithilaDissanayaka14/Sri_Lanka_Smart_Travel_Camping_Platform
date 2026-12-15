import { Injectable } from '@nestjs/common';
import {
  DestinationKind,
  ModerationStatus,
  OperationalStatus,
  VisibilityStatus,
} from '@prisma/client';
import type { SearchSuggestionDto, SupportedLanguage } from '@sl-travel/shared-types';
import { PrismaService } from '@/database/prisma.service';
import type { SearchSuggestionsQueryDto } from '@/modules/search/dto/search-suggestions-query.dto';

function matchRank(name: string, query: string): number {
  const lowerName = name.toLowerCase();
  const lowerQuery = query.toLowerCase();
  if (lowerName === lowerQuery) return 0;
  if (lowerName.startsWith(lowerQuery)) return 1;
  return 2;
}

@Injectable()
export class SearchService {
  constructor(private readonly prisma: PrismaService) {}

  public async suggest(query: SearchSuggestionsQueryDto): Promise<SearchSuggestionDto[]> {
    const q = (query.q ?? '').trim();
    if (q.length < 2) {
      return [];
    }

    const lang: SupportedLanguage = query.lang ?? 'en';
    const type = query.type ?? 'all';
    const limit = Math.min(20, Math.max(1, query.limit ?? 8));

    const results: SearchSuggestionDto[] = [];

    if (type === 'all' || type === 'destination' || type === 'attraction') {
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
          ...(kindFilter ? { kind: kindFilter } : {}),
          OR: [
            { nameEn: { contains: q, mode: 'insensitive' } },
            { nameSi: { contains: q, mode: 'insensitive' } },
            { districtEn: { contains: q, mode: 'insensitive' } },
            { districtSi: { contains: q, mode: 'insensitive' } },
          ],
        },
        take: limit,
        orderBy: [{ isFeatured: 'desc' }, { nameEn: 'asc' }],
      });

      for (const dest of destinations) {
        results.push({
          id: dest.id,
          slug: dest.slug,
          type: dest.kind === DestinationKind.ATTRACTION ? 'attraction' : 'destination',
          name: lang === 'si' ? dest.nameSi : dest.nameEn,
          district: lang === 'si' ? dest.districtSi : dest.districtEn,
          verificationStatus: dest.verificationStatus,
          detailRoute: `/destinations/${encodeURIComponent(dest.slug)}`,
        });
      }
    }

    if (type === 'all' || type === 'camping_site') {
      const campingSites = await this.prisma.campingSite.findMany({
        where: {
          moderationStatus: ModerationStatus.APPROVED,
          operationalStatus: OperationalStatus.ACTIVE,
          visibility: VisibilityStatus.PUBLIC,
          OR: [
            { nameEn: { contains: q, mode: 'insensitive' } },
            { nameSi: { contains: q, mode: 'insensitive' } },
            { districtEn: { contains: q, mode: 'insensitive' } },
            { areaEn: { contains: q, mode: 'insensitive' } },
          ],
        },
        take: limit,
        orderBy: [{ isFeatured: 'desc' }, { nameEn: 'asc' }],
      });

      for (const site of campingSites) {
        results.push({
          id: site.id,
          slug: site.slug,
          type: 'camping_site',
          name: lang === 'si' ? site.nameSi : site.nameEn,
          district: lang === 'si' ? site.districtSi : site.districtEn,
          verificationStatus: site.verificationStatus,
          detailRoute: `/camping?site=${site.slug}`,
        });
      }
    }

    return results.sort((a, b) => matchRank(a.name, q) - matchRank(b.name, q)).slice(0, limit);
  }
}
