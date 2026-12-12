import { randomUUID } from 'node:crypto';
import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import {
  CoordinatePrecision,
  ModerationStatus,
  OperationalStatus,
  Prisma,
  VerificationStatus,
  VisibilityStatus,
} from '@prisma/client';
import type { AdminDestinationDto, PaginatedResponse } from '@sl-travel/shared-types';
import type { AuthenticatedUser } from '@/common/decorators/current-user.decorator';
import { PrismaService } from '@/database/prisma.service';
import { AuditService } from '@/modules/admin/audit.service';
import type {
  AdminDestinationQueryDto,
  ApproveModerationDto,
  CreateAdminDestinationDto,
  RejectModerationDto,
  UpdateAdminDestinationDto,
} from '@/modules/admin/dto/admin-destination.dto';
import {
  buildPaginatedResponse,
  normalizePagination,
} from '@/modules/admin/dto/admin-pagination-query.dto';

export interface RequestTrace {
  ip?: string;
  userAgent?: string;
}

@Injectable()
export class AdminDestinationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  public async list(
    query: AdminDestinationQueryDto,
  ): Promise<PaginatedResponse<AdminDestinationDto>> {
    const { page, limit, skip } = normalizePagination(query);

    const where: Prisma.DestinationWhereInput = {
      ...(query.district ? { districtEn: { contains: query.district, mode: 'insensitive' } } : {}),
      ...(query.categoryId ? { categoryId: query.categoryId } : {}),
      ...(query.moderationStatus ? { moderationStatus: query.moderationStatus } : {}),
      ...(query.operationalStatus ? { operationalStatus: query.operationalStatus } : {}),
      ...(query.visibility ? { visibility: query.visibility } : {}),
      ...(query.verificationStatus ? { verificationStatus: query.verificationStatus } : {}),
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

    const sortField = query.sortBy ?? 'updatedAt';
    const sortDir = query.sortOrder ?? 'desc';

    const [rows, total] = await Promise.all([
      this.prisma.destination.findMany({
        where,
        include: {
          category: { select: { nameEn: true } },
          media: { select: { isPrimary: true } },
        },
        orderBy: { [sortField]: sortDir },
        skip,
        take: limit,
      }),
      this.prisma.destination.count({ where }),
    ]);

    return buildPaginatedResponse(
      rows.map((row) => this.toDto(row)),
      total,
      page,
      limit,
    );
  }

  public async getById(id: string): Promise<AdminDestinationDto> {
    const row = await this.prisma.destination.findUnique({
      where: { id },
      include: {
        category: { select: { nameEn: true } },
        media: { select: { isPrimary: true } },
      },
    });

    if (!row) {
      throw new NotFoundException('Destination not found');
    }

    return this.toDto(row);
  }

  public async create(
    dto: CreateAdminDestinationDto,
    actor: AuthenticatedUser,
    trace: RequestTrace,
  ): Promise<AdminDestinationDto> {
    const existing = await this.prisma.destination.findUnique({ where: { slug: dto.slug } });
    if (existing) {
      throw new ConflictException(`Destination slug "${dto.slug}" already exists`);
    }

    if (dto.categoryId) {
      const catExists = await this.prisma.category.findUnique({ where: { id: dto.categoryId } });
      if (!catExists) {
        throw new NotFoundException('Selected category does not exist');
      }
    }

    const verification = dto.verificationStatus ?? VerificationStatus.UNVERIFIED;
    const now = new Date();

    const createdId = await this.prisma.$transaction(async (tx) => {
      const created = await tx.destination.create({
        data: {
          id: randomUUID(),
          slug: dto.slug,
          nameEn: dto.nameEn,
          nameSi: dto.nameSi,
          districtEn: dto.districtEn,
          districtSi: dto.districtSi,
          provinceEn: dto.provinceEn ?? null,
          shortDescEn: dto.shortDescEn,
          shortDescSi: dto.shortDescSi,
          kind: dto.kind,
          categoryId: dto.categoryId ?? null,
          latitude: dto.latitude,
          longitude: dto.longitude,
          coordinatePrecision: dto.coordinatePrecision ?? CoordinatePrecision.EXACT_PUBLIC,
          visitingGuidanceEn: dto.visitingGuidanceEn ?? null,
          visitingGuidanceSi: dto.visitingGuidanceSi ?? null,
          // Newly created records default to PENDING rather than auto-published/verified.
          moderationStatus: dto.moderationStatus ?? ModerationStatus.PENDING,
          operationalStatus: dto.operationalStatus ?? OperationalStatus.ACTIVE,
          visibility: dto.visibility ?? VisibilityStatus.PUBLIC,
          verificationStatus: verification,
          sourceName: dto.sourceName ?? null,
          sourceUrl: dto.sourceUrl ?? null,
          dateChecked: dto.sourceName || dto.sourceUrl ? now : null,
          lastVerifiedAt: verification === VerificationStatus.OFFICIALLY_VERIFIED ? now : null,
          provenanceNotes: dto.provenanceNotes ?? null,
          isFeatured: dto.isFeatured ?? false,
          featuredOrder: dto.featuredOrder ?? 0,
          isMapFeatured: dto.isMapFeatured ?? false,
        },
      });

      await tx.$executeRaw(
        Prisma.sql`
          UPDATE "destinations"
          SET "location" = ST_SetSRID(ST_MakePoint(${dto.longitude}, ${dto.latitude}), 4326)::geography
          WHERE "id" = ${created.id}::uuid
        `,
      );

      await this.auditService.record(tx, {
        actor,
        action: 'DESTINATION_CREATED',
        entityType: 'DESTINATION',
        entityId: created.id,
        summary: `Created destination "${created.nameEn}" (${created.slug})`,
        changesAfter: {
          slug: created.slug,
          moderationStatus: created.moderationStatus,
          operationalStatus: created.operationalStatus,
          visibility: created.visibility,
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
    dto: UpdateAdminDestinationDto,
    actor: AuthenticatedUser,
    trace: RequestTrace,
  ): Promise<AdminDestinationDto> {
    const existing = await this.prisma.destination.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Destination not found');
    }

    if (dto.slug && dto.slug !== existing.slug) {
      const slugConflict = await this.prisma.destination.findUnique({ where: { slug: dto.slug } });
      if (slugConflict) {
        throw new ConflictException(`Destination slug "${dto.slug}" already exists`);
      }
    }

    if (dto.categoryId) {
      const catExists = await this.prisma.category.findUnique({ where: { id: dto.categoryId } });
      if (!catExists) {
        throw new NotFoundException('Selected category does not exist');
      }
    }

    const nextLat = dto.latitude ?? existing.latitude;
    const nextLng = dto.longitude ?? existing.longitude;
    const nextVerification = dto.verificationStatus ?? existing.verificationStatus;
    const now = new Date();

    await this.prisma.$transaction(async (tx) => {
      const updated = await tx.destination.update({
        where: { id },
        data: {
          ...(dto.slug !== undefined ? { slug: dto.slug } : {}),
          ...(dto.nameEn !== undefined ? { nameEn: dto.nameEn } : {}),
          ...(dto.nameSi !== undefined ? { nameSi: dto.nameSi } : {}),
          ...(dto.districtEn !== undefined ? { districtEn: dto.districtEn } : {}),
          ...(dto.districtSi !== undefined ? { districtSi: dto.districtSi } : {}),
          ...(dto.provinceEn !== undefined ? { provinceEn: dto.provinceEn } : {}),
          ...(dto.shortDescEn !== undefined ? { shortDescEn: dto.shortDescEn } : {}),
          ...(dto.shortDescSi !== undefined ? { shortDescSi: dto.shortDescSi } : {}),
          ...(dto.kind !== undefined ? { kind: dto.kind } : {}),
          ...(dto.categoryId !== undefined ? { categoryId: dto.categoryId } : {}),
          ...(dto.latitude !== undefined ? { latitude: dto.latitude } : {}),
          ...(dto.longitude !== undefined ? { longitude: dto.longitude } : {}),
          ...(dto.coordinatePrecision !== undefined
            ? { coordinatePrecision: dto.coordinatePrecision }
            : {}),
          ...(dto.visitingGuidanceEn !== undefined
            ? { visitingGuidanceEn: dto.visitingGuidanceEn }
            : {}),
          ...(dto.visitingGuidanceSi !== undefined
            ? { visitingGuidanceSi: dto.visitingGuidanceSi }
            : {}),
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
          ...(dto.isFeatured !== undefined ? { isFeatured: dto.isFeatured } : {}),
          ...(dto.featuredOrder !== undefined ? { featuredOrder: dto.featuredOrder } : {}),
          ...(dto.isMapFeatured !== undefined ? { isMapFeatured: dto.isMapFeatured } : {}),
        },
      });

      if (dto.latitude !== undefined || dto.longitude !== undefined) {
        await tx.$executeRaw(
          Prisma.sql`
            UPDATE "destinations"
            SET "location" = ST_SetSRID(ST_MakePoint(${nextLng}, ${nextLat}), 4326)::geography
            WHERE "id" = ${id}::uuid
          `,
        );
      }

      await this.auditService.record(tx, {
        actor,
        action: 'DESTINATION_UPDATED',
        entityType: 'DESTINATION',
        entityId: id,
        summary: `Updated destination "${updated.nameEn}" (${updated.slug})`,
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
          verificationStatus: nextVerification,
        },
        requestIp: trace.ip,
        userAgent: trace.userAgent,
      });
    });

    return this.getById(id);
  }

  public async approve(
    id: string,
    dto: ApproveModerationDto,
    actor: AuthenticatedUser,
    trace: RequestTrace,
  ): Promise<AdminDestinationDto> {
    const existing = await this.prisma.destination.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Destination not found');
    }

    await this.prisma.$transaction(async (tx) => {
      // Moderation approval NEVER promotes verificationStatus automatically.
      await tx.destination.update({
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
        action: 'DESTINATION_APPROVED',
        entityType: 'DESTINATION',
        entityId: id,
        summary: `Approved destination "${existing.nameEn}" for moderation eligibility${dto.note ? `: ${dto.note}` : ''}`,
        changesBefore: { moderationStatus: existing.moderationStatus },
        changesAfter: {
          moderationStatus: ModerationStatus.APPROVED,
          verificationStatus: existing.verificationStatus,
        },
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
  ): Promise<AdminDestinationDto> {
    const existing = await this.prisma.destination.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Destination not found');
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.destination.update({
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
        action: 'DESTINATION_REJECTED',
        entityType: 'DESTINATION',
        entityId: id,
        summary: `Rejected destination "${existing.nameEn}": ${dto.reason}`,
        changesBefore: { moderationStatus: existing.moderationStatus },
        changesAfter: { moderationStatus: ModerationStatus.REJECTED, rejectionReason: dto.reason },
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
  ): Promise<AdminDestinationDto> {
    const existing = await this.prisma.destination.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Destination not found');
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.destination.update({
        where: { id },
        data: {
          operationalStatus: OperationalStatus.PERMANENTLY_CLOSED,
          visibility: VisibilityStatus.PRIVATE,
          isFeatured: false,
          isMapFeatured: false,
        },
      });

      await this.auditService.record(tx, {
        actor,
        action: 'DESTINATION_ARCHIVED',
        entityType: 'DESTINATION',
        entityId: id,
        summary: `Archived destination "${existing.nameEn}" (set PRIVATE and PERMANENTLY_CLOSED)`,
        changesBefore: {
          operationalStatus: existing.operationalStatus,
          visibility: existing.visibility,
        },
        changesAfter: {
          operationalStatus: OperationalStatus.PERMANENTLY_CLOSED,
          visibility: VisibilityStatus.PRIVATE,
        },
        requestIp: trace.ip,
        userAgent: trace.userAgent,
      });
    });

    return this.getById(id);
  }

  private toDto(
    row: Prisma.DestinationGetPayload<{
      include: { category: { select: { nameEn: true } }; media: { select: { isPrimary: true } } };
    }>,
  ): AdminDestinationDto {
    return {
      id: row.id,
      slug: row.slug,
      nameEn: row.nameEn,
      nameSi: row.nameSi,
      districtEn: row.districtEn,
      districtSi: row.districtSi,
      provinceEn: row.provinceEn,
      shortDescEn: row.shortDescEn,
      shortDescSi: row.shortDescSi,
      kind: row.kind,
      categoryId: row.categoryId,
      categoryName: row.category?.nameEn ?? null,
      latitude: row.latitude,
      longitude: row.longitude,
      coordinatePrecision: row.coordinatePrecision,
      visitingGuidanceEn: row.visitingGuidanceEn,
      visitingGuidanceSi: row.visitingGuidanceSi,
      moderationStatus: row.moderationStatus,
      operationalStatus: row.operationalStatus,
      visibility: row.visibility,
      verificationStatus: row.verificationStatus,
      sourceName: row.sourceName,
      sourceUrl: row.sourceUrl,
      dateChecked: row.dateChecked?.toISOString() ?? null,
      lastVerifiedAt: row.lastVerifiedAt?.toISOString() ?? null,
      provenanceNotes: row.provenanceNotes,
      isFeatured: row.isFeatured,
      featuredOrder: row.featuredOrder,
      isMapFeatured: row.isMapFeatured,
      reviewedById: row.reviewedById,
      reviewedAt: row.reviewedAt?.toISOString() ?? null,
      rejectionReason: row.rejectionReason,
      mediaCount: row.media.length,
      hasPrimaryMedia: row.media.some((m) => m.isPrimary),
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }
}
