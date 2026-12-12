export const USER_ROLES = {
  USER: 'USER',
  ADMIN: 'ADMIN',
} as const;

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];

export const SUPPORTED_LANGUAGES = {
  EN: 'en',
  SI: 'si',
} as const;

export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[keyof typeof SUPPORTED_LANGUAGES];

export type VerificationStatus =
  'OFFICIALLY_VERIFIED' | 'COMMUNITY_REPORTED' | 'ESTIMATED' | 'OUTDATED' | 'UNVERIFIED';

export type CampingCategoryType = 'FREE' | 'PAID' | 'GOVERNMENT_NATIONAL_PARK' | 'PRIVATE';

export type MapMarkerType = 'destination' | 'camping_site' | 'attraction';

export type SectionAvailabilityStatus = 'available' | 'partial' | 'unavailable';

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  meta?: Record<string, unknown>;
  timestamp: string;
}

export interface ApiErrorDetail {
  code: string;
  message: string;
  details?: unknown;
}

export interface ApiErrorResponse {
  success: false;
  error: ApiErrorDetail;
  path: string;
  timestamp: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
}

export interface GeoPoint {
  latitude: number;
  longitude: number;
}

export interface UserSummary {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  preferredLanguage: SupportedLanguage;
  isActive: boolean;
  createdAt: string;
}

export interface AuthTokens {
  accessToken: string;
  expiresInSeconds: number;
}

export interface HealthCheckStatus {
  status: 'ok' | 'degraded';
  service: string;
  version: string;
  timestamp: string;
  checks: {
    database: 'up' | 'down';
  };
}

export interface PublicMediaSummary {
  id: string;
  publicId: string;
  url: string;
  thumbnailUrl: string;
  altText: string;
  width: number | null;
  height: number | null;
}

export interface CategoryItemDto {
  id: string;
  slug: string;
  name: string;
  description: string;
  iconKey: string;
  targetRoute: string;
  itemCount: number;
}

export interface DestinationCardDto {
  id: string;
  slug: string;
  name: string;
  district: string;
  province: string | null;
  shortDescription: string;
  kind: 'DESTINATION' | 'ATTRACTION';
  categorySlug: string | null;
  categoryName: string | null;
  verificationStatus: VerificationStatus;
  sourceName: string | null;
  lastVerifiedAt: string | null;
  visitingGuidance: string | null;
  primaryImage: PublicMediaSummary | null;
  detailRoute: string;
}

export interface CampingSiteCardDto {
  id: string;
  slug: string;
  name: string;
  area: string;
  district: string;
  shortDescription: string;
  campingCategory: CampingCategoryType;
  authorityName: string | null;
  permitRequired: boolean;
  permitSummary: string | null;
  priceAmount: number | null;
  priceCurrency: string | null;
  priceDisplay: string;
  facilities: string[];
  verificationStatus: VerificationStatus;
  sourceName: string | null;
  lastVerifiedAt: string | null;
  primaryImage: PublicMediaSummary | null;
  detailRoute: string;
}

export interface MapMarkerDto {
  id: string;
  slug: string;
  type: MapMarkerType;
  name: string;
  district: string;
  shortDescription: string;
  visitingGuidance: string | null;
  latitude: number;
  longitude: number;
  coordinatePrecision: 'EXACT_PUBLIC' | 'APPROXIMATE';
  verificationStatus: VerificationStatus;
  primaryImage: PublicMediaSummary | null;
  detailRoute: string;
}

export interface SearchSuggestionDto {
  id: string;
  slug: string;
  type: MapMarkerType;
  name: string;
  district: string;
  verificationStatus: VerificationStatus;
  detailRoute: string;
}

export interface ResponsibleTourismTipDto {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category: string;
  iconKey: string;
  targetRoute: string;
  sourceName: string | null;
}

export interface TravelIntelligenceModuleDto {
  id: string;
  type: 'WEATHER' | 'ROAD_CONDITION' | 'CROWD_LEVEL' | 'NETWORK_COVERAGE' | 'SAFETY_ALERT';
  title: string;
  summary: string;
  status: SectionAvailabilityStatus;
  statusLabel: string;
  sourceName: string | null;
  verificationStatus: VerificationStatus;
  observedAt: string | null;
  validUntil: string | null;
  targetRoute: string;
}

export interface TravelIntelligenceSummaryDto {
  status: SectionAvailabilityStatus;
  lastUpdatedAt: string | null;
  notice: string;
  items: TravelIntelligenceModuleDto[];
}

export interface HomePagePayloadDto {
  language: SupportedLanguage;
  categories: CategoryItemDto[];
  popularDestinations: DestinationCardDto[];
  featuredCampingSites: CampingSiteCardDto[];
  mapPreview: {
    markers: MapMarkerDto[];
    totalReturned: number;
    mapboxConfigured: boolean;
  };
  responsibleTourismTips: ResponsibleTourismTipDto[];
  travelIntelligence: TravelIntelligenceSummaryDto;
  plannerConfig: {
    defaultDurationDays: number;
    minDurationDays: number;
    maxDurationDays: number;
    currency: string;
  };
  generatedAt: string;
}
