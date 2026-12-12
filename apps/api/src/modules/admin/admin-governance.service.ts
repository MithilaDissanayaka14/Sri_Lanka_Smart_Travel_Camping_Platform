import { randomUUID } from 'node:crypto';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Language, type Prisma, ReviewModerationState, UserRole } from '@prisma/client';
import {
  SUPPORTED_LANGUAGES,
  USER_ROLES,
  type AdminAnnouncementDto,
  type AdminCategoryDto,
  type AdminResponsibleTipDto,
  type AdminReviewItemDto,
  type AdminUserDto,
  type PaginatedResponse,
} from '@sl-travel/shared-types';
import type { AuthenticatedUser } from '@/common/decorators/current-user.decorator';
import { PrismaService } from '@/database/prisma.service';
import type { RequestTrace } from '@/modules/admin/admin-destinations.service';
import { AuditService } from '@/modules/admin/audit.service';
import type {
  AdminReviewsQueryDto,
  AdminUsersQueryDto,
  ModerateReviewDto,
  UpdateAdminUserDto,
  UpsertAdminCategoryDto,
  UpsertAnnouncementDto,
  UpsertResponsibleTipDto,
} from '@/modules/admin/dto/admin-governance.dto';
import {
  buildPaginatedResponse,
  normalizePagination,
} from '@/modules/admin/dto/admin-pagination-query.dto';

@Injectable()
export class AdminGovernanceService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  // ---------------- Users ----------------

  public async listUsers(query: AdminUsersQueryDto): Promise<PaginatedResponse<AdminUserDto>> {
    const { page, limit, skip } = normalizePagination(query);

    const where: Prisma.UserWhereInput = {
      ...(query.role ? { role: query.role } : {}),
      ...(query.isActive !== undefined ? { isActive: query.isActive } : {}),
      ...(query.search
        ? {
            OR: [
              { fullName: { contains: query.search, mode: 'insensitive' } },
              { email: { contains: query.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [rows, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        // Never select passwordHash or refreshTokens secrets
        select: {
          id: true,
          email: true,
          fullName: true,
          role: true,
          preferredLanguage: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    return buildPaginatedResponse(
      rows.map((u) => ({
        id: u.id,
        email: u.email,
        fullName: u.fullName,
        role: u.role === UserRole.ADMIN ? USER_ROLES.ADMIN : USER_ROLES.USER,
        preferredLanguage:
          u.preferredLanguage === Language.SI ? SUPPORTED_LANGUAGES.SI : SUPPORTED_LANGUAGES.EN,
        isActive: u.isActive,
        createdAt: u.createdAt.toISOString(),
        updatedAt: u.updatedAt.toISOString(),
      })),
      total,
      page,
      limit,
    );
  }

  public async updateUser(
    targetUserId: string,
    dto: UpdateAdminUserDto,
    actor: AuthenticatedUser,
    trace: RequestTrace,
  ): Promise<AdminUserDto> {
    if (dto.role === undefined && dto.isActive === undefined) {
      throw new BadRequestException('At least one field (role or isActive) must be supplied');
    }

    const existing = await this.prisma.user.findUnique({ where: { id: targetUserId } });
    if (!existing) {
      throw new NotFoundException('User not found');
    }

    if (targetUserId === actor.id) {
      if (dto.isActive === false) {
        throw new ForbiddenException('You cannot deactivate your own active Admin account');
      }
      if (dto.role === UserRole.USER) {
        throw new ForbiddenException('You cannot demote your own active Admin account');
      }
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      if (
        existing.role === UserRole.ADMIN &&
        (dto.role === UserRole.USER || dto.isActive === false)
      ) {
        const otherActiveAdmins = await tx.user.count({
          where: {
            role: UserRole.ADMIN,
            isActive: true,
            id: { not: targetUserId },
          },
        });
        if (otherActiveAdmins === 0) {
          throw new ConflictException('Platform must keep at least one active ADMIN user');
        }
      }

      const nextUser = await tx.user.update({
        where: { id: targetUserId },
        data: {
          ...(dto.role !== undefined ? { role: dto.role } : {}),
          ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
        },
        select: {
          id: true,
          email: true,
          fullName: true,
          role: true,
          preferredLanguage: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      // Immediately revoke active refresh tokens if deactivated or role changed
      if (dto.isActive === false || (dto.role !== undefined && dto.role !== existing.role)) {
        await tx.refreshToken.updateMany({
          where: { userId: targetUserId, revokedAt: null },
          data: { revokedAt: new Date() },
        });
      }

      await this.auditService.record(tx, {
        actor,
        action: 'USER_GOVERNANCE_UPDATED',
        entityType: 'USER',
        entityId: targetUserId,
        summary: `Updated account ${existing.email} (${nextUser.role}, active=${String(nextUser.isActive)})`,
        changesBefore: { role: existing.role, isActive: existing.isActive },
        changesAfter: { role: nextUser.role, isActive: nextUser.isActive },
        requestIp: trace.ip,
        userAgent: trace.userAgent,
      });

      return nextUser;
    });

    return {
      id: updated.id,
      email: updated.email,
      fullName: updated.fullName,
      role: updated.role === UserRole.ADMIN ? USER_ROLES.ADMIN : USER_ROLES.USER,
      preferredLanguage:
        updated.preferredLanguage === Language.SI ? SUPPORTED_LANGUAGES.SI : SUPPORTED_LANGUAGES.EN,
      isActive: updated.isActive,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
    };
  }

  // ---------------- Categories ----------------

  public async listCategories(): Promise<AdminCategoryDto[]> {
    const rows = await this.prisma.category.findMany({
      include: { _count: { select: { destinations: true } } },
      orderBy: [{ displayOrder: 'asc' }, { nameEn: 'asc' }],
    });

    return rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      nameEn: row.nameEn,
      nameSi: row.nameSi,
      descriptionEn: row.descriptionEn,
      descriptionSi: row.descriptionSi,
      iconKey: row.iconKey,
      targetRoute: row.targetRoute,
      displayOrder: row.displayOrder,
      isActive: row.isActive,
      destinationCount: row._count.destinations,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    }));
  }

  public async createCategory(
    dto: UpsertAdminCategoryDto,
    actor: AuthenticatedUser,
    trace: RequestTrace,
  ): Promise<AdminCategoryDto> {
    const existing = await this.prisma.category.findUnique({ where: { slug: dto.slug } });
    if (existing) {
      throw new ConflictException(`Category slug "${dto.slug}" already exists`);
    }

    const row = await this.prisma.$transaction(async (tx) => {
      const created = await tx.category.create({
        data: {
          id: randomUUID(),
          slug: dto.slug,
          nameEn: dto.nameEn,
          nameSi: dto.nameSi,
          descriptionEn: dto.descriptionEn,
          descriptionSi: dto.descriptionSi,
          iconKey: dto.iconKey,
          targetRoute: dto.targetRoute,
          displayOrder: dto.displayOrder ?? 0,
          isActive: dto.isActive ?? true,
        },
        include: { _count: { select: { destinations: true } } },
      });

      await this.auditService.record(tx, {
        actor,
        action: 'CATEGORY_CREATED',
        entityType: 'CATEGORY',
        entityId: created.id,
        summary: `Created category "${created.nameEn}" (${created.slug})`,
        changesAfter: { slug: created.slug, isActive: created.isActive },
        requestIp: trace.ip,
        userAgent: trace.userAgent,
      });

      return created;
    });

    return {
      id: row.id,
      slug: row.slug,
      nameEn: row.nameEn,
      nameSi: row.nameSi,
      descriptionEn: row.descriptionEn,
      descriptionSi: row.descriptionSi,
      iconKey: row.iconKey,
      targetRoute: row.targetRoute,
      displayOrder: row.displayOrder,
      isActive: row.isActive,
      destinationCount: row._count.destinations,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }

  public async updateCategory(
    id: string,
    dto: UpsertAdminCategoryDto,
    actor: AuthenticatedUser,
    trace: RequestTrace,
  ): Promise<AdminCategoryDto> {
    const existing = await this.prisma.category.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Category not found');
    }

    if (dto.slug !== existing.slug) {
      const conflict = await this.prisma.category.findUnique({ where: { slug: dto.slug } });
      if (conflict) {
        throw new ConflictException(`Category slug "${dto.slug}" already exists`);
      }
    }

    const row = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.category.update({
        where: { id },
        data: {
          slug: dto.slug,
          nameEn: dto.nameEn,
          nameSi: dto.nameSi,
          descriptionEn: dto.descriptionEn,
          descriptionSi: dto.descriptionSi,
          iconKey: dto.iconKey,
          targetRoute: dto.targetRoute,
          ...(dto.displayOrder !== undefined ? { displayOrder: dto.displayOrder } : {}),
          ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
        },
        include: { _count: { select: { destinations: true } } },
      });

      await this.auditService.record(tx, {
        actor,
        action: 'CATEGORY_UPDATED',
        entityType: 'CATEGORY',
        entityId: id,
        summary: `Updated category "${updated.nameEn}" (${updated.slug})`,
        changesBefore: { slug: existing.slug, isActive: existing.isActive },
        changesAfter: { slug: updated.slug, isActive: updated.isActive },
        requestIp: trace.ip,
        userAgent: trace.userAgent,
      });

      return updated;
    });

    return {
      id: row.id,
      slug: row.slug,
      nameEn: row.nameEn,
      nameSi: row.nameSi,
      descriptionEn: row.descriptionEn,
      descriptionSi: row.descriptionSi,
      iconKey: row.iconKey,
      targetRoute: row.targetRoute,
      displayOrder: row.displayOrder,
      isActive: row.isActive,
      destinationCount: row._count.destinations,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }

  // ---------------- Responsible Tourism ----------------

  public async listResponsibleTips(): Promise<AdminResponsibleTipDto[]> {
    const rows = await this.prisma.responsibleTourismTip.findMany({
      orderBy: [{ displayOrder: 'asc' }, { titleEn: 'asc' }],
    });

    return rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      titleEn: row.titleEn,
      titleSi: row.titleSi,
      summaryEn: row.summaryEn,
      summarySi: row.summarySi,
      category: row.category,
      iconKey: row.iconKey,
      targetRoute: row.targetRoute,
      displayOrder: row.displayOrder,
      isActive: row.isActive,
      sourceName: row.sourceName,
      sourceUrl: row.sourceUrl,
      publishedAt: row.publishedAt?.toISOString() ?? null,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    }));
  }

  public async createResponsibleTip(
    dto: UpsertResponsibleTipDto,
    actor: AuthenticatedUser,
    trace: RequestTrace,
  ): Promise<AdminResponsibleTipDto> {
    const existing = await this.prisma.responsibleTourismTip.findUnique({
      where: { slug: dto.slug },
    });
    if (existing) {
      throw new ConflictException(`Tip slug "${dto.slug}" already exists`);
    }

    const row = await this.prisma.$transaction(async (tx) => {
      const created = await tx.responsibleTourismTip.create({
        data: {
          id: randomUUID(),
          slug: dto.slug,
          titleEn: dto.titleEn,
          titleSi: dto.titleSi,
          summaryEn: dto.summaryEn,
          summarySi: dto.summarySi,
          category: dto.category,
          iconKey: dto.iconKey,
          targetRoute: dto.targetRoute,
          displayOrder: dto.displayOrder ?? 0,
          isActive: dto.isActive ?? true,
          sourceName: dto.sourceName ?? null,
          sourceUrl: dto.sourceUrl ?? null,
          publishedAt: new Date(),
        },
      });

      await this.auditService.record(tx, {
        actor,
        action: 'RESPONSIBLE_TIP_CREATED',
        entityType: 'RESPONSIBLE_TIP',
        entityId: created.id,
        summary: `Created responsible tourism tip "${created.titleEn}"`,
        changesAfter: { slug: created.slug, isActive: created.isActive },
        requestIp: trace.ip,
        userAgent: trace.userAgent,
      });

      return created;
    });

    return {
      id: row.id,
      slug: row.slug,
      titleEn: row.titleEn,
      titleSi: row.titleSi,
      summaryEn: row.summaryEn,
      summarySi: row.summarySi,
      category: row.category,
      iconKey: row.iconKey,
      targetRoute: row.targetRoute,
      displayOrder: row.displayOrder,
      isActive: row.isActive,
      sourceName: row.sourceName,
      sourceUrl: row.sourceUrl,
      publishedAt: row.publishedAt?.toISOString() ?? null,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }

  public async updateResponsibleTip(
    id: string,
    dto: UpsertResponsibleTipDto,
    actor: AuthenticatedUser,
    trace: RequestTrace,
  ): Promise<AdminResponsibleTipDto> {
    const existing = await this.prisma.responsibleTourismTip.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Responsible tourism tip not found');
    }

    if (dto.slug !== existing.slug) {
      const conflict = await this.prisma.responsibleTourismTip.findUnique({
        where: { slug: dto.slug },
      });
      if (conflict) {
        throw new ConflictException(`Tip slug "${dto.slug}" already exists`);
      }
    }

    const row = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.responsibleTourismTip.update({
        where: { id },
        data: {
          slug: dto.slug,
          titleEn: dto.titleEn,
          titleSi: dto.titleSi,
          summaryEn: dto.summaryEn,
          summarySi: dto.summarySi,
          category: dto.category,
          iconKey: dto.iconKey,
          targetRoute: dto.targetRoute,
          ...(dto.displayOrder !== undefined ? { displayOrder: dto.displayOrder } : {}),
          ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
          ...(dto.sourceName !== undefined ? { sourceName: dto.sourceName } : {}),
          ...(dto.sourceUrl !== undefined ? { sourceUrl: dto.sourceUrl } : {}),
        },
      });

      await this.auditService.record(tx, {
        actor,
        action: 'RESPONSIBLE_TIP_UPDATED',
        entityType: 'RESPONSIBLE_TIP',
        entityId: id,
        summary: `Updated responsible tourism tip "${updated.titleEn}"`,
        changesBefore: { isActive: existing.isActive },
        changesAfter: { isActive: updated.isActive },
        requestIp: trace.ip,
        userAgent: trace.userAgent,
      });

      return updated;
    });

    return {
      id: row.id,
      slug: row.slug,
      titleEn: row.titleEn,
      titleSi: row.titleSi,
      summaryEn: row.summaryEn,
      summarySi: row.summarySi,
      category: row.category,
      iconKey: row.iconKey,
      targetRoute: row.targetRoute,
      displayOrder: row.displayOrder,
      isActive: row.isActive,
      sourceName: row.sourceName,
      sourceUrl: row.sourceUrl,
      publishedAt: row.publishedAt?.toISOString() ?? null,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }

  // ---------------- Reviews & Community Flags ----------------

  public async listReviews(
    query: AdminReviewsQueryDto,
  ): Promise<PaginatedResponse<AdminReviewItemDto>> {
    const { page, limit, skip } = normalizePagination(query);

    const where: Prisma.ReviewModerationItemWhereInput = {
      ...(query.state ? { moderationState: query.state } : {}),
      ...(query.isReport !== undefined ? { isReport: query.isReport } : {}),
      ...(query.search
        ? {
            OR: [
              { targetName: { contains: query.search, mode: 'insensitive' } },
              { authorName: { contains: query.search, mode: 'insensitive' } },
              { comment: { contains: query.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [rows, total] = await Promise.all([
      this.prisma.reviewModerationItem.findMany({
        where,
        orderBy: [{ moderationState: 'asc' }, { createdAt: 'desc' }],
        skip,
        take: limit,
      }),
      this.prisma.reviewModerationItem.count({ where }),
    ]);

    return buildPaginatedResponse(
      rows.map((r) => ({
        id: r.id,
        targetType: r.targetType,
        targetId: r.targetId,
        targetName: r.targetName,
        authorName: r.authorName,
        rating: r.rating,
        comment: r.comment,
        flagReason: r.flagReason,
        isReport: r.isReport,
        moderationState: r.moderationState,
        reviewedById: r.reviewedById,
        reviewedAt: r.reviewedAt?.toISOString() ?? null,
        decisionReason: r.decisionReason,
        createdAt: r.createdAt.toISOString(),
        updatedAt: r.updatedAt.toISOString(),
      })),
      total,
      page,
      limit,
    );
  }

  public async moderateReview(
    id: string,
    dto: ModerateReviewDto,
    actor: AuthenticatedUser,
    trace: RequestTrace,
  ): Promise<AdminReviewItemDto> {
    const existing = await this.prisma.reviewModerationItem.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Review moderation item not found');
    }

    if (
      (dto.moderationState === ReviewModerationState.REJECTED ||
        dto.moderationState === ReviewModerationState.HIDDEN) &&
      (!dto.reason || dto.reason.length < 5)
    ) {
      throw new BadRequestException(
        'A reason (at least 5 characters) is required when rejecting or hiding',
      );
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const row = await tx.reviewModerationItem.update({
        where: { id },
        data: {
          moderationState: dto.moderationState,
          reviewedById: actor.id,
          reviewedAt: new Date(),
          decisionReason: dto.reason ?? null,
        },
      });

      await this.auditService.record(tx, {
        actor,
        action: 'REVIEW_MODERATED',
        entityType: 'REVIEW_MODERATION',
        entityId: id,
        summary: `Set review on "${existing.targetName}" to ${dto.moderationState}`,
        changesBefore: { moderationState: existing.moderationState },
        changesAfter: { moderationState: row.moderationState, decisionReason: row.decisionReason },
        requestIp: trace.ip,
        userAgent: trace.userAgent,
      });

      return row;
    });

    return {
      id: updated.id,
      targetType: updated.targetType,
      targetId: updated.targetId,
      targetName: updated.targetName,
      authorName: updated.authorName,
      rating: updated.rating,
      comment: updated.comment,
      flagReason: updated.flagReason,
      isReport: updated.isReport,
      moderationState: updated.moderationState,
      reviewedById: updated.reviewedById,
      reviewedAt: updated.reviewedAt?.toISOString() ?? null,
      decisionReason: updated.decisionReason,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
    };
  }

  // ---------------- Announcements ----------------

  public async listAnnouncements(): Promise<AdminAnnouncementDto[]> {
    const rows = await this.prisma.platformAnnouncement.findMany({
      orderBy: [{ isActive: 'desc' }, { createdAt: 'desc' }],
    });

    return rows.map((row) => ({
      id: row.id,
      titleEn: row.titleEn,
      titleSi: row.titleSi,
      bodyEn: row.bodyEn,
      bodySi: row.bodySi,
      severity: row.severity as AdminAnnouncementDto['severity'],
      isActive: row.isActive,
      startsAt: row.startsAt?.toISOString() ?? null,
      endsAt: row.endsAt?.toISOString() ?? null,
      createdById: row.createdById,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    }));
  }

  public async createAnnouncement(
    dto: UpsertAnnouncementDto,
    actor: AuthenticatedUser,
    trace: RequestTrace,
  ): Promise<AdminAnnouncementDto> {
    const row = await this.prisma.$transaction(async (tx) => {
      const created = await tx.platformAnnouncement.create({
        data: {
          id: randomUUID(),
          titleEn: dto.titleEn,
          titleSi: dto.titleSi,
          bodyEn: dto.bodyEn,
          bodySi: dto.bodySi,
          severity: dto.severity,
          isActive: dto.isActive ?? true,
          createdById: actor.id,
        },
      });

      await this.auditService.record(tx, {
        actor,
        action: 'ANNOUNCEMENT_CREATED',
        entityType: 'ANNOUNCEMENT',
        entityId: created.id,
        summary: `Created ${created.severity} announcement "${created.titleEn}"`,
        changesAfter: { severity: created.severity, isActive: created.isActive },
        requestIp: trace.ip,
        userAgent: trace.userAgent,
      });

      return created;
    });

    return {
      id: row.id,
      titleEn: row.titleEn,
      titleSi: row.titleSi,
      bodyEn: row.bodyEn,
      bodySi: row.bodySi,
      severity: row.severity as AdminAnnouncementDto['severity'],
      isActive: row.isActive,
      startsAt: row.startsAt?.toISOString() ?? null,
      endsAt: row.endsAt?.toISOString() ?? null,
      createdById: row.createdById,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }

  public async updateAnnouncement(
    id: string,
    dto: UpsertAnnouncementDto,
    actor: AuthenticatedUser,
    trace: RequestTrace,
  ): Promise<AdminAnnouncementDto> {
    const existing = await this.prisma.platformAnnouncement.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Announcement not found');
    }

    const row = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.platformAnnouncement.update({
        where: { id },
        data: {
          titleEn: dto.titleEn,
          titleSi: dto.titleSi,
          bodyEn: dto.bodyEn,
          bodySi: dto.bodySi,
          severity: dto.severity,
          ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
        },
      });

      await this.auditService.record(tx, {
        actor,
        action: 'ANNOUNCEMENT_UPDATED',
        entityType: 'ANNOUNCEMENT',
        entityId: id,
        summary: `Updated announcement "${updated.titleEn}" (active=${String(updated.isActive)})`,
        changesBefore: { isActive: existing.isActive, severity: existing.severity },
        changesAfter: { isActive: updated.isActive, severity: updated.severity },
        requestIp: trace.ip,
        userAgent: trace.userAgent,
      });

      return updated;
    });

    return {
      id: row.id,
      titleEn: row.titleEn,
      titleSi: row.titleSi,
      bodyEn: row.bodyEn,
      bodySi: row.bodySi,
      severity: row.severity as AdminAnnouncementDto['severity'],
      isActive: row.isActive,
      startsAt: row.startsAt?.toISOString() ?? null,
      endsAt: row.endsAt?.toISOString() ?? null,
      createdById: row.createdById,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }

  public async deleteAnnouncement(
    id: string,
    actor: AuthenticatedUser,
    trace: RequestTrace,
  ): Promise<{ deleted: true }> {
    const existing = await this.prisma.platformAnnouncement.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Announcement not found');
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.platformAnnouncement.delete({ where: { id } });
      await this.auditService.record(tx, {
        actor,
        action: 'ANNOUNCEMENT_DELETED',
        entityType: 'ANNOUNCEMENT',
        entityId: id,
        summary: `Deleted announcement "${existing.titleEn}"`,
        changesBefore: { titleEn: existing.titleEn, severity: existing.severity },
        requestIp: trace.ip,
        userAgent: trace.userAgent,
      });
    });

    return { deleted: true };
  }
}
