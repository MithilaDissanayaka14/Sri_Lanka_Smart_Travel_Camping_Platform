import { Injectable } from '@nestjs/common';
import { ModerationStatus, ReviewModerationState, UserRole } from '@prisma/client';
import type { AdminOverviewDto } from '@sl-travel/shared-types';
import { PrismaService } from '@/database/prisma.service';
import { AuditService } from '@/modules/admin/audit.service';
import { mapSubmissionToDto } from '@/modules/admin/admin-submissions.service';

@Injectable()
export class AdminOverviewService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  public async getOverview(): Promise<AdminOverviewDto> {
    const [
      totalDestinations,
      approvedDestinations,
      totalCampingSites,
      approvedCampingSites,
      pendingSubmissionsCount,
      pendingDestCount,
      pendingCampCount,
      pendingReviews,
      totalUsers,
      activeAdmins,
      activeAnnouncements,
      recentPendingSubmissions,
      recentAuditResult,
    ] = await Promise.all([
      this.prisma.destination.count(),
      this.prisma.destination.count({ where: { moderationStatus: ModerationStatus.APPROVED } }),
      this.prisma.campingSite.count(),
      this.prisma.campingSite.count({ where: { moderationStatus: ModerationStatus.APPROVED } }),
      this.prisma.contentSubmission.count({ where: { status: ModerationStatus.PENDING } }),
      this.prisma.destination.count({ where: { moderationStatus: ModerationStatus.PENDING } }),
      this.prisma.campingSite.count({ where: { moderationStatus: ModerationStatus.PENDING } }),
      this.prisma.reviewModerationItem.count({
        where: { moderationState: ReviewModerationState.PENDING },
      }),
      this.prisma.user.count(),
      this.prisma.user.count({ where: { role: UserRole.ADMIN, isActive: true } }),
      this.prisma.platformAnnouncement.count({ where: { isActive: true } }),
      this.prisma.contentSubmission.findMany({
        where: { status: ModerationStatus.PENDING },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
      this.auditService.listAuditLogs({ page: 1, limit: 8 }),
    ]);

    return {
      metrics: {
        totalDestinations,
        approvedDestinations,
        totalCampingSites,
        approvedCampingSites,
        pendingSubmissions: pendingSubmissionsCount,
        pendingModerationRecords: pendingDestCount + pendingCampCount,
        pendingReviews,
        totalUsers,
        activeAdmins,
        activeAnnouncements,
      },
      recentPendingSubmissions: recentPendingSubmissions.map(mapSubmissionToDto),
      recentAuditLogs: recentAuditResult.items,
      generatedAt: new Date().toISOString(),
    };
  }
}
