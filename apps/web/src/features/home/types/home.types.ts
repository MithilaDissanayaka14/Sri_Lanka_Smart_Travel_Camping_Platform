import type { SupportedLanguage } from '@sl-travel/shared-types';

export type LocalizedText = Record<SupportedLanguage, string>;

export type SearchCategory = 'all' | 'destination' | 'camping' | 'attraction' | 'service';

export type MapMarkerCategory = 'all' | 'destination' | 'camping' | 'attraction';

export type VerificationKind =
  'curated_preview' | 'permission_required' | 'community_reported' | 'verification_pending';

export interface HeroChapter {
  id: string;
  order: number;
  title: LocalizedText;
  region: LocalizedText;
  caption: LocalizedText;
}

export interface MapLocationMarker {
  id: string;
  slug: string;
  name: LocalizedText;
  district: LocalizedText;
  category: Exclude<MapMarkerCategory, 'all'>;
  latitude: number;
  longitude: number;
  shortDescription: LocalizedText;
  visitingGuidance?: LocalizedText;
  verification: VerificationKind;
  image: string;
  imageAlt: LocalizedText;
}

export interface ExploreCategoryItem {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  to: string;
  iconName: 'compass' | 'tent' | 'landmark' | 'route' | 'train' | 'wrench';
}

export interface FeaturedDestination {
  id: string;
  slug: string;
  name: LocalizedText;
  district: LocalizedText;
  summary: LocalizedText;
  verification: VerificationKind;
  image: string;
  imageAlt: LocalizedText;
  to: string;
}

export type CampingCategoryKind = 'free' | 'paid' | 'government' | 'private';

export interface CampingCategoryInfo {
  id: CampingCategoryKind;
  title: LocalizedText;
  constraintNote: LocalizedText;
}

export interface FeaturedCampsite {
  id: string;
  slug: string;
  name: LocalizedText;
  areaAndDistrict: LocalizedText;
  category: CampingCategoryKind;
  feeLabel: LocalizedText;
  status: VerificationKind;
  facilities: LocalizedText[];
  image: string;
  imageAlt: LocalizedText;
  to: string;
}

export interface IntelligenceModuleItem {
  id: string;
  title: LocalizedText;
  summary: LocalizedText;
  statusLabel: LocalizedText;
  sourceLabel: LocalizedText;
  to: string;
  iconName: 'route' | 'bus' | 'alert' | 'cloud' | 'signal' | 'users';
}

export interface ResponsibleTipItem {
  id: string;
  title: LocalizedText;
  summary: LocalizedText;
  iconName: 'paw' | 'recycle' | 'flame' | 'footprints';
  to: string;
}
