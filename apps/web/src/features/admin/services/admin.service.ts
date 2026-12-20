import type {
  AdminAnnouncementDto,
  AdminAuditLogDto,
  AdminCampingSiteDto,
  AdminCategoryDto,
  AdminDestinationDto,
  AdminNearbyPlaceDto,
  AdminNearbyPlaceReportDto,
  AdminOverviewDto,
  AdminResponsibleTipDto,
  AdminReviewItemDto,
  AdminSubmissionDto,
  AdminUserDto,
  CampingCategoryType,
  CoordinatePrecision,
  DestinationKind,
  ModerationStatus,
  NearbyServiceCategory,
  OperationalStatus,
  PaginatedResponse,
  ReviewModerationState,
  SubmissionTargetType,
  UserRole,
  VerificationStatus,
  VisibilityStatus,
} from '@sl-travel/shared-types';
import { apiClient, unwrapApiResponse } from '@/lib/api-client';

export interface AdminDestinationFilters {
  page?: number;
  limit?: number;
  search?: string;
  district?: string;
  categoryId?: string;
  moderationStatus?: ModerationStatus | '';
  operationalStatus?: OperationalStatus | '';
  visibility?: VisibilityStatus | '';
  verificationStatus?: VerificationStatus | '';
  sortBy?: 'updatedAt' | 'createdAt' | 'nameEn' | 'featuredOrder';
  sortOrder?: 'asc' | 'desc';
}

export interface AdminCampingFilters {
  page?: number;
  limit?: number;
  search?: string;
  district?: string;
  campingCategory?: CampingCategoryType | '';
  permitRequired?: '' | 'true' | 'false';
  moderationStatus?: ModerationStatus | '';
  operationalStatus?: OperationalStatus | '';
  visibility?: VisibilityStatus | '';
  verificationStatus?: VerificationStatus | '';
  sortBy?: 'updatedAt' | 'createdAt' | 'nameEn' | 'featuredOrder';
  sortOrder?: 'asc' | 'desc';
}

export interface AdminSubmissionFilters {
  page?: number;
  limit?: number;
  search?: string;
  status?: ModerationStatus | '';
  entityType?: SubmissionTargetType | '';
}

export interface AdminReviewFilters {
  page?: number;
  limit?: number;
  search?: string;
  state?: ReviewModerationState | '';
  isReport?: '' | 'true' | 'false';
}

export interface AdminUserFilters {
  page?: number;
  limit?: number;
  search?: string;
  role?: UserRole | '';
  isActive?: '' | 'true' | 'false';
}

export interface AdminAuditFilters {
  page?: number;
  limit?: number;
  search?: string;
  action?: string;
  entityType?: string;
  actorId?: string;
}

export interface DestinationUpsertPayload {
  slug: string;
  nameEn: string;
  nameSi: string;
  districtEn: string;
  districtSi: string;
  provinceEn?: string | null;
  shortDescEn: string;
  shortDescSi: string;
  kind: DestinationKind;
  categoryId?: string | null;
  latitude: number;
  longitude: number;
  coordinatePrecision?: CoordinatePrecision;
  visitingGuidanceEn?: string | null;
  visitingGuidanceSi?: string | null;
  moderationStatus?: ModerationStatus;
  operationalStatus?: OperationalStatus;
  visibility?: VisibilityStatus;
  verificationStatus?: VerificationStatus;
  sourceName?: string | null;
  sourceUrl?: string | null;
  provenanceNotes?: string | null;
  isFeatured?: boolean;
  featuredOrder?: number;
  isMapFeatured?: boolean;
}

export interface CampingUpsertPayload {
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
  authorityName?: string | null;
  permitRequired: boolean;
  permitSummaryEn?: string | null;
  permitSummarySi?: string | null;
  priceAmount?: number | null;
  priceCurrency?: string | null;
  priceNoteEn?: string | null;
  priceNoteSi?: string | null;
  facilities?: string[];
  latitude?: number | null;
  longitude?: number | null;
  suppressExactCoords?: boolean;
  coordinatePrecision?: CoordinatePrecision;
  moderationStatus?: ModerationStatus;
  operationalStatus?: OperationalStatus;
  visibility?: VisibilityStatus;
  verificationStatus?: VerificationStatus;
  sourceName?: string | null;
  sourceUrl?: string | null;
  provenanceNotes?: string | null;
  isFeatured?: boolean;
  featuredOrder?: number;
  isMapFeatured?: boolean;
}

export interface CategoryUpsertPayload {
  slug: string;
  nameEn: string;
  nameSi: string;
  descriptionEn: string;
  descriptionSi: string;
  iconKey: string;
  targetRoute: string;
  displayOrder?: number;
  isActive?: boolean;
}

export interface ResponsibleTipUpsertPayload {
  slug: string;
  titleEn: string;
  titleSi: string;
  summaryEn: string;
  summarySi: string;
  category: string;
  iconKey: string;
  targetRoute: string;
  displayOrder?: number;
  isActive?: boolean;
  sourceName?: string | null;
  sourceUrl?: string | null;
}

export interface AnnouncementUpsertPayload {
  titleEn: string;
  titleSi: string;
  bodyEn: string;
  bodySi: string;
  severity: 'INFO' | 'ADVISORY' | 'WARNING';
  isActive?: boolean;
}

function cleanParams(params: Record<string, unknown>): Record<string, unknown> {
  const cleaned: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(params)) {
    if (v !== '' && v !== undefined && v !== null) {
      cleaned[k] = v;
    }
  }
  return cleaned;
}

export function fetchAdminOverview(): Promise<AdminOverviewDto> {
  return unwrapApiResponse(apiClient.get('/admin/overview'));
}

export function fetchAdminDestinations(
  filters: AdminDestinationFilters,
): Promise<PaginatedResponse<AdminDestinationDto>> {
  return unwrapApiResponse(
    apiClient.get('/admin/destinations', { params: cleanParams({ ...filters }) }),
  );
}

export function fetchAdminDestinationById(id: string): Promise<AdminDestinationDto> {
  return unwrapApiResponse(apiClient.get(`/admin/destinations/${id}`));
}

export function createAdminDestination(
  payload: DestinationUpsertPayload,
): Promise<AdminDestinationDto> {
  return unwrapApiResponse(apiClient.post('/admin/destinations', payload));
}

export function updateAdminDestination(
  id: string,
  payload: Partial<DestinationUpsertPayload>,
): Promise<AdminDestinationDto> {
  return unwrapApiResponse(apiClient.patch(`/admin/destinations/${id}`, payload));
}

export function approveAdminDestination(id: string, note?: string): Promise<AdminDestinationDto> {
  return unwrapApiResponse(apiClient.post(`/admin/destinations/${id}/approve`, { note }));
}

export function rejectAdminDestination(id: string, reason: string): Promise<AdminDestinationDto> {
  return unwrapApiResponse(apiClient.post(`/admin/destinations/${id}/reject`, { reason }));
}

export function archiveAdminDestination(id: string): Promise<AdminDestinationDto> {
  return unwrapApiResponse(apiClient.post(`/admin/destinations/${id}/archive`, {}));
}

export function fetchAdminCampingSites(
  filters: AdminCampingFilters,
): Promise<PaginatedResponse<AdminCampingSiteDto>> {
  return unwrapApiResponse(
    apiClient.get('/admin/camping-sites', { params: cleanParams({ ...filters }) }),
  );
}

export function fetchAdminCampingById(id: string): Promise<AdminCampingSiteDto> {
  return unwrapApiResponse(apiClient.get(`/admin/camping-sites/${id}`));
}

export function createAdminCampingSite(
  payload: CampingUpsertPayload,
): Promise<AdminCampingSiteDto> {
  return unwrapApiResponse(apiClient.post('/admin/camping-sites', payload));
}

export function updateAdminCampingSite(
  id: string,
  payload: Partial<CampingUpsertPayload>,
): Promise<AdminCampingSiteDto> {
  return unwrapApiResponse(apiClient.patch(`/admin/camping-sites/${id}`, payload));
}

export function approveAdminCampingSite(id: string, note?: string): Promise<AdminCampingSiteDto> {
  return unwrapApiResponse(apiClient.post(`/admin/camping-sites/${id}/approve`, { note }));
}

export function rejectAdminCampingSite(id: string, reason: string): Promise<AdminCampingSiteDto> {
  return unwrapApiResponse(apiClient.post(`/admin/camping-sites/${id}/reject`, { reason }));
}

export function archiveAdminCampingSite(id: string): Promise<AdminCampingSiteDto> {
  return unwrapApiResponse(apiClient.post(`/admin/camping-sites/${id}/archive`, {}));
}

export function fetchAdminSubmissions(
  filters: AdminSubmissionFilters,
): Promise<PaginatedResponse<AdminSubmissionDto>> {
  return unwrapApiResponse(
    apiClient.get('/admin/submissions', { params: cleanParams({ ...filters }) }),
  );
}

export function approveAdminSubmission(id: string, note?: string): Promise<AdminSubmissionDto> {
  return unwrapApiResponse(apiClient.post(`/admin/submissions/${id}/approve`, { note }));
}

export function rejectAdminSubmission(id: string, reason: string): Promise<AdminSubmissionDto> {
  return unwrapApiResponse(apiClient.post(`/admin/submissions/${id}/reject`, { reason }));
}

export function fetchAdminCategories(): Promise<AdminCategoryDto[]> {
  return unwrapApiResponse(apiClient.get('/admin/categories'));
}

export function createAdminCategory(payload: CategoryUpsertPayload): Promise<AdminCategoryDto> {
  return unwrapApiResponse(apiClient.post('/admin/categories', payload));
}

export function updateAdminCategory(
  id: string,
  payload: CategoryUpsertPayload,
): Promise<AdminCategoryDto> {
  return unwrapApiResponse(apiClient.patch(`/admin/categories/${id}`, payload));
}

export function fetchAdminResponsibleTips(): Promise<AdminResponsibleTipDto[]> {
  return unwrapApiResponse(apiClient.get('/admin/responsible-tourism'));
}

export function createAdminResponsibleTip(
  payload: ResponsibleTipUpsertPayload,
): Promise<AdminResponsibleTipDto> {
  return unwrapApiResponse(apiClient.post('/admin/responsible-tourism', payload));
}

export function updateAdminResponsibleTip(
  id: string,
  payload: ResponsibleTipUpsertPayload,
): Promise<AdminResponsibleTipDto> {
  return unwrapApiResponse(apiClient.patch(`/admin/responsible-tourism/${id}`, payload));
}

export function fetchAdminReviews(
  filters: AdminReviewFilters,
): Promise<PaginatedResponse<AdminReviewItemDto>> {
  return unwrapApiResponse(
    apiClient.get('/admin/reviews', { params: cleanParams({ ...filters }) }),
  );
}

export function moderateAdminReview(
  id: string,
  moderationState: ReviewModerationState,
  reason?: string,
): Promise<AdminReviewItemDto> {
  return unwrapApiResponse(
    apiClient.post(`/admin/reviews/${id}/moderate`, { moderationState, reason }),
  );
}

export function fetchAdminAnnouncements(): Promise<AdminAnnouncementDto[]> {
  return unwrapApiResponse(apiClient.get('/admin/announcements'));
}

export function createAdminAnnouncement(
  payload: AnnouncementUpsertPayload,
): Promise<AdminAnnouncementDto> {
  return unwrapApiResponse(apiClient.post('/admin/announcements', payload));
}

export function updateAdminAnnouncement(
  id: string,
  payload: AnnouncementUpsertPayload,
): Promise<AdminAnnouncementDto> {
  return unwrapApiResponse(apiClient.patch(`/admin/announcements/${id}`, payload));
}

export function deleteAdminAnnouncement(id: string): Promise<{ deleted: true }> {
  return unwrapApiResponse(apiClient.delete(`/admin/announcements/${id}`));
}

export function fetchAdminUsers(
  filters: AdminUserFilters,
): Promise<PaginatedResponse<AdminUserDto>> {
  return unwrapApiResponse(apiClient.get('/admin/users', { params: cleanParams({ ...filters }) }));
}

export function updateAdminUser(
  id: string,
  payload: { role?: UserRole; isActive?: boolean },
): Promise<AdminUserDto> {
  return unwrapApiResponse(apiClient.patch(`/admin/users/${id}`, payload));
}

export function fetchAdminAuditLogs(
  filters: AdminAuditFilters,
): Promise<PaginatedResponse<AdminAuditLogDto>> {
  return unwrapApiResponse(
    apiClient.get('/admin/audit-logs', { params: cleanParams({ ...filters }) }),
  );
}

// ---------------------------------------------------------------------------
// Admin Curated Nearby Places & Error Reports
// ---------------------------------------------------------------------------

export interface AdminNearbyPlaceFilters {
  page?: number;
  limit?: number;
  search?: string;
  category?: NearbyServiceCategory | '';
  district?: string;
  sourceType?: 'PLATFORM_CURATED' | 'ADMIN_SUBMITTED' | '';
  moderationStatus?: ModerationStatus | '';
  operationalStatus?: OperationalStatus | '';
  visibility?: VisibilityStatus | '';
  verificationStatus?: VerificationStatus | '';
  destinationId?: string;
}

export interface NearbyPlaceUpsertPayload {
  slug: string;
  nameEn: string;
  nameSi: string;
  category: NearbyServiceCategory;
  shortDescEn?: string | null;
  shortDescSi?: string | null;
  addressEn?: string | null;
  addressSi?: string | null;
  districtEn: string;
  districtSi: string;
  latitude: number;
  longitude: number;
  publicPhone?: string | null;
  websiteUrl?: string | null;
  openingHoursText?: string | null;
  sourceType?: 'PLATFORM_CURATED' | 'ADMIN_SUBMITTED';
  moderationStatus?: ModerationStatus;
  operationalStatus?: OperationalStatus;
  visibility?: VisibilityStatus;
  verificationStatus?: VerificationStatus;
  sourceName?: string | null;
  sourceUrl?: string | null;
  provenanceNotes?: string | null;
  destinationIds?: string[];
}

export interface AdminNearbyPlaceReportsFilters {
  page?: number;
  limit?: number;
  search?: string;
  moderationState?: ReviewModerationState | '';
  nearbyPlaceId?: string;
}

export function fetchAdminNearbyPlaces(
  filters: AdminNearbyPlaceFilters,
): Promise<PaginatedResponse<AdminNearbyPlaceDto>> {
  return unwrapApiResponse(
    apiClient.get('/admin/nearby-places', { params: cleanParams({ ...filters }) }),
  );
}

export function fetchAdminNearbyPlaceById(id: string): Promise<AdminNearbyPlaceDto> {
  return unwrapApiResponse(apiClient.get(`/admin/nearby-places/${id}`));
}

export function createAdminNearbyPlace(
  payload: NearbyPlaceUpsertPayload,
): Promise<AdminNearbyPlaceDto> {
  return unwrapApiResponse(apiClient.post('/admin/nearby-places', payload));
}

export function updateAdminNearbyPlace(
  id: string,
  payload: Partial<NearbyPlaceUpsertPayload>,
): Promise<AdminNearbyPlaceDto> {
  return unwrapApiResponse(apiClient.patch(`/admin/nearby-places/${id}`, payload));
}

export function linkDestinationToNearbyPlace(
  id: string,
  destinationId: string,
  notes?: string | null,
): Promise<AdminNearbyPlaceDto> {
  return unwrapApiResponse(
    apiClient.post(`/admin/nearby-places/${id}/link-destination`, { destinationId, notes }),
  );
}

export function unlinkDestinationFromNearbyPlace(
  id: string,
  destinationId: string,
): Promise<AdminNearbyPlaceDto> {
  return unwrapApiResponse(
    apiClient.delete(`/admin/nearby-places/${id}/link-destination/${destinationId}`),
  );
}

export function approveAdminNearbyPlace(id: string, note?: string): Promise<AdminNearbyPlaceDto> {
  return unwrapApiResponse(apiClient.post(`/admin/nearby-places/${id}/approve`, { note }));
}

export function rejectAdminNearbyPlace(id: string, reason: string): Promise<AdminNearbyPlaceDto> {
  return unwrapApiResponse(apiClient.post(`/admin/nearby-places/${id}/reject`, { reason }));
}

export function archiveAdminNearbyPlace(id: string): Promise<AdminNearbyPlaceDto> {
  return unwrapApiResponse(apiClient.post(`/admin/nearby-places/${id}/archive`));
}

export function fetchAdminNearbyPlaceReports(
  filters: AdminNearbyPlaceReportsFilters,
): Promise<PaginatedResponse<AdminNearbyPlaceReportDto>> {
  return unwrapApiResponse(
    apiClient.get('/admin/nearby-places/reports', { params: cleanParams({ ...filters }) }),
  );
}

export function moderateAdminNearbyPlaceReport(
  reportId: string,
  moderationState: ReviewModerationState,
  decisionReason?: string,
): Promise<AdminNearbyPlaceReportDto> {
  return unwrapApiResponse(
    apiClient.patch(`/admin/nearby-places/reports/${reportId}`, {
      moderationState,
      decisionReason,
    }),
  );
}
