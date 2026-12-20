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
  galleryUrl?: string;
  heroUrl?: string;
  mapThumbnailUrl?: string;
  altText: string;
  caption?: string | null;
  format?: string | null;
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

/** Approved public profile. Coordinates and unsupported practical facts are omitted. */
export interface DestinationDetailsDto extends DestinationCardDto {
  updatedAt: string;
  sourceUrl: string | null;
  gallery: PublicMediaSummary[];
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

/** Public Screen 04 summary: price is omitted until a pricing basis is modelled. */
export type CampingListingItem = Omit<
  CampingSiteCardDto,
  'priceAmount' | 'priceCurrency' | 'priceDisplay'
> & { updatedAt: string };
export type CampingSort = 'name-asc' | 'name-desc' | 'updated';
export interface CampingListingQuery {
  q?: string;
  district?: string[];
  type?: CampingCategoryType[];
  facility?: string[];
  status?: VerificationStatus[];
  sort?: CampingSort;
  page?: number;
  limit?: number;
  lang?: SupportedLanguage;
}
export interface CampingFilterCatalogue {
  districts: { value: string; label: string }[];
  facilities: string[];
  types: CampingCategoryType[];
  statuses: VerificationStatus[];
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

// ---------------------------------------------------------------------------
// Admin Dashboard & Governance Contracts
// ---------------------------------------------------------------------------

export type ModerationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type OperationalStatus = 'ACTIVE' | 'TEMPORARILY_CLOSED' | 'PERMANENTLY_CLOSED';
export type VisibilityStatus = 'PUBLIC' | 'RESTRICTED' | 'PROTECTED_SENSITIVE' | 'PRIVATE';
export type CoordinatePrecision = 'EXACT_PUBLIC' | 'APPROXIMATE';
export type DestinationKind = 'DESTINATION' | 'ATTRACTION';
export type SubmissionTargetType = 'DESTINATION' | 'CAMPING_SITE';
export type ReviewModerationState = 'PENDING' | 'APPROVED' | 'REJECTED' | 'HIDDEN';

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AdminAuditLogDto {
  id: string;
  actorUserId: string | null;
  actorEmail: string | null;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  changesBefore: Record<string, unknown> | null;
  changesAfter: Record<string, unknown> | null;
  requestIp: string | null;
  createdAt: string;
}

export interface AdminOverviewMetricsDto {
  totalDestinations: number;
  approvedDestinations: number;
  totalCampingSites: number;
  approvedCampingSites: number;
  pendingSubmissions: number;
  pendingModerationRecords: number;
  pendingReviews: number;
  totalUsers: number;
  activeAdmins: number;
  activeAnnouncements: number;
}

export interface AdminSubmissionDto {
  id: string;
  entityType: SubmissionTargetType;
  targetEntityId: string | null;
  titleEn: string;
  titleSi: string | null;
  districtEn: string;
  submitterName: string | null;
  submitterEmail: string | null;
  submittedById: string | null;
  proposedPayload: Record<string, unknown>;
  evidenceUrl: string | null;
  submitterNotes: string | null;
  status: ModerationStatus;
  reviewedById: string | null;
  reviewedAt: string | null;
  decisionReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminOverviewDto {
  metrics: AdminOverviewMetricsDto;
  recentPendingSubmissions: AdminSubmissionDto[];
  recentAuditLogs: AdminAuditLogDto[];
  generatedAt: string;
}

export interface AdminDestinationDto {
  id: string;
  slug: string;
  nameEn: string;
  nameSi: string;
  districtEn: string;
  districtSi: string;
  provinceEn: string | null;
  shortDescEn: string;
  shortDescSi: string;
  kind: DestinationKind;
  categoryId: string | null;
  categoryName: string | null;
  latitude: number;
  longitude: number;
  coordinatePrecision: CoordinatePrecision;
  visitingGuidanceEn: string | null;
  visitingGuidanceSi: string | null;
  moderationStatus: ModerationStatus;
  operationalStatus: OperationalStatus;
  visibility: VisibilityStatus;
  verificationStatus: VerificationStatus;
  sourceName: string | null;
  sourceUrl: string | null;
  dateChecked: string | null;
  lastVerifiedAt: string | null;
  provenanceNotes: string | null;
  isFeatured: boolean;
  featuredOrder: number;
  isMapFeatured: boolean;
  reviewedById: string | null;
  reviewedAt: string | null;
  rejectionReason: string | null;
  mediaCount: number;
  hasPrimaryMedia: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminCampingSiteDto {
  id: string;
  slug: string;
  nameEn: string;
  nameSi: string;
  areaEn: string;
  areaSi: string;
  districtEn: string;
  districtSi: string;
  shortDescEn: string;
  shortDescSi: string;
  campingCategory: CampingCategoryType;
  authorityName: string | null;
  permitRequired: boolean;
  permitSummaryEn: string | null;
  permitSummarySi: string | null;
  priceAmount: number | null;
  priceCurrency: string | null;
  priceNoteEn: string | null;
  priceNoteSi: string | null;
  facilities: string[];
  latitude: number | null;
  longitude: number | null;
  suppressExactCoords: boolean;
  coordinatePrecision: CoordinatePrecision;
  moderationStatus: ModerationStatus;
  operationalStatus: OperationalStatus;
  visibility: VisibilityStatus;
  verificationStatus: VerificationStatus;
  sourceName: string | null;
  sourceUrl: string | null;
  dateChecked: string | null;
  lastVerifiedAt: string | null;
  provenanceNotes: string | null;
  isFeatured: boolean;
  featuredOrder: number;
  isMapFeatured: boolean;
  reviewedById: string | null;
  reviewedAt: string | null;
  rejectionReason: string | null;
  mediaCount: number;
  hasPrimaryMedia: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminCategoryDto {
  id: string;
  slug: string;
  nameEn: string;
  nameSi: string;
  descriptionEn: string;
  descriptionSi: string;
  iconKey: string;
  targetRoute: string;
  displayOrder: number;
  isActive: boolean;
  destinationCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdminResponsibleTipDto {
  id: string;
  slug: string;
  titleEn: string;
  titleSi: string;
  summaryEn: string;
  summarySi: string;
  category: string;
  iconKey: string;
  targetRoute: string;
  displayOrder: number;
  isActive: boolean;
  sourceName: string | null;
  sourceUrl: string | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminReviewItemDto {
  id: string;
  targetType: SubmissionTargetType;
  targetId: string;
  targetName: string;
  authorName: string;
  rating: number | null;
  comment: string;
  flagReason: string | null;
  isReport: boolean;
  moderationState: ReviewModerationState;
  reviewedById: string | null;
  reviewedAt: string | null;
  decisionReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminAnnouncementDto {
  id: string;
  titleEn: string;
  titleSi: string;
  bodyEn: string;
  bodySi: string;
  severity: 'INFO' | 'ADVISORY' | 'WARNING';
  isActive: boolean;
  startsAt: string | null;
  endsAt: string | null;
  createdById: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUserDto extends UserSummary {
  updatedAt: string;
  activeSessionCount?: number;
}

// ---------------------------------------------------------------------------
// Cloudinary Media Management Contracts
// ---------------------------------------------------------------------------

export type MediaEntityKind = 'DESTINATION' | 'CAMPING_SITE' | 'NEARBY_PLACE';

export interface SignedCloudinaryUploadDto {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
  resourceType: 'image' | 'video';
  allowedFormats: string;
  maxFileBytes: number;
  uploadUrl: string;
  publicId?: string;
  entityId: string;
  entitySlug: string;
  entityType: MediaEntityKind;
}

export interface AdminMediaAssetDto {
  id: string;
  entityType: MediaEntityKind | 'RESPONSIBLE_TIP';
  entityId: string;
  publicId: string;
  secureUrl: string;
  cardUrl: string;
  thumbnailUrl: string;
  galleryUrl: string;
  format: string | null;
  width: number | null;
  height: number | null;
  bytes: number | null;
  altTextEn: string;
  altTextSi: string | null;
  captionEn: string | null;
  captionSi: string | null;
  isPrimary: boolean;
  sortOrder: number;
  moderationStatus: ModerationStatus;
  uploadedById: string | null;
  createdAt: string;
  updatedAt: string;
}

// ---------------------------------------------------------------------------
// Screen 04 – Interactive Map, Nearby Services & Directions Contracts
// ---------------------------------------------------------------------------

export const NEARBY_SERVICE_CATEGORIES = [
  'FUEL_STATION',
  'ACCOMMODATION',
  'VEHICLE_REPAIR',
  'TYRE_BATTERY',
  'RESTAURANT_CAFE',
  'HOSPITAL',
  'PHARMACY',
  'ATM',
  'SUPERMARKET',
] as const;

export type NearbyServiceCategory = (typeof NEARBY_SERVICE_CATEGORIES)[number];

export type NearbyPlaceSourceType = 'PLATFORM_CURATED' | 'ADMIN_SUBMITTED' | 'EXTERNAL_PROVIDER';

export type NearbyPlaceReportReason =
  'WRONG_LOCATION' | 'CLOSED_BUSINESS' | 'INCORRECT_DETAILS' | 'DUPLICATE' | 'OTHER';

export type TravelMode = 'driving' | 'walking' | 'cycling';

export interface MapLocationItemDto extends MapMarkerDto {
  province: string | null;
  categorySlug: string | null;
  categoryName: string | null;
  campingCategory: CampingCategoryType | null;
  facilities: string[];
  sourceName: string | null;
}

export interface MapLocationsResponseDto {
  items: MapLocationItemDto[];
  pagination: PaginationMeta;
  districts: Array<{ value: string; label: string }>;
  provinces: string[];
  categories: Array<{ slug: string; name: string }>;
  facilities: string[];
  mapboxConfigured: boolean;
}

export interface NearbyServiceItemDto {
  id: string;
  slug: string | null;
  providerPlaceId: string | null;
  name: string;
  category: NearbyServiceCategory;
  shortDescription: string | null;
  address: string | null;
  district: string | null;
  latitude: number;
  longitude: number;
  distanceMeters: number | null;
  distanceMethod: 'STRAIGHT_LINE' | 'ROUTE';
  corridorLabel: 'NEAR_DESTINATION' | 'ALONG_ROUTE' | null;
  sourceType: NearbyPlaceSourceType;
  sourceLabel: string;
  attribution: string | null;
  verificationStatus: VerificationStatus;
  publicPhone: string | null;
  websiteUrl: string | null;
  openingHoursText: string | null;
  primaryImage: PublicMediaSummary | null;
  isLinkedToDestination: boolean;
}

export interface NearbyServicesResponseDto {
  items: NearbyServiceItemDto[];
  sourceStatus: {
    externalProvider: SectionAvailabilityStatus;
    externalProviderName: string;
    curatedStatus: SectionAvailabilityStatus;
    notice: string | null;
    attribution: string | null;
  };
  searchPoint: GeoPoint;
  radiusMeters: number;
}

export interface MapRouteStepDto {
  instruction: string;
  distanceMeters: number;
  durationSeconds: number;
  name?: string;
}

export interface MapRouteResponseDto {
  mode: TravelMode;
  providerName: string;
  distanceMeters: number;
  durationSeconds: number;
  geometry: {
    type: 'LineString';
    coordinates: Array<[number, number]>;
  };
  steps: MapRouteStepDto[];
  origin: GeoPoint;
  destination: GeoPoint;
  attribution: string;
}

export interface AdminNearbyPlaceLinkSummaryDto {
  id: string;
  slug: string;
  nameEn: string;
  districtEn: string;
  notes: string | null;
}

export interface AdminNearbyPlaceDto {
  id: string;
  slug: string;
  nameEn: string;
  nameSi: string;
  category: NearbyServiceCategory;
  shortDescEn: string | null;
  shortDescSi: string | null;
  addressEn: string | null;
  addressSi: string | null;
  districtEn: string;
  districtSi: string;
  latitude: number;
  longitude: number;
  publicPhone: string | null;
  websiteUrl: string | null;
  openingHoursText: string | null;
  sourceType: 'PLATFORM_CURATED' | 'ADMIN_SUBMITTED';
  moderationStatus: ModerationStatus;
  operationalStatus: OperationalStatus;
  visibility: VisibilityStatus;
  verificationStatus: VerificationStatus;
  sourceName: string | null;
  sourceUrl: string | null;
  dateChecked: string | null;
  lastVerifiedAt: string | null;
  provenanceNotes: string | null;
  createdById: string | null;
  reviewedById: string | null;
  reviewedAt: string | null;
  rejectionReason: string | null;
  linkedDestinations: AdminNearbyPlaceLinkSummaryDto[];
  mediaCount: number;
  hasPrimaryMedia: boolean;
  openReportCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdminNearbyPlaceReportDto {
  id: string;
  nearbyPlaceId: string;
  nearbyPlaceName: string;
  nearbyPlaceSlug: string;
  reporterUserId: string | null;
  reason: NearbyPlaceReportReason;
  comment: string;
  moderationState: ReviewModerationState;
  reviewedById: string | null;
  reviewedAt: string | null;
  decisionReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export const PACKING_CATEGORIES = [
  'TENT_SHELTER',
  'SLEEPING_GEAR',
  'COOKING_FOOD',
  'CLOTHING',
  'SAFETY_FIRST_AID',
  'PERSONAL_ITEMS',
  'OTHER',
] as const;
export type PackingCategory = (typeof PACKING_CATEGORIES)[number];
export const PACKING_LIMITS = { name: 120, notes: 500, quantity: 999, starterItems: 34 } as const;

export interface GearSuggestion {
  key: string;
  category: PackingCategory;
  names: Record<SupportedLanguage, string>;
}

export interface GearSuggestionGroup {
  category: PackingCategory;
  items: GearSuggestion[];
}

export interface PackingItemInput {
  name: string;
  category: PackingCategory;
  quantity?: number | null;
  notes?: string | null;
}

export interface PackingItem extends Required<PackingItemInput> {
  id: string;
  isPacked: boolean;
}

export interface PackingChecklistSummary {
  id: string;
  name: string;
  updatedAt: string;
}

export interface PackingChecklist extends PackingChecklistSummary {
  items: PackingItem[];
  summary: {
    packedCount: number;
    totalCount: number;
    remainingCount: number;
    progressPercent: number;
  };
}

export interface PackingStarterInput {
  starterKeys: string[];
  language: SupportedLanguage;
}
export interface CreatePackingChecklistInput extends Partial<PackingStarterInput> {
  name: string;
}
export type UpdatePackingItemInput = Partial<PackingItemInput & { isPacked: boolean }>;
