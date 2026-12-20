import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { MediaEntityKind, ReviewModerationState, UserRole } from '@sl-travel/shared-types';
import {
  associateUploadedAsset,
  deleteMediaAsset,
  listEntityMedia,
  reorderMediaAssets,
  setPrimaryMediaAsset,
  updateMediaMetadata,
  type AssociateMediaPayload,
  type UpdateMediaMetadataPayload,
} from '@/features/admin/services/media.service';
import {
  approveAdminCampingSite,
  approveAdminDestination,
  approveAdminNearbyPlace,
  approveAdminSubmission,
  archiveAdminCampingSite,
  archiveAdminDestination,
  archiveAdminNearbyPlace,
  createAdminAnnouncement,
  createAdminCampingSite,
  createAdminCategory,
  createAdminDestination,
  createAdminNearbyPlace,
  createAdminResponsibleTip,
  deleteAdminAnnouncement,
  fetchAdminAnnouncements,
  fetchAdminAuditLogs,
  fetchAdminCampingById,
  fetchAdminCampingSites,
  fetchAdminCategories,
  fetchAdminDestinationById,
  fetchAdminDestinations,
  fetchAdminNearbyPlaceById,
  fetchAdminNearbyPlaceReports,
  fetchAdminNearbyPlaces,
  fetchAdminOverview,
  fetchAdminResponsibleTips,
  fetchAdminReviews,
  fetchAdminSubmissions,
  fetchAdminUsers,
  linkDestinationToNearbyPlace,
  moderateAdminNearbyPlaceReport,
  moderateAdminReview,
  rejectAdminCampingSite,
  rejectAdminDestination,
  rejectAdminNearbyPlace,
  rejectAdminSubmission,
  unlinkDestinationFromNearbyPlace,
  updateAdminAnnouncement,
  updateAdminCampingSite,
  updateAdminCategory,
  updateAdminDestination,
  updateAdminNearbyPlace,
  updateAdminResponsibleTip,
  updateAdminUser,
  type AdminAuditFilters,
  type AdminCampingFilters,
  type AdminDestinationFilters,
  type AdminNearbyPlaceFilters,
  type AdminNearbyPlaceReportsFilters,
  type AdminReviewFilters,
  type AdminSubmissionFilters,
  type AdminUserFilters,
  type AnnouncementUpsertPayload,
  type CampingUpsertPayload,
  type CategoryUpsertPayload,
  type DestinationUpsertPayload,
  type NearbyPlaceUpsertPayload,
  type ResponsibleTipUpsertPayload,
} from '@/features/admin/services/admin.service';

export function useAdminOverviewQuery() {
  return useQuery({
    queryKey: ['admin', 'overview'],
    queryFn: fetchAdminOverview,
    staleTime: 15_000,
  });
}

export function useAdminDestinationsQuery(filters: AdminDestinationFilters) {
  return useQuery({
    queryKey: ['admin', 'destinations', filters],
    queryFn: () => fetchAdminDestinations(filters),
  });
}

export function useAdminDestinationDetailQuery(id?: string) {
  return useQuery({
    queryKey: ['admin', 'destinations', 'detail', id],
    queryFn: () => fetchAdminDestinationById(id!),
    enabled: Boolean(id),
  });
}

export function useAdminDestinationMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: ['destination-details'] });
    void qc.invalidateQueries({ queryKey: ['admin', 'destinations'] });
    void qc.invalidateQueries({ queryKey: ['admin', 'overview'] });
    void qc.invalidateQueries({ queryKey: ['admin', 'audit-logs'] });
    void qc.invalidateQueries({ queryKey: ['home'] });
  };

  return {
    create: useMutation({
      mutationFn: (payload: DestinationUpsertPayload) => createAdminDestination(payload),
      onSuccess: invalidate,
    }),
    update: useMutation({
      mutationFn: ({ id, payload }: { id: string; payload: Partial<DestinationUpsertPayload> }) =>
        updateAdminDestination(id, payload),
      onSuccess: invalidate,
    }),
    approve: useMutation({
      mutationFn: ({ id, note }: { id: string; note?: string }) =>
        approveAdminDestination(id, note),
      onSuccess: invalidate,
    }),
    reject: useMutation({
      mutationFn: ({ id, reason }: { id: string; reason: string }) =>
        rejectAdminDestination(id, reason),
      onSuccess: invalidate,
    }),
    archive: useMutation({
      mutationFn: (id: string) => archiveAdminDestination(id),
      onSuccess: invalidate,
    }),
  };
}

export function useAdminCampingQuery(filters: AdminCampingFilters) {
  return useQuery({
    queryKey: ['admin', 'camping-sites', filters],
    queryFn: () => fetchAdminCampingSites(filters),
  });
}

export function useAdminCampingDetailQuery(id?: string) {
  return useQuery({
    queryKey: ['admin', 'camping-sites', 'detail', id],
    queryFn: () => fetchAdminCampingById(id!),
    enabled: Boolean(id),
  });
}

export function useAdminCampingMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: ['camping-explorer'] });
    void qc.invalidateQueries({ queryKey: ['admin', 'camping-sites'] });
    void qc.invalidateQueries({ queryKey: ['admin', 'overview'] });
    void qc.invalidateQueries({ queryKey: ['admin', 'audit-logs'] });
    void qc.invalidateQueries({ queryKey: ['home'] });
  };

  return {
    create: useMutation({
      mutationFn: (payload: CampingUpsertPayload) => createAdminCampingSite(payload),
      onSuccess: invalidate,
    }),
    update: useMutation({
      mutationFn: ({ id, payload }: { id: string; payload: Partial<CampingUpsertPayload> }) =>
        updateAdminCampingSite(id, payload),
      onSuccess: invalidate,
    }),
    approve: useMutation({
      mutationFn: ({ id, note }: { id: string; note?: string }) =>
        approveAdminCampingSite(id, note),
      onSuccess: invalidate,
    }),
    reject: useMutation({
      mutationFn: ({ id, reason }: { id: string; reason: string }) =>
        rejectAdminCampingSite(id, reason),
      onSuccess: invalidate,
    }),
    archive: useMutation({
      mutationFn: (id: string) => archiveAdminCampingSite(id),
      onSuccess: invalidate,
    }),
  };
}

export function useAdminSubmissionsQuery(filters: AdminSubmissionFilters) {
  return useQuery({
    queryKey: ['admin', 'submissions', filters],
    queryFn: () => fetchAdminSubmissions(filters),
  });
}

export function useAdminSubmissionMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: ['destination-details'] });
    void qc.invalidateQueries({ queryKey: ['camping-explorer'] });
    void qc.invalidateQueries({ queryKey: ['admin', 'submissions'] });
    void qc.invalidateQueries({ queryKey: ['admin', 'destinations'] });
    void qc.invalidateQueries({ queryKey: ['admin', 'camping-sites'] });
    void qc.invalidateQueries({ queryKey: ['admin', 'overview'] });
    void qc.invalidateQueries({ queryKey: ['admin', 'audit-logs'] });
  };

  return {
    approve: useMutation({
      mutationFn: ({ id, note }: { id: string; note?: string }) => approveAdminSubmission(id, note),
      onSuccess: invalidate,
    }),
    reject: useMutation({
      mutationFn: ({ id, reason }: { id: string; reason: string }) =>
        rejectAdminSubmission(id, reason),
      onSuccess: invalidate,
    }),
  };
}

export function useAdminCategoriesQuery() {
  return useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: fetchAdminCategories,
  });
}

export function useAdminCategoryMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: ['admin', 'categories'] });
    void qc.invalidateQueries({ queryKey: ['admin', 'audit-logs'] });
    void qc.invalidateQueries({ queryKey: ['home'] });
  };

  return {
    create: useMutation({
      mutationFn: (payload: CategoryUpsertPayload) => createAdminCategory(payload),
      onSuccess: invalidate,
    }),
    update: useMutation({
      mutationFn: ({ id, payload }: { id: string; payload: CategoryUpsertPayload }) =>
        updateAdminCategory(id, payload),
      onSuccess: invalidate,
    }),
  };
}

export function useAdminResponsibleTipsQuery() {
  return useQuery({
    queryKey: ['admin', 'responsible-tourism'],
    queryFn: fetchAdminResponsibleTips,
  });
}

export function useAdminResponsibleTipMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: ['admin', 'responsible-tourism'] });
    void qc.invalidateQueries({ queryKey: ['admin', 'audit-logs'] });
    void qc.invalidateQueries({ queryKey: ['home'] });
  };

  return {
    create: useMutation({
      mutationFn: (payload: ResponsibleTipUpsertPayload) => createAdminResponsibleTip(payload),
      onSuccess: invalidate,
    }),
    update: useMutation({
      mutationFn: ({ id, payload }: { id: string; payload: ResponsibleTipUpsertPayload }) =>
        updateAdminResponsibleTip(id, payload),
      onSuccess: invalidate,
    }),
  };
}

export function useAdminReviewsQuery(filters: AdminReviewFilters) {
  return useQuery({
    queryKey: ['admin', 'reviews', filters],
    queryFn: () => fetchAdminReviews(filters),
  });
}

export function useAdminReviewModerationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      moderationState,
      reason,
    }: {
      id: string;
      moderationState: ReviewModerationState;
      reason?: string;
    }) => moderateAdminReview(id, moderationState, reason),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin', 'reviews'] });
      void qc.invalidateQueries({ queryKey: ['admin', 'overview'] });
      void qc.invalidateQueries({ queryKey: ['admin', 'audit-logs'] });
    },
  });
}

export function useAdminAnnouncementsQuery() {
  return useQuery({
    queryKey: ['admin', 'announcements'],
    queryFn: fetchAdminAnnouncements,
  });
}

export function useAdminAnnouncementMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: ['admin', 'announcements'] });
    void qc.invalidateQueries({ queryKey: ['admin', 'overview'] });
    void qc.invalidateQueries({ queryKey: ['admin', 'audit-logs'] });
  };

  return {
    create: useMutation({
      mutationFn: (payload: AnnouncementUpsertPayload) => createAdminAnnouncement(payload),
      onSuccess: invalidate,
    }),
    update: useMutation({
      mutationFn: ({ id, payload }: { id: string; payload: AnnouncementUpsertPayload }) =>
        updateAdminAnnouncement(id, payload),
      onSuccess: invalidate,
    }),
    remove: useMutation({
      mutationFn: (id: string) => deleteAdminAnnouncement(id),
      onSuccess: invalidate,
    }),
  };
}

export function useAdminUsersQuery(filters: AdminUserFilters) {
  return useQuery({
    queryKey: ['admin', 'users', filters],
    queryFn: () => fetchAdminUsers(filters),
  });
}

export function useAdminUserUpdateMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: { role?: UserRole; isActive?: boolean };
    }) => updateAdminUser(id, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin', 'users'] });
      void qc.invalidateQueries({ queryKey: ['admin', 'overview'] });
      void qc.invalidateQueries({ queryKey: ['admin', 'audit-logs'] });
    },
  });
}

export function useAdminAuditLogsQuery(filters: AdminAuditFilters) {
  return useQuery({
    queryKey: ['admin', 'audit-logs', filters],
    queryFn: () => fetchAdminAuditLogs(filters),
  });
}

export function useEntityMediaQuery(entityType: MediaEntityKind, entityId?: string) {
  return useQuery({
    queryKey: ['admin', 'media', entityType, entityId],
    queryFn: () => listEntityMedia(entityType, entityId!),
    enabled: Boolean(entityId),
  });
}

export function useAdminMediaMutations(entityType: MediaEntityKind, entityId?: string) {
  const qc = useQueryClient();
  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: ['destination-details'] });
    void qc.invalidateQueries({ queryKey: ['camping-explorer'] });
    void qc.invalidateQueries({ queryKey: ['admin', 'media', entityType, entityId] });
    void qc.invalidateQueries({ queryKey: ['admin', 'destinations'] });
    void qc.invalidateQueries({ queryKey: ['admin', 'camping-sites'] });
    void qc.invalidateQueries({ queryKey: ['admin', 'nearby-places'] });
    void qc.invalidateQueries({ queryKey: ['admin', 'audit-logs'] });
    void qc.invalidateQueries({ queryKey: ['home'] });
    void qc.invalidateQueries({ queryKey: ['map'] });
  };

  return {
    associate: useMutation({
      mutationFn: (payload: AssociateMediaPayload) => associateUploadedAsset(payload),
      onSuccess: invalidate,
    }),
    updateMetadata: useMutation({
      mutationFn: ({ id, payload }: { id: string; payload: UpdateMediaMetadataPayload }) =>
        updateMediaMetadata(id, payload),
      onSuccess: invalidate,
    }),
    setPrimary: useMutation({
      mutationFn: (id: string) => setPrimaryMediaAsset(id),
      onSuccess: invalidate,
    }),
    reorder: useMutation({
      mutationFn: (orderedIds: string[]) =>
        reorderMediaAssets({ entityType, entityId: entityId!, orderedIds }),
      onSuccess: invalidate,
    }),
    remove: useMutation({
      mutationFn: ({ id, confirmPrimaryDelete }: { id: string; confirmPrimaryDelete?: boolean }) =>
        deleteMediaAsset(id, { entityType, entityId: entityId!, confirmPrimaryDelete }),
      onSuccess: invalidate,
    }),
  };
}

export function useAdminNearbyPlacesQuery(filters: AdminNearbyPlaceFilters) {
  return useQuery({
    queryKey: ['admin', 'nearby-places', filters],
    queryFn: () => fetchAdminNearbyPlaces(filters),
  });
}

export function useAdminNearbyPlaceDetailQuery(id?: string) {
  return useQuery({
    queryKey: ['admin', 'nearby-places', 'detail', id],
    queryFn: () => fetchAdminNearbyPlaceById(id!),
    enabled: Boolean(id),
  });
}

export function useAdminNearbyPlaceMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: ['admin', 'nearby-places'] });
    void qc.invalidateQueries({ queryKey: ['admin', 'audit-logs'] });
    void qc.invalidateQueries({ queryKey: ['map'] });
  };

  return {
    create: useMutation({
      mutationFn: (payload: NearbyPlaceUpsertPayload) => createAdminNearbyPlace(payload),
      onSuccess: invalidate,
    }),
    update: useMutation({
      mutationFn: ({ id, payload }: { id: string; payload: Partial<NearbyPlaceUpsertPayload> }) =>
        updateAdminNearbyPlace(id, payload),
      onSuccess: invalidate,
    }),
    linkDestination: useMutation({
      mutationFn: ({
        id,
        destinationId,
        notes,
      }: {
        id: string;
        destinationId: string;
        notes?: string | null;
      }) => linkDestinationToNearbyPlace(id, destinationId, notes),
      onSuccess: invalidate,
    }),
    unlinkDestination: useMutation({
      mutationFn: ({ id, destinationId }: { id: string; destinationId: string }) =>
        unlinkDestinationFromNearbyPlace(id, destinationId),
      onSuccess: invalidate,
    }),
    approve: useMutation({
      mutationFn: ({ id, note }: { id: string; note?: string }) =>
        approveAdminNearbyPlace(id, note),
      onSuccess: invalidate,
    }),
    reject: useMutation({
      mutationFn: ({ id, reason }: { id: string; reason: string }) =>
        rejectAdminNearbyPlace(id, reason),
      onSuccess: invalidate,
    }),
    archive: useMutation({
      mutationFn: (id: string) => archiveAdminNearbyPlace(id),
      onSuccess: invalidate,
    }),
  };
}

export function useAdminNearbyPlaceReportsQuery(filters: AdminNearbyPlaceReportsFilters) {
  return useQuery({
    queryKey: ['admin', 'nearby-places', 'reports', filters],
    queryFn: () => fetchAdminNearbyPlaceReports(filters),
  });
}

export function useModerateNearbyPlaceReportMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      reportId,
      moderationState,
      decisionReason,
    }: {
      reportId: string;
      moderationState: ReviewModerationState;
      decisionReason?: string;
    }) => moderateAdminNearbyPlaceReport(reportId, moderationState, decisionReason),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin', 'nearby-places'] });
      void qc.invalidateQueries({ queryKey: ['admin', 'audit-logs'] });
    },
  });
}
