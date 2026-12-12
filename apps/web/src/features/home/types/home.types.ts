import type { CampingCategoryType, SupportedLanguage } from '@sl-travel/shared-types';

export type LocalizedText = Record<SupportedLanguage, string>;

export type SearchCategory = 'all' | 'destination' | 'camping_site' | 'attraction' | 'service';

export type MapMarkerCategory = 'all' | 'destination' | 'camping_site' | 'attraction';

export interface HeroChapter {
  id: string;
  order: number;
  title: LocalizedText;
  region: LocalizedText;
  caption: LocalizedText;
}

export interface CampingCategoryDefinition {
  id: CampingCategoryType;
  title: LocalizedText;
  constraintNote: LocalizedText;
}
