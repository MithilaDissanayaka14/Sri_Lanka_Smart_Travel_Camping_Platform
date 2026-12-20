import { randomUUID } from 'node:crypto';
import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import {
  ModerationStatus,
  NearbyPlaceSourceType,
  OperationalStatus,
  Prisma,
  ReviewModerationState,
  VerificationStatus,
  VisibilityStatus,
} from '@prisma/client';
import type {
  AdminNearbyPlaceDto,
  AdminNearbyPlaceReportDto,
  PaginatedResponse,
} from '@sl-travel/shared-types';
import type { AuthenticatedUser } from '@/common/decorators/current-user.decorator';
import { PrismaService } from '@/database/prisma.service';
import type { RequestTrace } from '@/modules/admin/admin-destinations.service';
import { AuditService } from '@/modules/admin/audit.service';
import type {
  ApproveModerationDto,
  RejectModerationDto,
} from '@/modules/admin/dto/admin-destination.dto';
import type {
  AdminNearbyPlaceQueryDto,
  AdminNearbyPlaceReportsQueryDto,
  CreateAdminNearbyPlaceDto,
  LinkNearbyDestinationDto,
  ModerateNearbyPlaceReportDto,
  UpdateAdminNearbyPlaceDto,
} from '@/modules/admin/dto/admin-nearby-place.dto';
import {
  buildPaginatedResponse,
  normalizePagination,
} from '@/modules/admin/dto/admin-pagination-query.dto';

@Injectable()
export class AdminNearbyPlacesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  public async list(
    query: AdminNearbyPlaceQueryDto,
  ): Promise<PaginatedResponse<AdminNearbyPlaceDto>> {
    const { page, limit, skip } = normalizePagination(query);

    const where: Prisma.NearbyPlaceWhereInput = {
      ...(query.category ? { category: query.category } : {}),
      ...(query.district ? { districtEn: { contains: query.district, mode: 'insensitive' } } : {}),
      ...(query.sourceType ? { sourceType: query.sourceType } : {}),
      ...(query.moderationStatus ? { moderationStatus: query.moderationStatus } : {}),
      ...(query.operationalStatus ? { operationalStatus: query.operationalStatus } : {}),
      ...(query.visibility ? { visibility: query.visibility } : {}),
      ...(query.verificationStatus ? { verificationStatus: query.verificationStatus } : {}),
      ...(query.destinationId
        ? { destinationLinks: { some: { destinationId: query.destinationId } } }
        : {}),
      ...(query.search
        ? {
            OR: [
              { nameEn: { contains: query.search, mode: 'insensitive' } },
              { nameSi: { contains: query.search, mode: 'insensitive' } },
              { slug: { contains: query.search, mode: 'insensitive' } },
              { districtEn: { contains: query.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [rows, total] = await Promise.all([
      this.prisma.nearbyPlace.findMany({
        where,
        include: {
          destinationLinks: {
            include: {
              destination: { select: { id: true, slug: true, nameEn: true, districtEn: true } },
            },
          },
          media: { select: { isPrimary: true } },
          reports: {
            where: { moderationState: ReviewModerationState.PENDING },
            select: { id: true },
          },
        },
        orderBy: { updatedAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.nearbyPlace.count({ where }),
    ]);

    return buildPaginatedResponse(
      rows.map((row) => this.toDto(row)),
      total,
      page,
      limit,
    );
  }

  public async getById(id: string): Promise<AdminNearbyPlaceDto> {
    const row = await this.prisma.nearbyPlace.findUnique({
      where: { id },
      include: {
        destinationLinks: {
          include: {
            destination: { select: { id: true, slug: true, nameEn: true, districtEn: true } },
          },
        },
        media: { select: { isPrimary: true } },
        reports: {
          where: { moderationState: ReviewModerationState.PENDING },
          select: { id: true },
        },
      },
    });
    if (!row) {
      throw new NotFoundException('Nearby place not found');
    }
    return this.toDto(row);
  }

  public async create(
    dto: CreateAdminNearbyPlaceDto,
    actor: AuthenticatedUser,
    trace: RequestTrace,
  ): Promise<AdminNearbyPlaceDto> {
    const existingSlug = await this.prisma.nearbyPlace.findUnique({ where: { slug: dto.slug } });
    if (existingSlug) {
      throw new ConflictException(`Nearby place slug "${dto.slug}" already exists`);
    }

    if (dto.destinationIds?.length) {
      const found = await this.prisma.destination.count({
        where: { id: { in: dto.destinationIds } },
      });
      if (found !== dto.destinationIds.length) {
        throw new NotFoundException('One or more linked destinations do not exist');
      }
    }

    const now = new Date();
    const verification = dto.verificationStatus ?? VerificationStatus.UNVERIFIED;

    const createdId = await this.prisma.$transaction(async (tx) => {
      const created = await tx.nearbyPlace.create({
        data: {
          id: randomUUID(),
          slug: dto.slug,
          nameEn: dto.nameEn,
          nameSi: dto.nameSi,
          category: dto.category,
          shortDescEn: dto.shortDescEn ?? null,
          shortDescSi: dto.shortDescSi ?? null,
          addressEn: dto.addressEn ?? null,
          addressSi: dto.addressSi ?? null,
          districtEn: dto.districtEn,
          districtSi: dto.districtSi,
          latitude: dto.latitude,
          longitude: dto.longitude,
          publicPhone: dto.publicPhone ?? null,
          websiteUrl: dto.websiteUrl ?? null,
          openingHoursText: dto.openingHoursText ?? null,
          sourceType: dto.sourceType ?? NearbyPlaceSourceType.ADMIN_SUBMITTED,
          moderationStatus: dto.moderationStatus ?? ModerationStatus.PENDING,
          operationalStatus: dto.operationalStatus ?? OperationalStatus.ACTIVE,
          visibility: dto.visibility ?? VisibilityStatus.PUBLIC,
          verificationStatus: verification,
          sourceName: dto.sourceName ?? null,
          sourceUrl: dto.sourceUrl ?? null,
          dateChecked: dto.sourceName || dto.sourceUrl ? now : null,
          lastVerifiedAt: verification === VerificationStatus.OFFICIALLY_VERIFIED ? now : null,
          provenanceNotes: dto.provenanceNotes ?? null,
          createdById: actor.id,
        },
      });

      await tx.$executeRaw(
        Prisma.sql`
          UPDATE "nearby_places"
          SET "location" = ST_SetSRID(ST_MakePoint(${dto.longitude}, ${dto.latitude}), 4326)::geography
          WHERE "id" = ${created.id}::uuid
        `,
      );

      if (dto.destinationIds?.length) {
        for (const destinationId of dto.destinationIds) {
          await tx.destinationNearbyPlace.create({
            data: {
              id: randomUUID(),
              destinationId,
              nearbyPlaceId: created.id,
              createdById: actor.id,
            },
          });
        }
      }

      await this.auditService.record(tx, {
        actor,
        action: 'NEARBY_PLACE_CREATED',
        entityType: 'NEARBY_PLACE',
        entityId: created.id,
        summary: `Created nearby place "${created.nameEn}" (${created.category})`,
        changesAfter: {
          slug: created.slug,
          category: created.category,
          sourceType: created.sourceType,
          moderationStatus: created.moderationStatus,
          verificationStatus: created.verificationStatus,
        },
        requestIp: trace.ip,
        userAgent: trace.userAgent,
      });

      return created.id;
    });

    return this.getById(createdId);
  }

  public async update(
    id: string,
    dto: UpdateAdminNearbyPlaceDto,
    actor: AuthenticatedUser,
    trace: RequestTrace,
  ): Promise<AdminNearbyPlaceDto> {
    const existing = await this.prisma.nearbyPlace.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Nearby place not found');
    }

    if (dto.slug && dto.slug !== existing.slug) {
      const conflict = await this.prisma.nearbyPlace.findUnique({ where: { slug: dto.slug } });
      if (conflict) {
        throw new ConflictException(`Nearby place slug "${dto.slug}" already exists`);
      }
    }

    const nextLat = dto.latitude ?? existing.latitude;
    const nextLng = dto.longitude ?? existing.longitude;
    const now = new Date();

    await this.prisma.$transaction(async (tx) => {
      const updated = await tx.nearbyPlace.update({
        where: { id },
        data: {
          ...(dto.slug !== undefined ? { slug: dto.slug } : {}),
          ...(dto.nameEn !== undefined ? { nameEn: dto.nameEn } : {}),
          ...(dto.nameSi !== undefined ? { nameSi: dto.nameSi } : {}),
          ...(dto.category !== undefined ? { category: dto.category } : {}),
          ...(dto.shortDescEn !== undefined ? { shortDescEn: dto.shortDescEn } : {}),
          ...(dto.shortDescSi !== undefined ? { shortDescSi: dto.shortDescSi } : {}),
          ...(dto.addressEn !== undefined ? { addressEn: dto.addressEn } : {}),
          ...(dto.addressSi !== undefined ? { addressSi: dto.addressSi } : {}),
          ...(dto.districtEn !== undefined ? { districtEn: dto.districtEn } : {}),
          ...(dto.districtSi !== undefined ? { districtSi: dto.districtSi } : {}),
          ...(dto.latitude !== undefined ? { latitude: dto.latitude } : {}),
          ...(dto.longitude !== undefined ? { longitude: dto.longitude } : {}),
          ...(dto.publicPhone !== undefined ? { publicPhone: dto.publicPhone } : {}),
          ...(dto.websiteUrl !== undefined ? { websiteUrl: dto.websiteUrl } : {}),
          ...(dto.openingHoursText !== undefined ? { openingHoursText: dto.openingHoursText } : {}),
          ...(dto.sourceType !== undefined ? { sourceType: dto.sourceType } : {}),
          ...(dto.moderationStatus !== undefined ? { moderationStatus: dto.moderationStatus } : {}),
          ...(dto.operationalStatus !== undefined
            ? { operationalStatus: dto.operationalStatus }
            : {}),
          ...(dto.visibility !== undefined ? { visibility: dto.visibility } : {}),
          ...(dto.verificationStatus !== undefined
            ? {
                verificationStatus: dto.verificationStatus,
                lastVerifiedAt:
                  dto.verificationStatus === VerificationStatus.OFFICIALLY_VERIFIED
                    ? (existing.lastVerifiedAt ?? now)
                    : existing.lastVerifiedAt,
              }
            : {}),
          ...(dto.sourceName !== undefined ? { sourceName: dto.sourceName } : {}),
          ...(dto.sourceUrl !== undefined ? { sourceUrl: dto.sourceUrl } : {}),
          ...(dto.sourceName !== undefined || dto.sourceUrl !== undefined
            ? { dateChecked: now }
            : {}),
          ...(dto.provenanceNotes !== undefined ? { provenanceNotes: dto.provenanceNotes } : {}),
        },
      });

      if (dto.latitude !== undefined || dto.longitude !== undefined) {
        await tx.$executeRaw(
          Prisma.sql`
            UPDATE "nearby_places"
            SET "location" = ST_SetSRID(ST_MakePoint(${nextLng}, ${nextLat}), 4326)::geography
            WHERE "id" = ${id}::uuid
          `,
        );
      }

      await this.auditService.record(tx, {
        actor,
        action: 'NEARBY_PLACE_UPDATED',
        entityType: 'NEARBY_PLACE',
        entityId: id,
        summary: `Updated nearby place "${updated.nameEn}" (${updated.slug})`,
        changesBefore: {
          moderationStatus: existing.moderationStatus,
          operationalStatus: existing.operationalStatus,
          visibility: existing.visibility,
          verificationStatus: existing.verificationStatus,
        },
        changesAfter: {
          moderationStatus: updated.moderationStatus,
          operationalStatus: updated.operationalStatus,
          visibility: updated.visibility,
          verificationStatus: updated.verificationStatus,
        },
        requestIp: trace.ip,
        userAgent: trace.userAgent,
      });
    });

    return this.getById(id);
  }

  public async linkDestination(
    nearbyPlaceId: string,
    dto: LinkNearbyDestinationDto,
    actor: AuthenticatedUser,
    trace: RequestTrace,
  ): Promise<AdminNearbyPlaceDto> {
    const [place, dest] = await Promise.all([
      this.prisma.nearbyPlace.findUnique({ where: { id: nearbyPlaceId } }),
      this.prisma.destination.findUnique({ where: { id: dto.destinationId } }),
    ]);

    if (!place) throw new NotFoundException('Nearby place not found');
    if (!dest) throw new NotFoundException('Destination not found');

    const existing = await this.prisma.destinationNearbyPlace.findUnique({
      where: {
        destinationId_nearbyPlaceId: {
          destinationId: dest.id,
          nearbyPlaceId: place.id,
        },
      },
    });
    if (existing) {
      throw new ConflictException(
        'This nearby place is already linked to the selected destination',
      );
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.destinationNearbyPlace.create({
        data: {
          id: randomUUID(),
          destinationId: dest.id,
          nearbyPlaceId: place.id,
          notes: dto.notes ?? null,
          createdById: actor.id,
        },
      });

      await this.auditService.record(tx, {
        actor,
        action: 'NEARBY_PLACE_LINKED',
        entityType: 'NEARBY_PLACE',
        entityId: place.id,
        summary: `Linked "${place.nameEn}" to destination "${dest.nameEn}"`,
        changesAfter: { destinationId: dest.id, destinationSlug: dest.slug },
        requestIp: trace.ip,
        userAgent: trace.userAgent,
      });
    });

    return this.getById(place.id);
  }

  public async unlinkDestination(
    nearbyPlaceId: string,
    destinationId: string,
    actor: AuthenticatedUser,
    trace: RequestTrace,
  ): Promise<AdminNearbyPlaceDto> {
    const link = await this.prisma.destinationNearbyPlace.findUnique({
      where: {
        destinationId_nearbyPlaceId: { destinationId, nearbyPlaceId },
      },
      include: {
        destination: { select: { nameEn: true } },
        nearbyPlace: { select: { nameEn: true } },
      },
    });
    if (!link) {
      throw new NotFoundException('Destination link not found');
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.destinationNearbyPlace.delete({ where: { id: link.id } });
      await this.auditService.record(tx, {
        actor,
        action: 'NEARBY_PLACE_UNLINKED',
        entityType: 'NEARBY_PLACE',
        entityId: nearbyPlaceId,
        summary: `Unlinked "${link.nearbyPlace.nameEn}" from destination "${link.destination.nameEn}"`,
        changesBefore: { destinationId },
        requestIp: trace.ip,
        userAgent: trace.userAgent,
      });
    });

    return this.getById(nearbyPlaceId);
  }

  public async approve(
    id: string,
    dto: ApproveModerationDto,
    actor: AuthenticatedUser,
    trace: RequestTrace,
  ): Promise<AdminNearbyPlaceDto> {
    const existing = await this.prisma.nearbyPlace.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Nearby place not found');

    await this.prisma.$transaction(async (tx) => {
      // Moderation approval NEVER promotes verificationStatus automatically.
      await tx.nearbyPlace.update({
        where: { id },
        data: {
          moderationStatus: ModerationStatus.APPROVED,
          reviewedById: actor.id,
          reviewedAt: new Date(),
          rejectionReason: null,
        },
      });

      await this.auditService.record(tx, {
        actor,
        action: 'NEARBY_PLACE_APPROVED',
        entityType: 'NEARBY_PLACE',
        entityId: id,
        summary: `Approved nearby place "${existing.nameEn}"${dto.note ? ` (${dto.note})` : ''}`,
        changesBefore: { moderationStatus: existing.moderationStatus },
        changesAfter: { moderationStatus: ModerationStatus.APPROVED },
        requestIp: trace.ip,
        userAgent: trace.userAgent,
      });
    });

    return this.getById(id);
  }

  public async reject(
    id: string,
    dto: RejectModerationDto,
    actor: AuthenticatedUser,
    trace: RequestTrace,
  ): Promise<AdminNearbyPlaceDto> {
    const existing = await this.prisma.nearbyPlace.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Nearby place not found');

    await this.prisma.$transaction(async (tx) => {
      await tx.nearbyPlace.update({
        where: { id },
        data: {
          moderationStatus: ModerationStatus.REJECTED,
          reviewedById: actor.id,
          reviewedAt: new Date(),
          rejectionReason: dto.reason,
        },
      });

      await this.auditService.record(tx, {
        actor,
        action: 'NEARBY_PLACE_REJECTED',
        entityType: 'NEARBY_PLACE',
        entityId: id,
        summary: `Rejected nearby place "${existing.nameEn}": ${dto.reason}`,
        changesBefore: { moderationStatus: existing.moderationStatus },
        changesAfter: { moderationStatus: ModerationStatus.REJECTED, reason: dto.reason },
        requestIp: trace.ip,
        userAgent: trace.userAgent,
      });
    });

    return this.getById(id);
  }

  public async archive(
    id: string,
    actor: AuthenticatedUser,
    trace: RequestTrace,
  ): Promise<AdminNearbyPlaceDto> {
    const existing = await this.prisma.nearbyPlace.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Nearby place not found');

    await this.prisma.$transaction(async (tx) => {
      await tx.nearbyPlace.update({
        where: { id },
        data: {
          visibility: VisibilityStatus.PRIVATE,
          operationalStatus: OperationalStatus.PERMANENTLY_CLOSED,
        },
      });

      await this.auditService.record(tx, {
        actor,
        action: 'NEARBY_PLACE_ARCHIVED',
        entityType: 'NEARBY_PLACE',
        entityId: id,
        summary: `Archived nearby place "${existing.nameEn}" (PRIVATE + PERMANENTLY_CLOSED)`,
        changesBefore: {
          visibility: existing.visibility,
          operationalStatus: existing.operationalStatus,
        },
        changesAfter: {
          visibility: VisibilityStatus.PRIVATE,
          operationalStatus: OperationalStatus.PERMANENTLY_CLOSED,
        },
        requestIp: trace.ip,
        userAgent: trace.userAgent,
      });
    });

    return this.getById(id);
  }

  public async listReports(
    query: AdminNearbyPlaceReportsQueryDto,
  ): Promise<PaginatedResponse<AdminNearbyPlaceReportDto>> {
    const { page, limit, skip } = normalizePagination(query);

    const where: Prisma.NearbyPlaceReportWhereInput = {
      ...(query.moderationState ? { moderationState: query.moderationState } : {}),
      ...(query.nearbyPlaceId ? { nearbyPlaceId: query.nearbyPlaceId } : {}),
      ...(query.search
        ? {
            OR: [
              { comment: { contains: query.search, mode: 'insensitive' } },
              { nearbyPlace: { nameEn: { contains: query.search, mode: 'insensitive' } } },
            ],
          }
        : {}),
    };

    const [rows, total] = await Promise.all([
      this.prisma.nearbyPlaceReport.findMany({
        where,
        include: {
          nearbyPlace: { select: { nameEn: true, slug: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.nearbyPlaceReport.count({ where }),
    ]);

    return buildPaginatedResponse(
      rows.map((r) => ({
        id: r.id,
        nearbyPlaceId: r.nearbyPlaceId,
        nearbyPlaceName: r.nearbyPlace.nameEn,
        nearbyPlaceSlug: r.nearbyPlace.slug,
        reporterUserId: r.reporterUserId,
        reason: r.reason,
        comment: r.comment,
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

  public async moderateReport(
    reportId: string,
    dto: ModerateNearbyPlaceReportDto,
    actor: AuthenticatedUser,
    trace: RequestTrace,
  ): Promise<AdminNearbyPlaceReportDto> {
    const existing = await this.prisma.nearbyPlaceReport.findUnique({
      where: { id: reportId },
      include: { nearbyPlace: { select: { nameEn: true, slug: true } } },
    });
    if (!existing) throw new NotFoundException('Nearby place report not found');

    const updated = await this.prisma.$transaction(async (tx) => {
      const next = await tx.nearbyPlaceReport.update({
        where: { id: reportId },
        data: {
          moderationState: dto.moderationState,
          reviewedById: actor.id,
          reviewedAt: new Date(),
          decisionReason: dto.decisionReason ?? null,
        },
        include: { nearbyPlace: { select: { nameEn: true, slug: true } } },
      });

      await this.auditService.record(tx, {
        actor,
        action: 'NEARBY_PLACE_REPORT_MODERATED',
        entityType: 'NEARBY_PLACE_REPORT',
        entityId: reportId,
        summary: `Set report on "${existing.nearbyPlace.nameEn}" to ${dto.moderationState}`,
        changesBefore: { moderationState: existing.moderationState },
        changesAfter: {
          moderationState: dto.moderationState,
          decisionReason: dto.decisionReason ?? null,
        },
        requestIp: trace.ip,
        userAgent: trace.userAgent,
      });

      return next;
    });

    return {
      id: updated.id,
      nearbyPlaceId: updated.nearbyPlaceId,
      nearbyPlaceName: updated.nearbyPlace.nameEn,
      nearbyPlaceSlug: updated.nearbyPlace.slug,
      reporterUserId: updated.reporterUserId,
      reason: updated.reason,
      comment: updated.comment,
      moderationState: updated.moderationState,
      reviewedById: updated.reviewedById,
      reviewedAt: updated.reviewedAt?.toISOString() ?? null,
      decisionReason: updated.decisionReason,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
    };
  }

  private toDto(
    row: Prisma.NearbyPlaceGetPayload<{
      include: {
        destinationLinks: {
          include: {
            destination: { select: { id: true; slug: true; nameEn: true; districtEn: true } };
          };
        };
        media: { select: { isPrimary: true } };
        reports: { select: { id: true } };
      };
    }>,
  ): AdminNearbyPlaceDto {
    return {
      id: row.id,
      slug: row.slug,
      nameEn: row.nameEn,
      nameSi: row.nameSi,
      category: row.category,
      shortDescEn: row.shortDescEn,
      shortDescSi: row.shortDescSi,
      addressEn: row.addressEn,
      addressSi: row.addressSi,
      districtEn: row.districtEn,
      districtSi: row.districtSi,
      latitude: row.latitude,
      longitude: row.longitude,
      publicPhone: row.publicPhone,
      websiteUrl: row.websiteUrl,
      openingHoursText: row.openingHoursText,
      sourceType: row.sourceType,
      moderationStatus: row.moderationStatus,
      operationalStatus: row.operationalStatus,
      visibility: row.visibility,
      verificationStatus: row.verificationStatus,
      sourceName: row.sourceName,
      sourceUrl: row.sourceUrl,
      dateChecked: row.dateChecked?.toISOString() ?? null,
      lastVerifiedAt: row.lastVerifiedAt?.toISOString() ?? null,
      provenanceNotes: row.provenanceNotes,
      createdById: row.createdById,
      reviewedById: row.reviewedById,
      reviewedAt: row.reviewedAt?.toISOString() ?? null,
      rejectionReason: row.rejectionReason,
      linkedDestinations: row.destinationLinks.map((link) => ({
        id: link.destination.id,
        slug: link.destination.slug,
        nameEn: link.destination.nameEn,
        districtEn: link.destination.districtEn,
        notes: link.notes,
      })),
      mediaCount: row.media.length,
      hasPrimaryMedia: row.media.some((m) => m.isPrimary),
      openReportCount: row.reports.length,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }
}
