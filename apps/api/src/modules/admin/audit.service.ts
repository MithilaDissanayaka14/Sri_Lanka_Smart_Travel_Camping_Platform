import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import type { AdminAuditLogDto, PaginatedResponse } from '@sl-travel/shared-types';
import type { AuthenticatedUser } from '@/common/decorators/current-user.decorator';
import { PrismaService } from '@/database/prisma.service';
import type { AdminAuditLogQueryDto } from '@/modules/admin/dto/admin-governance.dto';
import {
  buildPaginatedResponse,
  normalizePagination,
} from '@/modules/admin/dto/admin-pagination-query.dto';

export interface AuditRecordInput {
  actor?: AuthenticatedUser | null;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  changesBefore?: Record<string, unknown> | null;
  changesAfter?: Record<string, unknown> | null;
  requestIp?: string;
  userAgent?: string;
}

const SENSITIVE_KEYS = new Set([
  'password',
  'passwordhash',
  'refreshtoken',
  'accesstoken',
  'token',
  'tokenhash',
  'secret',
  'apikey',
  'apisecret',
  'cloudinary_api_secret',
]);

function sanitizeJsonValue(
  value: Record<string, unknown> | null | undefined,
): Prisma.InputJsonValue | undefined {
  if (!value) {
    return undefined;
  }

  const sanitized: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(value)) {
    if (SENSITIVE_KEYS.has(key.toLowerCase())) {
      continue;
    }
    if (entry instanceof Date) {
      sanitized[key] = entry.toISOString();
    } else if (entry !== undefined) {
      sanitized[key] = entry;
    }
  }
  return sanitized as Prisma.InputJsonValue;
}

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  public async record(tx: Prisma.TransactionClient, input: AuditRecordInput): Promise<void> {
    await tx.adminAuditLog.create({
      data: {
        id: randomUUID(),
        actorUserId: input.actor?.id ?? null,
        actorEmail: input.actor?.email ?? null,
        action: input.action.slice(0, 80),
        entityType: input.entityType.slice(0, 60),
        entityId: input.entityId.slice(0, 120),
        summary: input.summary.slice(0, 320),
        changesBefore: sanitizeJsonValue(input.changesBefore),
        changesAfter: sanitizeJsonValue(input.changesAfter),
        requestIp: input.requestIp?.slice(0, 64),
        userAgent: input.userAgent?.slice(0, 255),
      },
    });
  }

  public async listAuditLogs(
    query: AdminAuditLogQueryDto,
  ): Promise<PaginatedResponse<AdminAuditLogDto>> {
    const { page, limit, skip } = normalizePagination(query);

    const where: Prisma.AdminAuditLogWhereInput = {
      ...(query.action ? { action: query.action } : {}),
      ...(query.entityType ? { entityType: query.entityType } : {}),
      ...(query.actorId ? { actorUserId: query.actorId } : {}),
      ...(query.search
        ? {
            OR: [
              { summary: { contains: query.search, mode: 'insensitive' } },
              { actorEmail: { contains: query.search, mode: 'insensitive' } },
              { entityId: { contains: query.search, mode: 'insensitive' } },
              { action: { contains: query.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [rows, total] = await Promise.all([
      this.prisma.adminAuditLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.adminAuditLog.count({ where }),
    ]);

    return buildPaginatedResponse(
      rows.map((row) => ({
        id: row.id,
        actorUserId: row.actorUserId,
        actorEmail: row.actorEmail,
        action: row.action,
        entityType: row.entityType,
        entityId: row.entityId,
        summary: row.summary,
        changesBefore: (row.changesBefore as Record<string, unknown> | null) ?? null,
        changesAfter: (row.changesAfter as Record<string, unknown> | null) ?? null,
        requestIp: row.requestIp,
        createdAt: row.createdAt.toISOString(),
      })),
      total,
      page,
      limit,
    );
  }
}
