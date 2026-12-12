import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { HomePagePayloadDto, SupportedLanguage } from '@sl-travel/shared-types';
import type { AppEnv } from '@/config/env.schema';
import { CampingService } from '@/modules/camping/camping.service';
import { CategoriesService } from '@/modules/categories/categories.service';
import { ContentService } from '@/modules/content/content.service';
import { DestinationsService } from '@/modules/destinations/destinations.service';
import { MapService } from '@/modules/map/map.service';
import { TravelIntelligenceService } from '@/modules/travel-intelligence/travel-intelligence.service';

interface CacheEntry {
  expiresAt: number;
  payload: HomePagePayloadDto;
}

@Injectable()
export class HomeService {
  private readonly cache = new Map<SupportedLanguage, CacheEntry>();

  constructor(
    private readonly categoriesService: CategoriesService,
    private readonly destinationsService: DestinationsService,
    private readonly campingService: CampingService,
    private readonly mapService: MapService,
    private readonly contentService: ContentService,
    private readonly intelligenceService: TravelIntelligenceService,
    private readonly configService: ConfigService<AppEnv, true>,
  ) {}

  public async getHomePagePayload(lang: SupportedLanguage): Promise<HomePagePayloadDto> {
    const isProd = this.configService.get('NODE_ENV', { infer: true }) === 'production';
    const ttlMs = isProd ? 30_000 : 0;

    if (ttlMs > 0) {
      const cached = this.cache.get(lang);
      if (cached && cached.expiresAt > Date.now()) {
        return cached.payload;
      }
    }

    const [
      categories,
      popularDestinations,
      featuredCampingSites,
      mapPreview,
      responsibleTourismTips,
      travelIntelligence,
    ] = await Promise.all([
      this.categoriesService.findActiveCategories(lang),
      this.destinationsService.findPopularDestinations(lang, 4),
      this.campingService.findFeaturedCampingSites(lang, undefined, 4),
      this.mapService.getPreview({ lang, category: 'all', limit: 15 }),
      this.contentService.findActiveTips(lang),
      this.intelligenceService.getSummary(lang),
    ]);

    const payload: HomePagePayloadDto = {
      language: lang,
      categories,
      popularDestinations,
      featuredCampingSites,
      mapPreview,
      responsibleTourismTips,
      travelIntelligence,
      plannerConfig: {
        defaultDurationDays: 3,
        minDurationDays: 1,
        maxDurationDays: 30,
        currency: 'LKR',
      },
      generatedAt: new Date().toISOString(),
    };

    if (ttlMs > 0) {
      this.cache.set(lang, {
        expiresAt: Date.now() + ttlMs,
        payload,
      });
    }

    return payload;
  }

  public invalidateCache(): void {
    this.cache.clear();
  }
}

