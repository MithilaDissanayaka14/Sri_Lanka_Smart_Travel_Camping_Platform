import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { ModerationStatus, type ContentSubmission, type Prisma } from '@prisma/client';
import type { AdminSubmissionDto, PaginatedResponse } from '@sl-travel/shared-types';
import type { AuthenticatedUser } from '@/common/decorators/current-user.decorator';
import { PrismaService } from '@/database/prisma.service';
import type { RequestTrace } from '@/modules/admin/admin-destinations.service';
import { AuditService } from '@/modules/admin/audit.service';
import type {
  ApproveModerationDto,
  RejectModerationDto,
} from '@/modules/admin/dto/admin-destination.dto';
import type { AdminSubmissionsQueryDto } from '@/modules/admin/dto/admin-governance.dto';
import {
  buildPaginatedResponse,
  normalizePagination,
} from '@/modules/admin/dto/admin-pagination-query.dto';

export function mapSubmissionToDto(row: ContentSubmission): AdminSubmissionDto {
  return {
    id: row.id,
    entityType: row.entityType,
    targetEntityId: row.targetEntityId,
    titleEn: row.titleEn,
    titleSi: row.titleSi,
    districtEn: row.districtEn,
    submitterName: row.submitterName,
    submitterEmail: row.submitterEmail,
    submittedById: row.submittedById,
    proposedPayload: (row.proposedPayload as Record<string, unknown>) ?? {},
    evidenceUrl: row.evidenceUrl,
    submitterNotes: row.submitterNotes,
    status: row.status,
    reviewedById: row.reviewedById,
    reviewedAt: row.reviewedAt?.toISOString() ?? null,
    decisionReason: row.decisionReason,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

@Injectable()
export class AdminSubmissionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  public async list(
    query: AdminSubmissionsQueryDto,
  ): Promise<PaginatedResponse<AdminSubmissionDto>> {
    const { page, limit, skip } = normalizePagination(query);

    const where: Prisma.ContentSubmissionWhereInput = {
      ...(query.status ? { status: query.status } : {}),
      ...(query.entityType ? { entityType: query.entityType } : {}),
      ...(query.search
        ? {
            OR: [
              { titleEn: { contains: query.search, mode: 'insensitive' } },
              { districtEn: { contains: query.search, mode: 'insensitive' } },
              { submitterName: { contains: query.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [rows, total] = await Promise.all([
      this.prisma.contentSubmission.findMany({
        where,
        orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
        skip,
        take: limit,
      }),
      this.prisma.contentSubmission.count({ where }),
    ]);

    return buildPaginatedResponse(rows.map(mapSubmissionToDto), total, page, limit);
  }

  public async getById(id: string): Promise<AdminSubmissionDto> {
    const row = await this.prisma.contentSubmission.findUnique({ where: { id } });
    if (!row) {
      throw new NotFoundException('Submission not found');
    }
    return mapSubmissionToDto(row);
  }

  public async approve(
    id: string,
    dto: ApproveModerationDto,
    actor: AuthenticatedUser,
    trace: RequestTrace,
  ): Promise<AdminSubmissionDto> {
    const updated = await this.prisma.$transaction(async (tx) => {
      const existing = await tx.contentSubmission.findUnique({ where: { id } });
      if (!existing) {
        throw new NotFoundException('Submission not found');
      }

      if (existing.status !== ModerationStatus.PENDING) {
        throw new ConflictException(`Submission has already been ${existing.status.toLowerCase()}`);
      }

      const now = new Date();
      // Atomic conditional transition guards against concurrent moderator decisions.
      const transition = await tx.contentSubmission.updateMany({
        where: { id, status: ModerationStatus.PENDING },
        data: {
          status: ModerationStatus.APPROVED,
          reviewedById: actor.id,
          reviewedAt: now,
          decisionReason: dto.note ?? null,
        },
      });

      if (transition.count !== 1) {
        throw new ConflictException('Submission state changed concurrently');
      }

      // If this submission targets an existing Destination or CampingSite, mark moderation APPROVED
      // while strictly keeping its verificationStatus unchanged (approval != official verification).
      if (existing.targetEntityId) {
        if (existing.entityType === 'DESTINATION') {
          await tx.destination.updateMany({
            where: { id: existing.targetEntityId },
            data: {
              moderationStatus: ModerationStatus.APPROVED,
              reviewedById: actor.id,
              reviewedAt: now,
              rejectionReason: null,
            },
          });
        } else {
          await tx.campingSite.updateMany({
            where: { id: existing.targetEntityId },
            data: {
              moderationStatus: ModerationStatus.APPROVED,
              reviewedById: actor.id,
              reviewedAt: now,
              rejectionReason: null,
            },
          });
        }
      }

      await this.auditService.record(tx, {
        actor,
        action: 'SUBMISSION_APPROVED',
        entityType: 'CONTENT_SUBMISSION',
        entityId: id,
        summary: `Approved ${existing.entityType} submission "${existing.titleEn}" (moderation only; official verification remains independent)`,
        changesBefore: { status: existing.status },
        changesAfter: {
          status: ModerationStatus.APPROVED,
          decisionReason: dto.note ?? null,
          targetEntityId: existing.targetEntityId,
        },
        requestIp: trace.ip,
        userAgent: trace.userAgent,
      });

      const refreshed = await tx.contentSubmission.findUnique({ where: { id } });
      if (!refreshed) {
        throw new NotFoundException('Submission not found');
      }
      return refreshed;
    });

    return mapSubmissionToDto(updated);
  }

  public async reject(
    id: string,
    dto: RejectModerationDto,
    actor: AuthenticatedUser,
    trace: RequestTrace,
  ): Promise<AdminSubmissionDto> {
    const updated = await this.prisma.$transaction(async (tx) => {
      const existing = await tx.contentSubmission.findUnique({ where: { id } });
      if (!existing) {
        throw new NotFoundException('Submission not found');
      }

      if (existing.status !== ModerationStatus.PENDING) {
        throw new ConflictException(`Submission has already been ${existing.status.toLowerCase()}`);
      }

      const now = new Date();
      const transition = await tx.contentSubmission.updateMany({
        where: { id, status: ModerationStatus.PENDING },
        data: {
          status: ModerationStatus.REJECTED,
          reviewedById: actor.id,
          reviewedAt: now,
          decisionReason: dto.reason,
        },
      });

      if (transition.count !== 1) {
        throw new ConflictException('Submission state changed concurrently');
      }

      if (existing.targetEntityId) {
        if (existing.entityType === 'DESTINATION') {
          await tx.destination.updateMany({
            where: { id: existing.targetEntityId },
            data: {
              moderationStatus: ModerationStatus.REJECTED,
              reviewedById: actor.id,
              reviewedAt: now,
              rejectionReason: dto.reason,
            },
          });
        } else {
          await tx.campingSite.updateMany({
            where: { id: existing.targetEntityId },
            data: {
              moderationStatus: ModerationStatus.REJECTED,
              reviewedById: actor.id,
              reviewedAt: now,
              rejectionReason: dto.reason,
            },
          });
        }
      }

      await this.auditService.record(tx, {
        actor,
        action: 'SUBMISSION_REJECTED',
        entityType: 'CONTENT_SUBMISSION',
        entityId: id,
        summary: `Rejected ${existing.entityType} submission "${existing.titleEn}": ${dto.reason}`,
        changesBefore: { status: existing.status },
        changesAfter: {
          status: ModerationStatus.REJECTED,
          decisionReason: dto.reason,
          targetEntityId: existing.targetEntityId,
        },
        requestIp: trace.ip,
        userAgent: trace.userAgent,
      });

      const refreshed = await tx.contentSubmission.findUnique({ where: { id } });
      if (!refreshed) {
        throw new NotFoundException('Submission not found');
      }
      return refreshed;
    });

    return mapSubmissionToDto(updated);
  }
}
