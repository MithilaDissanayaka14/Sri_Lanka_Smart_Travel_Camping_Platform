import { Inject, Injectable } from '@nestjs/common';
import type {
  SectionAvailabilityStatus,
  SupportedLanguage,
  TravelIntelligenceModuleDto,
  TravelIntelligenceSummaryDto,
} from '@sl-travel/shared-types';
import { PrismaService } from '@/database/prisma.service';
import { MAP_PROVIDER_TOKEN, type MapProvider } from '@/integrations/maps/maps.interface';
import {
  WEATHER_PROVIDER_TOKEN,
  type WeatherProvider,
} from '@/integrations/weather/weather.interface';

const BASELINE_MODULES: Array<{
  type: TravelIntelligenceModuleDto['type'];
  titleEn: string;
  titleSi: string;
  unavailableSummaryEn: string;
  unavailableSummarySi: string;
  targetRoute: string;
}> = [
  {
    type: 'WEATHER',
    titleEn: 'Weather & Safety',
    titleSi: 'කාලගුණය සහ ආරක්ෂාව',
    unavailableSummaryEn:
      'Live weather provider is not configured yet. Check official Department of Meteorology advisories before highland or coastal travel.',
    unavailableSummarySi:
      'සජීවී කාලගුණ සේවාව තවම සකසා නොමැත. ගමන් කිරීමට පෙර නිල කාලගුණ විද්‍යා දෙපාර්තමේන්තු උපදෙස් පරීක්ෂා කරන්න.',
    targetRoute: '/explore',
  },
  {
    type: 'ROAD_CONDITION',
    titleEn: 'Road Conditions',
    titleSi: 'මාර්ග තත්ත්වය',
    unavailableSummaryEn:
      'No verified live road-condition feed is active. Verify hill-country pass and landslide advisories with local authorities.',
    unavailableSummarySi:
      'සජීවී මාර්ග තත්ත්ව දත්ත දැනට ලබාගත නොහැක. කඳුකර මාර්ග හා නායයෑම් අනතුරු ඇඟවීම් පරීක්ෂා කරන්න.',
    targetRoute: '/routes',
  },
  {
    type: 'NETWORK_COVERAGE',
    titleEn: 'Network Coverage',
    titleSi: 'ජාල ආවරණය',
    unavailableSummaryEn:
      'Operator signal layers are not yet populated. Expect limited coverage inside deep forest reserves such as Knuckles and Horton Plains.',
    unavailableSummarySi:
      'ජංගම දුරකථන සංඥා ආවරණ දත්ත තවම ඇතුළත් කර නොමැත. නකල්ස් සහ හෝටන් තැන්න වැනි වනාන්තරවල සංඥා සීමිත විය හැකිය.',
    targetRoute: '/map',
  },
  {
    type: 'CROWD_LEVEL',
    titleEn: 'Crowd Intelligence',
    titleSi: 'සංචාරක තදබද තොරතුරු',
    unavailableSummaryEn:
      'Live visitor density feeds are unavailable. No estimated or fabricated crowd counts are shown.',
    unavailableSummarySi: 'සජීවී සංචාරක තදබද දත්ත නොමැත. ඇස්තමේන්තු හෝ ව්‍යාජ සංඛ්‍යා නොපෙන්වයි.',
    targetRoute: '/explore',
  },
  {
    type: 'SAFETY_ALERT',
    titleEn: 'Park & Travel Alerts',
    titleSi: 'වනෝද්‍යාන සහ ආරක්ෂක දැනුම්දීම්',
    unavailableSummaryEn:
      'No active emergency travel alerts recorded in the database. Verify DWC and Forest Department permits before departure.',
    unavailableSummarySi:
      'දත්ත ගබඩාවේ සක්‍රිය හදිසි දැනුම්දීම් නොමැත. පිටත්වීමට පෙර DWC සහ වන සංරක්ෂණ බලපත්‍ර තහවුරු කරන්න.',
    targetRoute: '/camping',
  },
];

@Injectable()
export class TravelIntelligenceService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(WEATHER_PROVIDER_TOKEN) private readonly weatherProvider: WeatherProvider,
    @Inject(MAP_PROVIDER_TOKEN) private readonly mapProvider: MapProvider,
  ) {}

  public async getSummary(lang: SupportedLanguage): Promise<TravelIntelligenceSummaryDto> {
    const now = new Date();
    const activeRecords = await this.prisma.travelIntelligenceRecord.findMany({
      where: {
        isActive: true,
        OR: [{ validUntil: null }, { validUntil: { gt: now } }],
      },
      orderBy: [{ observedAt: 'desc' }, { createdAt: 'desc' }],
      take: 10,
    });

    const recordByType = new Map(activeRecords.map((r) => [r.type, r]));
    let availableCount = 0;
    let latestObserved: Date | null = null;

    const items: TravelIntelligenceModuleDto[] = BASELINE_MODULES.map((mod) => {
      const rec = recordByType.get(mod.type);
      if (rec) {
        availableCount += 1;
        if (rec.observedAt && (!latestObserved || rec.observedAt > latestObserved)) {
          latestObserved = rec.observedAt;
        }
        return {
          id: rec.id,
          type: rec.type,
          title: lang === 'si' ? rec.titleSi : rec.titleEn,
          summary: lang === 'si' ? rec.summarySi : rec.summaryEn,
          status: 'available',
          statusLabel: lang === 'si' ? 'ලබාගත හැක' : 'Available',
          sourceName: rec.sourceName,
          verificationStatus: rec.verificationStatus,
          observedAt: rec.observedAt ? rec.observedAt.toISOString() : null,
          validUntil: rec.validUntil ? rec.validUntil.toISOString() : null,
          targetRoute: rec.targetRoute,
        };
      }

      return {
        id: `unavailable-${mod.type.toLowerCase()}`,
        type: mod.type,
        title: lang === 'si' ? mod.titleSi : mod.titleEn,
        summary: lang === 'si' ? mod.unavailableSummarySi : mod.unavailableSummaryEn,
        status: 'unavailable',
        statusLabel: lang === 'si' ? 'සජීවී දත්ත නොමැත' : 'Unavailable',
        sourceName: null,
        verificationStatus: 'UNVERIFIED',
        observedAt: null,
        validUntil: null,
        targetRoute: mod.targetRoute,
      };
    });

    const status: SectionAvailabilityStatus =
      availableCount === BASELINE_MODULES.length
        ? 'available'
        : availableCount > 0 ||
            this.weatherProvider.isConfigured() ||
            this.mapProvider.isConfigured()
          ? 'partial'
          : 'unavailable';

    const notice =
      status === 'unavailable'
        ? lang === 'si'
          ? 'සජීවී කාලගුණ, මාර්ග සහ ජාල සංඥා දත්ත පද්ධති තවම සම්බන්ධ කර නොමැත. සැබෑ නොවන දත්ත නොපෙන්වයි.'
          : 'External live feeds (weather, road conditions, crowd density) are not configured yet. No fabricated figures are displayed.'
        : lang === 'si'
          ? 'ලබාගත හැකි තොරතුරු ප්‍රභව සහ කාල සටහන් සමඟ දැක්වේ.'
          : 'Available intelligence records are shown with source and freshness timestamps.';

    return {
      status,
      lastUpdatedAt: latestObserved ? (latestObserved as Date).toISOString() : null,
      notice,
      items,
    };
  }
}
