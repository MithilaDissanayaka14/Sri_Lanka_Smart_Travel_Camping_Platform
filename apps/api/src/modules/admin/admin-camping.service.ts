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
import type { AdminCampingSiteDto, PaginatedResponse } from '@sl-travel/shared-types';
import type { AuthenticatedUser } from '@/common/decorators/current-user.decorator';
import { PrismaService } from '@/database/prisma.service';
import type { RequestTrace } from '@/modules/admin/admin-destinations.service';
import { AuditService } from '@/modules/admin/audit.service';
import type {
  AdminCampingQueryDto,
  CreateAdminCampingDto,
  UpdateAdminCampingDto,
} from '@/modules/admin/dto/admin-camping.dto';
import type {
  ApproveModerationDto,
  RejectModerationDto,
} from '@/modules/admin/dto/admin-destination.dto';
import {
  buildPaginatedResponse,
  normalizePagination,
} from '@/modules/admin/dto/admin-pagination-query.dto';

@Injectable()
export class AdminCampingService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  public async list(query: AdminCampingQueryDto): Promise<PaginatedResponse<AdminCampingSiteDto>> {
    const { page, limit, skip } = normalizePagination(query);

    const where: Prisma.CampingSiteWhereInput = {
      ...(query.district ? { districtEn: { contains: query.district, mode: 'insensitive' } } : {}),
      ...(query.campingCategory ? { campingCategory: query.campingCategory } : {}),
      ...(query.permitRequired !== undefined ? { permitRequired: query.permitRequired } : {}),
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
              { areaEn: { contains: query.search, mode: 'insensitive' } },
              { authorityName: { contains: query.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const sortField = query.sortBy ?? 'updatedAt';
    const sortDir = query.sortOrder ?? 'desc';

    const [rows, total] = await Promise.all([
      this.prisma.campingSite.findMany({
        where,
        include: { media: { select: { isPrimary: true } } },
        orderBy: { [sortField]: sortDir },
        skip,
        take: limit,
      }),
      this.prisma.campingSite.count({ where }),
    ]);

    return buildPaginatedResponse(
      rows.map((row) => this.toDto(row)),
      total,
      page,
      limit,
    );
  }

  public async getById(id: string): Promise<AdminCampingSiteDto> {
    const row = await this.prisma.campingSite.findUnique({
      where: { id },
      include: { media: { select: { isPrimary: true } } },
    });

    if (!row) {
      throw new NotFoundException('Camping site not found');
    }

    return this.toDto(row);
  }

  public async create(
    dto: CreateAdminCampingDto,
    actor: AuthenticatedUser,
    trace: RequestTrace,
  ): Promise<AdminCampingSiteDto> {
    const existing = await this.prisma.campingSite.findUnique({ where: { slug: dto.slug } });
    if (existing) {
      throw new ConflictException(`Camping site slug "${dto.slug}" already exists`);
    }

    const suppressExact = dto.suppressExactCoords ?? true;
    const precision = suppressExact
      ? CoordinatePrecision.APPROXIMATE
      : (dto.coordinatePrecision ?? CoordinatePrecision.APPROXIMATE);
    const verification = dto.verificationStatus ?? VerificationStatus.UNVERIFIED;
    const now = new Date();

    const createdId = await this.prisma.$transaction(async (tx) => {
      const created = await tx.campingSite.create({
        data: {
          id: randomUUID(),
          slug: dto.slug,
          nameEn: dto.nameEn,
          nameSi: dto.nameSi,
          areaEn: dto.areaEn,
          areaSi: dto.areaSi,
          districtEn: dto.districtEn,
          districtSi: dto.districtSi,
          shortDescEn: dto.shortDescEn,
          shortDescSi: dto.shortDescSi,
          campingCategory: dto.campingCategory,
          authorityName: dto.authorityName ?? null,
          permitRequired: dto.permitRequired,
          permitSummaryEn: dto.permitSummaryEn ?? null,
          permitSummarySi: dto.permitSummarySi ?? null,
          // Never fabricate 0 when unknown; preserve null cleanly.
          priceAmount:
            dto.priceAmount !== undefined && dto.priceAmount !== null ? dto.priceAmount : null,
          priceCurrency: dto.priceCurrency ?? null,
          priceNoteEn: dto.priceNoteEn ?? null,
          priceNoteSi: dto.priceNoteSi ?? null,
          facilities: dto.facilities ?? [],
          latitude: dto.latitude ?? null,
          longitude: dto.longitude ?? null,
          suppressExactCoords: suppressExact,
          coordinatePrecision: precision,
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

      if (dto.latitude != null && dto.longitude != null) {
        await tx.$executeRaw(
          Prisma.sql`
            UPDATE "camping_sites"
            SET "location" = ST_SetSRID(ST_MakePoint(${dto.longitude}, ${dto.latitude}), 4326)::geography
            WHERE "id" = ${created.id}::uuid
          `,
        );
      }

      await this.auditService.record(tx, {
        actor,
        action: 'CAMPING_SITE_CREATED',
        entityType: 'CAMPING_SITE',
        entityId: created.id,
        summary: `Created camping site "${created.nameEn}" (${created.slug})`,
        changesAfter: {
          slug: created.slug,
          campingCategory: created.campingCategory,
          permitRequired: created.permitRequired,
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
    dto: UpdateAdminCampingDto,
    actor: AuthenticatedUser,
    trace: RequestTrace,
  ): Promise<AdminCampingSiteDto> {
    const existing = await this.prisma.campingSite.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Camping site not found');
    }

    if (dto.slug && dto.slug !== existing.slug) {
      const slugConflict = await this.prisma.campingSite.findUnique({ where: { slug: dto.slug } });
      if (slugConflict) {
        throw new ConflictException(`Camping site slug "${dto.slug}" already exists`);
      }
    }

    const nextSuppress = dto.suppressExactCoords ?? existing.suppressExactCoords;
    const nextLat = dto.latitude === undefined ? existing.latitude : dto.latitude;
    const nextLng = dto.longitude === undefined ? existing.longitude : dto.longitude;
    const now = new Date();

    await this.prisma.$transaction(async (tx) => {
      const updated = await tx.campingSite.update({
        where: { id },
        data: {
          ...(dto.slug !== undefined ? { slug: dto.slug } : {}),
          ...(dto.nameEn !== undefined ? { nameEn: dto.nameEn } : {}),
          ...(dto.nameSi !== undefined ? { nameSi: dto.nameSi } : {}),
          ...(dto.areaEn !== undefined ? { areaEn: dto.areaEn } : {}),
          ...(dto.areaSi !== undefined ? { areaSi: dto.areaSi } : {}),
          ...(dto.districtEn !== undefined ? { districtEn: dto.districtEn } : {}),
          ...(dto.districtSi !== undefined ? { districtSi: dto.districtSi } : {}),
          ...(dto.shortDescEn !== undefined ? { shortDescEn: dto.shortDescEn } : {}),
          ...(dto.shortDescSi !== undefined ? { shortDescSi: dto.shortDescSi } : {}),
          ...(dto.campingCategory !== undefined ? { campingCategory: dto.campingCategory } : {}),
          ...(dto.authorityName !== undefined ? { authorityName: dto.authorityName } : {}),
          ...(dto.permitRequired !== undefined ? { permitRequired: dto.permitRequired } : {}),
          ...(dto.permitSummaryEn !== undefined ? { permitSummaryEn: dto.permitSummaryEn } : {}),
          ...(dto.permitSummarySi !== undefined ? { permitSummarySi: dto.permitSummarySi } : {}),
          ...(dto.priceAmount !== undefined ? { priceAmount: dto.priceAmount } : {}),
          ...(dto.priceCurrency !== undefined ? { priceCurrency: dto.priceCurrency } : {}),
          ...(dto.priceNoteEn !== undefined ? { priceNoteEn: dto.priceNoteEn } : {}),
          ...(dto.priceNoteSi !== undefined ? { priceNoteSi: dto.priceNoteSi } : {}),
          ...(dto.facilities !== undefined ? { facilities: dto.facilities } : {}),
          ...(dto.latitude !== undefined ? { latitude: dto.latitude } : {}),
          ...(dto.longitude !== undefined ? { longitude: dto.longitude } : {}),
          ...(dto.suppressExactCoords !== undefined
            ? {
                suppressExactCoords: dto.suppressExactCoords,
                coordinatePrecision: nextSuppress
                  ? CoordinatePrecision.APPROXIMATE
                  : (dto.coordinatePrecision ?? existing.coordinatePrecision),
              }
            : dto.coordinatePrecision !== undefined
              ? {
                  coordinatePrecision: nextSuppress
                    ? CoordinatePrecision.APPROXIMATE
                    : dto.coordinatePrecision,
                }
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
        if (nextLat != null && nextLng != null) {
          await tx.$executeRaw(
            Prisma.sql`
              UPDATE "camping_sites"
              SET "location" = ST_SetSRID(ST_MakePoint(${nextLng}, ${nextLat}), 4326)::geography
              WHERE "id" = ${id}::uuid
            `,
          );
        } else {
          await tx.$executeRaw(
            Prisma.sql`
              UPDATE "camping_sites"
              SET "location" = NULL
              WHERE "id" = ${id}::uuid
            `,
          );
        }
      }

      await this.auditService.record(tx, {
        actor,
        action: 'CAMPING_SITE_UPDATED',
        entityType: 'CAMPING_SITE',
        entityId: id,
        summary: `Updated camping site "${updated.nameEn}" (${updated.slug})`,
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

  public async approve(
    id: string,
    dto: ApproveModerationDto,
    actor: AuthenticatedUser,
    trace: RequestTrace,
  ): Promise<AdminCampingSiteDto> {
    const existing = await this.prisma.campingSite.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Camping site not found');
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.campingSite.update({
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
        action: 'CAMPING_SITE_APPROVED',
        entityType: 'CAMPING_SITE',
        entityId: id,
        summary: `Approved camping site "${existing.nameEn}" for moderation eligibility${dto.note ? `: ${dto.note}` : ''}`,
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
  ): Promise<AdminCampingSiteDto> {
    const existing = await this.prisma.campingSite.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Camping site not found');
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.campingSite.update({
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
        action: 'CAMPING_SITE_REJECTED',
        entityType: 'CAMPING_SITE',
        entityId: id,
        summary: `Rejected camping site "${existing.nameEn}": ${dto.reason}`,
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
  ): Promise<AdminCampingSiteDto> {
    const existing = await this.prisma.campingSite.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Camping site not found');
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.campingSite.update({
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
        action: 'CAMPING_SITE_ARCHIVED',
        entityType: 'CAMPING_SITE',
        entityId: id,
        summary: `Archived camping site "${existing.nameEn}" (set PRIVATE and PERMANENTLY_CLOSED)`,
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
    row: Prisma.CampingSiteGetPayload<{ include: { media: { select: { isPrimary: true } } } }>,
  ): AdminCampingSiteDto {
    return {
      id: row.id,
      slug: row.slug,
      nameEn: row.nameEn,
      nameSi: row.nameSi,
      areaEn: row.areaEn,
      areaSi: row.areaSi,
      districtEn: row.districtEn,
      districtSi: row.districtSi,
      shortDescEn: row.shortDescEn,
      shortDescSi: row.shortDescSi,
      campingCategory: row.campingCategory,
      authorityName: row.authorityName,
      permitRequired: row.permitRequired,
      permitSummaryEn: row.permitSummaryEn,
      permitSummarySi: row.permitSummarySi,
      priceAmount: row.priceAmount ? Number(row.priceAmount) : null,
      priceCurrency: row.priceCurrency,
      priceNoteEn: row.priceNoteEn,
      priceNoteSi: row.priceNoteSi,
      facilities: row.facilities,
      latitude: row.latitude,
      longitude: row.longitude,
      suppressExactCoords: row.suppressExactCoords,
      coordinatePrecision: row.coordinatePrecision,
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
