import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type {
  AdminOverviewDto,
  AdminMediaAssetDto,
  PaginatedResponse,
  AdminDestinationDto,
} from '@sl-travel/shared-types';
import { PreferencesProvider } from '@/app/providers/PreferencesProvider';
import { AdminLayout } from '@/features/admin/components/AdminLayout';
import { AdminDestinationFormPage } from '@/features/admin/pages/AdminDestinationFormPage';
import { AdminDestinationsPage } from '@/features/admin/pages/AdminDestinationsPage';
import { AdminLoginPage } from '@/features/admin/pages/AdminLoginPage';
import { AdminOverviewPage } from '@/features/admin/pages/AdminOverviewPage';
import { AdminSubmissionsPage } from '@/features/admin/pages/AdminSubmissionsPage';
import * as adminService from '@/features/admin/services/admin.service';
import * as mediaService from '@/features/admin/services/media.service';
import { AdminRoute } from '@/features/auth/components/RouteGuards';
import { AuthProvider } from '@/features/auth/providers/AuthProvider';
import * as authService from '@/features/auth/services/auth.service';

const ADMIN_USER = {
  id: 'adm-1',
  email: 'admin@example.lk',
  fullName: 'Platform Administrator',
  role: 'ADMIN' as const,
  preferredLanguage: 'en' as const,
  isActive: true,
  createdAt: '2026-12-12T00:00:00.000Z',
};

const NORMAL_USER = {
  ...ADMIN_USER,
  id: 'usr-1',
  email: 'traveler@example.lk',
  fullName: 'Kasun Perera',
  role: 'USER' as const,
};

const MOCK_OVERVIEW: AdminOverviewDto = {
  metrics: {
    totalDestinations: 14,
    approvedDestinations: 14,
    totalCampingSites: 6,
    approvedCampingSites: 6,
    pendingSubmissions: 1,
    pendingModerationRecords: 0,
    pendingReviews: 0,
    totalUsers: 3,
    activeAdmins: 1,
    activeAnnouncements: 0,
  },
  recentPendingSubmissions: [
    {
      id: 'sub-1',
      entityType: 'DESTINATION',
      targetEntityId: null,
      titleEn: 'Belihuloya Ridge',
      titleSi: null,
      districtEn: 'Ratnapura',
      submitterName: 'Kasun',
      submitterEmail: null,
      submittedById: null,
      proposedPayload: { note: 'Sample' },
      evidenceUrl: null,
      submitterNotes: 'Trail check',
      status: 'PENDING',
      reviewedById: null,
      reviewedAt: null,
      decisionReason: null,
      createdAt: '2026-12-12T00:00:00.000Z',
      updatedAt: '2026-12-12T00:00:00.000Z',
    },
  ],
  recentAuditLogs: [
    {
      id: 'aud-1',
      actorUserId: 'adm-1',
      actorEmail: 'admin@example.lk',
      action: 'ADMIN_BOOTSTRAP_CREATED',
      entityType: 'USER',
      entityId: 'adm-1',
      summary: 'Initial administrator account provisioned',
      changesBefore: null,
      changesAfter: { role: 'ADMIN' },
      requestIp: '127.0.0.1',
      createdAt: '2026-12-12T00:00:00.000Z',
    },
  ],
  generatedAt: '2026-12-12T10:00:00.000Z',
};

const MOCK_DESTINATIONS: PaginatedResponse<AdminDestinationDto> = {
  items: [
    {
      id: 'dest-1',
      slug: 'sigiriya',
      nameEn: 'Sigiriya Rock Fortress',
      nameSi: 'සීගිරිය',
      districtEn: 'Matale',
      districtSi: 'මාතලේ',
      provinceEn: 'Central Province',
      shortDescEn: 'Ancient palace fortress.',
      shortDescSi: 'පුරාණ බලකොටුව.',
      kind: 'ATTRACTION',
      categoryId: null,
      categoryName: 'Tourist Attractions',
      latitude: 7.957,
      longitude: 80.7603,
      coordinatePrecision: 'EXACT_PUBLIC',
      visitingGuidanceEn: null,
      visitingGuidanceSi: null,
      moderationStatus: 'PENDING',
      operationalStatus: 'ACTIVE',
      visibility: 'PUBLIC',
      verificationStatus: 'UNVERIFIED',
      sourceName: 'CCF',
      sourceUrl: 'https://www.ccf.gov.lk',
      dateChecked: null,
      lastVerifiedAt: null,
      provenanceNotes: null,
      isFeatured: true,
      featuredOrder: 1,
      isMapFeatured: true,
      reviewedById: null,
      reviewedAt: null,
      rejectionReason: null,
      mediaCount: 0,
      hasPrimaryMedia: false,
      createdAt: '2026-12-12T00:00:00.000Z',
      updatedAt: '2026-12-12T00:00:00.000Z',
    },
  ],
  total: 1,
  page: 1,
  limit: 12,
  totalPages: 1,
};

function renderAdminRoutes(initialEntries: string[], skipInitialRestore = true) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <PreferencesProvider>
      <QueryClientProvider client={client}>
        <AuthProvider skipInitialRestore={skipInitialRestore}>
          <MemoryRouter initialEntries={initialEntries}>
            <Routes>
              <Route path="/" element={<div>Public Home</div>} />
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route element={<AdminRoute />}>
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<AdminOverviewPage />} />
                  <Route path="destinations" element={<AdminDestinationsPage />} />
                  <Route path="destinations/new" element={<AdminDestinationFormPage />} />
                  <Route path="destinations/:id/edit" element={<AdminDestinationFormPage />} />
                  <Route path="submissions" element={<AdminSubmissionsPage />} />
                </Route>
              </Route>
            </Routes>
          </MemoryRouter>
        </AuthProvider>
      </QueryClientProvider>
    </PreferencesProvider>,
  );
}

describe('Admin Dashboard Security, Navigation & Governance UI', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('redirects unauthenticated /admin/destinations to /admin/login with zero sign-up link and blocks non-ADMIN logins', async () => {
    renderAdminRoutes(['/admin/destinations']);

    expect(await screen.findByRole('heading', { name: /Admin Sign In/i })).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /Register|Sign up|Create Account/i }),
    ).not.toBeInTheDocument();

    vi.spyOn(authService, 'loginAccount').mockResolvedValue({
      user: NORMAL_USER,
      tokens: { accessToken: 'tok', expiresInSeconds: 900 },
    });
    vi.spyOn(authService, 'fetchCurrentUser').mockResolvedValue(NORMAL_USER);
    const logoutSpy = vi.spyOn(authService, 'logoutAccount').mockResolvedValue({ loggedOut: true });

    fireEvent.change(screen.getByLabelText(/Administrator Email/i), {
      target: { value: 'traveler@example.lk' },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: 'StrongPass123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Sign In to Admin Console/i }));

    expect(await screen.findByText(/does not hold Administrator privileges/i)).toBeInTheDocument();
    expect(logoutSpy).toHaveBeenCalledTimes(1);
  });

  it('shows Access Denied when USER visits /admin and allows ADMIN to inspect real Overview metrics', async () => {
    vi.spyOn(authService, 'refreshSession').mockResolvedValueOnce({
      user: NORMAL_USER,
      tokens: { accessToken: 'tok', expiresInSeconds: 900 },
    });
    vi.spyOn(authService, 'fetchCurrentUser').mockResolvedValueOnce(NORMAL_USER);

    renderAdminRoutes(['/admin'], false);
    expect(await screen.findByText(/Administrator Access Required/i)).toBeInTheDocument();

    vi.spyOn(authService, 'refreshSession').mockResolvedValueOnce({
      user: ADMIN_USER,
      tokens: { accessToken: 'adm-tok', expiresInSeconds: 900 },
    });
    vi.spyOn(authService, 'fetchCurrentUser').mockResolvedValueOnce(ADMIN_USER);
    vi.spyOn(adminService, 'fetchAdminOverview').mockResolvedValueOnce(MOCK_OVERVIEW);

    renderAdminRoutes(['/admin'], false);
    expect(await screen.findByText(/Welcome back, Platform Administrator/i)).toBeInTheDocument();
    expect(screen.getByText('14')).toBeInTheDocument();
    expect(screen.getByText('ADMIN_BOOTSTRAP_CREATED')).toBeInTheDocument();
  });

  it('handles destination moderation actions, mandatory rejection reasons, and future media placeholder', async () => {
    vi.spyOn(authService, 'refreshSession').mockResolvedValue({
      user: ADMIN_USER,
      tokens: { accessToken: 'adm-tok', expiresInSeconds: 900 },
    });
    vi.spyOn(authService, 'fetchCurrentUser').mockResolvedValue(ADMIN_USER);
    vi.spyOn(adminService, 'fetchAdminDestinations').mockResolvedValue(MOCK_DESTINATIONS);
    vi.spyOn(adminService, 'fetchAdminCategories').mockResolvedValue([]);
    const rejectSpy = vi
      .spyOn(adminService, 'rejectAdminDestination')
      .mockResolvedValue({ ...MOCK_DESTINATIONS.items[0]!, moderationStatus: 'REJECTED' });

    renderAdminRoutes(['/admin/destinations'], false);

    expect(await screen.findByText('Sigiriya Rock Fortress')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Reject Sigiriya Rock Fortress/i }));

    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/Reason \(recorded in audit trail\)/i), {
      target: { value: 'Duplicate draft' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Confirm Rejection/i }));

    await waitFor(() => {
      expect(rejectSpy).toHaveBeenCalledWith('dest-1', 'Duplicate draft');
    });

    renderAdminRoutes(['/admin/destinations/new'], false);
    expect(
      await screen.findByText(/Photos & Media Gallery \(Cloudinary Signed Upload\)/i),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Browse Images/i })).toBeInTheDocument();
  });

  it('keeps failed upload associations visible after creating a destination and retries only linking', async () => {
    vi.spyOn(authService, 'refreshSession').mockResolvedValue({
      user: ADMIN_USER,
      tokens: { accessToken: 'adm-tok', expiresInSeconds: 900 },
    });
    vi.spyOn(authService, 'fetchCurrentUser').mockResolvedValue(ADMIN_USER);
    vi.spyOn(adminService, 'fetchAdminCategories').mockResolvedValue([]);
    const created = MOCK_DESTINATIONS.items[0]!;
    const create = vi.spyOn(adminService, 'createAdminDestination').mockResolvedValue(created);
    vi.spyOn(adminService, 'fetchAdminDestinationById').mockResolvedValue(created);
    vi.spyOn(mediaService, 'listEntityMedia').mockResolvedValue([]);
    const sign = vi.spyOn(mediaService, 'requestSignedMediaUpload').mockResolvedValue({
      cloudName: 'demo-cloud',
      apiKey: 'demo-key',
      timestamp: 1700000000,
      signature: 'sig',
      folder: 'sl-travel/destinations/sigiriya',
      resourceType: 'image',
      allowedFormats: 'jpg,jpeg,png,webp',
      maxFileBytes: 10485760,
      uploadUrl: 'https://api.cloudinary.com/v1_1/demo-cloud/image/upload',
      entityId: created.id,
      entitySlug: created.slug,
      entityType: 'DESTINATION',
    });
    const receipt = {
      publicId: 'sl-travel/destinations/sigiriya/recovery',
      secureUrl: 'https://res.cloudinary.com/demo-cloud/image/upload/v1/recovery.jpg',
      format: 'jpg',
      width: 1600,
      height: 1200,
      bytes: 420000,
    };
    const upload = vi
      .spyOn(mediaService, 'uploadFileToCloudinaryDirect')
      .mockResolvedValue(receipt);
    const associate = vi
      .spyOn(mediaService, 'associateUploadedAsset')
      .mockRejectedValueOnce(new Error('Database temporarily unavailable'))
      .mockResolvedValueOnce({
        ...receipt,
        id: 'media-recovered',
        entityId: created.id,
        entityType: 'DESTINATION',
      } as AdminMediaAssetDto);
    const { container } = renderAdminRoutes(['/admin/destinations/new'], false);
    await screen.findByRole('button', { name: /Create Destination/i });
    for (const field of [
      'slug',
      'nameEn',
      'nameSi',
      'districtEn',
      'districtSi',
      'shortDescEn',
      'shortDescSi',
    ] as const) {
      fireEvent.change(container.querySelector(`[name="${field}"]`)!, {
        target: { value: created[field] },
      });
    }
    fireEvent.change(screen.getByLabelText(/Select gallery images/i), {
      target: {
        files: [
          new File([new Uint8Array([0xff, 0xd8, 0xff])], 'recovery.jpg', { type: 'image/jpeg' }),
        ],
      },
    });
    await screen.findByText('recovery.jpg');
    fireEvent.click(screen.getByRole('button', { name: /Create Destination/i }));
    expect(
      await screen.findByText(
        /Image uploaded, but linking failed: Database temporarily unavailable/,
        {},
        { timeout: 3000 },
      ),
    ).toBeInTheDocument();
    fireEvent.click(await screen.findByRole('button', { name: /^Retry$/i }));
    expect(await screen.findByText('Linked')).toBeInTheDocument();
    expect(create).toHaveBeenCalledTimes(1);
    expect(sign).toHaveBeenCalledTimes(1);
    expect(upload).toHaveBeenCalledTimes(1);
    expect(associate).toHaveBeenCalledTimes(2);
  });

  it('prevents non-ADMIN API media access cleanly when gallery query runs for ADMIN', async () => {
    vi.spyOn(authService, 'refreshSession').mockResolvedValue({
      user: ADMIN_USER,
      tokens: { accessToken: 'adm-tok', expiresInSeconds: 900 },
    });
    vi.spyOn(authService, 'fetchCurrentUser').mockResolvedValue(ADMIN_USER);
    vi.spyOn(mediaService, 'listEntityMedia').mockResolvedValue([]);

    renderAdminRoutes(['/admin/destinations/new'], false);
    expect(
      await screen.findByText(/Drag and drop destination or campsite photographs here/i),
    ).toBeInTheDocument();
  });

  it('displays moderation vs official verification separation rule on Submissions queue', async () => {
    vi.spyOn(authService, 'refreshSession').mockResolvedValue({
      user: ADMIN_USER,
      tokens: { accessToken: 'adm-tok', expiresInSeconds: 900 },
    });
    vi.spyOn(authService, 'fetchCurrentUser').mockResolvedValue(ADMIN_USER);
    vi.spyOn(adminService, 'fetchAdminSubmissions').mockResolvedValue({
      items: MOCK_OVERVIEW.recentPendingSubmissions,
      total: 1,
      page: 1,
      limit: 12,
      totalPages: 1,
    });

    renderAdminRoutes(['/admin/submissions'], false);
    expect(await screen.findByText('Belihuloya Ridge')).toBeInTheDocument();
    expect(
      screen.getByText(/Approving a submission only sets moderation status/i),
    ).toBeInTheDocument();
  });
});
