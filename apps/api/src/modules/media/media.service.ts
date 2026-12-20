import { randomUUID } from 'node:crypto';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { MediaEntityType, MediaResourceKind, ModerationStatus } from '@prisma/client';
import type { AdminMediaAssetDto } from '@sl-travel/shared-types';
import type { AuthenticatedUser } from '@/common/decorators/current-user.decorator';
import { PrismaService } from '@/database/prisma.service';
import { CloudinaryService } from '@/integrations/cloudinary/cloudinary.service';
import type { RequestTrace } from '@/modules/admin/admin-destinations.service';
import { AuditService } from '@/modules/admin/audit.service';
import type {
  AssociateMediaDto,
  CleanupOrphanMediaDto,
  DeleteMediaQueryDto,
  MediaEntityQueryDto,
  ReorderMediaDto,
  SignMediaUploadDto,
  UpdateMediaMetadataDto,
} from '@/modules/media/dto/media.dto';
import { toAdminMediaDto } from '@/modules/media/media.mapper';

export interface MissingPhotoManifestItem {
  entityType: 'DESTINATION' | 'CAMPING_SITE';
  id: string;
  slug: string;
  nameEn: string;
  districtEn: string;
  recommendedFolder: string;
  suggestedFilename: string;
}

const MAX_GALLERY_ITEMS_PER_ENTITY = 20;

@Injectable()
export class MediaService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinaryService: CloudinaryService,
    private readonly auditService: AuditService,
  ) {}

  public async createSignedUpload(dto: SignMediaUploadDto) {
    const maxFileBytes = this.cloudinaryService.getMaxFileBytes();
    const maxBatch = this.cloudinaryService.getMaxFilesPerRequest();

    if (dto.fileSizeBytes > maxFileBytes) {
      throw new BadRequestException(
        `File size (${dto.fileSizeBytes} bytes) exceeds maximum allowed limit (${maxFileBytes} bytes).`,
      );
    }

    if ((dto.batchCount ?? 1) > maxBatch) {
      throw new BadRequestException(
        `Cannot upload more than ${maxBatch} images in a single batch request.`,
      );
    }

    const target = await this.resolveTargetEntity(dto.entityType, dto.entitySlug);
    const existingCount = await this.prisma.mediaAsset.count({
      where: { entityType: dto.entityType, entityId: target.id },
    });

    if (existingCount >= MAX_GALLERY_ITEMS_PER_ENTITY) {
      throw new ConflictException(
        `Gallery limit reached (${MAX_GALLERY_ITEMS_PER_ENTITY} assets per record). Remove unused images first.`,
      );
    }

    const folder = this.buildControlledFolder(dto.entityType, target.slug);

    const signed = this.cloudinaryService.createSignedUploadParams({
      folder,
      resourceType: 'image',
    });

    return {
      ...signed,
      entityId: target.id,
      entitySlug: target.slug,
      entityType: dto.entityType,
    };
  }

  public async associateAsset(
    dto: AssociateMediaDto,
    actor: AuthenticatedUser,
    trace: RequestTrace = {},
  ): Promise<AdminMediaAssetDto> {
    const target = await this.resolveTargetEntity(dto.entityType, dto.entitySlug);
    const expectedPrefix = `${this.buildControlledFolder(dto.entityType, target.slug)}/`;

    if (dto.publicId.includes('..') || !dto.publicId.startsWith(expectedPrefix)) {
      throw new BadRequestException(
        `Invalid Cloudinary publicId folder prefix. Expected asset under "${expectedPrefix}".`,
      );
    }

    const cloudName = this.cloudinaryService.getCloudName();
    if (!cloudName || !dto.secureUrl.startsWith(`https://res.cloudinary.com/${cloudName}/`)) {
      throw new BadRequestException(
        'Delivery URL must point to the configured Cloudinary cloud over HTTPS.',
      );
    }

    const existingForPublicId = await this.prisma.mediaAsset.findUnique({
      where: {
        provider_publicId: {
          provider: 'CLOUDINARY',
          publicId: dto.publicId,
        },
      },
    });

    if (
      existingForPublicId &&
      (existingForPublicId.entityType !== dto.entityType ||
        existingForPublicId.entityId !== target.id)
    ) {
      throw new ConflictException(
        'This Cloudinary asset is already associated with another Destination or Camping Site.',
      );
    }

    if (!existingForPublicId) {
      const entityCount = await this.prisma.mediaAsset.count({
        where: { entityType: dto.entityType, entityId: target.id },
      });
      if (entityCount >= MAX_GALLERY_ITEMS_PER_ENTITY) {
        throw new ConflictException(
          `Gallery limit reached (${MAX_GALLERY_ITEMS_PER_ENTITY} assets per record).`,
        );
      }
    }

    // Authoritatively verify asset ownership, format, byte size & pixel dimensions from Cloudinary.
    const verified = await this.cloudinaryService.verifyUploadedAsset(dto.publicId, 'image');
    if (dto.assetId && dto.assetId !== verified.assetId) {
      throw new BadRequestException('Cloudinary asset ID mismatch.');
    }
    // Default isPrimary to false so first/new uploads do not silently override primary rules.
    const isPrimary = dto.isPrimary ?? existingForPublicId?.isPrimary ?? false;

    try {
      const saved = await this.prisma.$transaction(async (tx) => {
        if (isPrimary) {
          await tx.mediaAsset.updateMany({
            where: {
              entityType: dto.entityType,
              entityId: target.id,
              isPrimary: true,
              ...(existingForPublicId ? { id: { not: existingForPublicId.id } } : {}),
            },
            data: { isPrimary: false },
          });
        }

        let record;
        if (existingForPublicId) {
          record = await tx.mediaAsset.update({
            where: { id: existingForPublicId.id },
            data: {
              destinationId: dto.entityType === MediaEntityType.DESTINATION ? target.id : null,
              campingSiteId: dto.entityType === MediaEntityType.CAMPING_SITE ? target.id : null,
              nearbyPlaceId: dto.entityType === MediaEntityType.NEARBY_PLACE ? target.id : null,
              secureUrl: verified.secureUrl,
              format: verified.format,
              width: verified.width,
              height: verified.height,
              bytes: verified.bytes,
              altTextEn: dto.altTextEn,
              altTextSi: dto.altTextSi ?? existingForPublicId.altTextSi,
              captionEn: dto.captionEn ?? existingForPublicId.captionEn,
              captionSi: dto.captionSi ?? existingForPublicId.captionSi,
              isPrimary,
              sortOrder: dto.sortOrder ?? existingForPublicId.sortOrder,
              moderationStatus: ModerationStatus.APPROVED,
              uploadedById: actor.id,
            },
          });
        } else {
          let nextOrder = dto.sortOrder;
          if (nextOrder === undefined) {
            const agg = await tx.mediaAsset.aggregate({
              where: { entityType: dto.entityType, entityId: target.id },
              _max: { sortOrder: true },
            });
            nextOrder = (agg._max.sortOrder ?? -1) + 1;
          }

          record = await tx.mediaAsset.create({
            data: {
              id: randomUUID(),
              entityType: dto.entityType,
              entityId: target.id,
              destinationId: dto.entityType === MediaEntityType.DESTINATION ? target.id : null,
              campingSiteId: dto.entityType === MediaEntityType.CAMPING_SITE ? target.id : null,
              nearbyPlaceId: dto.entityType === MediaEntityType.NEARBY_PLACE ? target.id : null,
              provider: 'CLOUDINARY',
              publicId: verified.publicId,
              secureUrl: verified.secureUrl,
              resourceType: MediaResourceKind.IMAGE,
              format: verified.format,
              width: verified.width,
              height: verified.height,
              bytes: verified.bytes,
              altTextEn: dto.altTextEn,
              altTextSi: dto.altTextSi ?? null,
              captionEn: dto.captionEn ?? null,
              captionSi: dto.captionSi ?? null,
              isPrimary,
              sortOrder: nextOrder,
              moderationStatus: ModerationStatus.APPROVED,
              uploadedById: actor.id,
            },
          });
        }

        await this.auditService.record(tx, {
          actor,
          action: 'MEDIA_UPLOAD_ASSOCIATED',
          entityType: dto.entityType,
          entityId: target.id,
          summary: `Associated Cloudinary asset "${verified.publicId}" (${verified.format}, ${verified.width}x${verified.height})`,
          changesAfter: {
            mediaAssetId: record.id,
            publicId: record.publicId,
            isPrimary: record.isPrimary,
            sortOrder: record.sortOrder,
          },
          requestIp: trace.ip,
          userAgent: trace.userAgent,
        });

        return record;
      });

      return toAdminMediaDto(saved);
    } catch (err) {
      // A concurrent association may have committed this same asset. Never delete an upload
      // on persistence failure: a timeout can occur after commit and retries must remain safe.
      if (typeof err === 'object' && err !== null && 'code' in err && err.code === 'P2002') {
        const linked = await this.prisma.mediaAsset.findUnique({
          where: { provider_publicId: { provider: 'CLOUDINARY', publicId: dto.publicId } },
        });
        if (linked?.entityType === dto.entityType && linked.entityId === target.id) {
          return toAdminMediaDto(linked);
        }
      }
      throw err;
    }
  }

  public async listForEntity(query: MediaEntityQueryDto): Promise<AdminMediaAssetDto[]> {
    let entityId = query.entityId;
    if (!entityId && query.entitySlug) {
      const target = await this.resolveTargetEntity(query.entityType, query.entitySlug);
      entityId = target.id;
    }

    if (!entityId) {
      throw new BadRequestException('Either entityId or entitySlug is required.');
    }

    const rows = await this.prisma.mediaAsset.findMany({
      where: {
        entityType: query.entityType,
        entityId,
      },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });

    return rows.map(toAdminMediaDto);
  }

  public async getById(assetId: string): Promise<AdminMediaAssetDto> {
    const asset = await this.prisma.mediaAsset.findUnique({ where: { id: assetId } });
    if (!asset) {
      throw new NotFoundException('Media asset not found');
    }
    return toAdminMediaDto(asset);
  }

  public async updateMetadata(
    assetId: string,
    dto: UpdateMediaMetadataDto,
    actor: AuthenticatedUser,
    trace: RequestTrace = {},
  ): Promise<AdminMediaAssetDto> {
    const existing = await this.prisma.mediaAsset.findUnique({ where: { id: assetId } });
    if (!existing) {
      throw new NotFoundException('Media asset not found');
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const record = await tx.mediaAsset.update({
        where: { id: assetId },
        data: {
          ...(dto.altTextEn !== undefined ? { altTextEn: dto.altTextEn } : {}),
          ...(dto.altTextSi !== undefined ? { altTextSi: dto.altTextSi } : {}),
          ...(dto.captionEn !== undefined ? { captionEn: dto.captionEn } : {}),
          ...(dto.captionSi !== undefined ? { captionSi: dto.captionSi } : {}),
          ...(dto.moderationStatus !== undefined ? { moderationStatus: dto.moderationStatus } : {}),
        },
      });

      await this.auditService.record(tx, {
        actor,
        action: 'MEDIA_METADATA_UPDATED',
        entityType: existing.entityType,
        entityId: existing.entityId,
        summary: `Updated media metadata for "${existing.publicId}"`,
        changesBefore: {
          altTextEn: existing.altTextEn,
          captionEn: existing.captionEn,
          moderationStatus: existing.moderationStatus,
        },
        changesAfter: {
          altTextEn: record.altTextEn,
          captionEn: record.captionEn,
          moderationStatus: record.moderationStatus,
        },
        requestIp: trace.ip,
        userAgent: trace.userAgent,
      });

      return record;
    });

    return toAdminMediaDto(updated);
  }

  public async reorderGallery(
    dto: ReorderMediaDto,
    actor: AuthenticatedUser,
    trace: RequestTrace = {},
  ): Promise<AdminMediaAssetDto[]> {
    const uniqueIds = new Set(dto.orderedIds);
    if (uniqueIds.size !== dto.orderedIds.length) {
      throw new BadRequestException('orderedIds must not contain duplicates.');
    }

    const existingAssets = await this.prisma.mediaAsset.findMany({
      where: {
        entityType: dto.entityType,
        entityId: dto.entityId,
      },
      select: { id: true },
    });

    const entityIdSet = new Set(existingAssets.map((a) => a.id));
    if (
      dto.orderedIds.some((id) => !entityIdSet.has(id)) ||
      dto.orderedIds.length !== existingAssets.length
    ) {
      throw new BadRequestException(
        'orderedIds must contain every media asset belonging to this entity and no foreign IDs.',
      );
    }

    await this.prisma.$transaction(async (tx) => {
      for (const [index, id] of dto.orderedIds.entries()) {
        await tx.mediaAsset.update({
          where: { id },
          data: { sortOrder: index },
        });
      }

      await this.auditService.record(tx, {
        actor,
        action: 'MEDIA_GALLERY_REORDERED',
        entityType: dto.entityType,
        entityId: dto.entityId,
        summary: `Reordered ${dto.orderedIds.length} gallery image(s)`,
        changesAfter: { orderedIds: dto.orderedIds },
        requestIp: trace.ip,
        userAgent: trace.userAgent,
      });
    });

    return this.listForEntity({ entityType: dto.entityType, entityId: dto.entityId });
  }

  public async setPrimaryAsset(
    assetId: string,
    actor: AuthenticatedUser,
    trace: RequestTrace = {},
  ): Promise<AdminMediaAssetDto> {
    const asset = await this.prisma.mediaAsset.findUnique({ where: { id: assetId } });
    if (!asset) {
      throw new NotFoundException('Media asset not found');
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      await tx.mediaAsset.updateMany({
        where: {
          entityType: asset.entityType,
          entityId: asset.entityId,
          isPrimary: true,
        },
        data: { isPrimary: false },
      });

      const nextPrimary = await tx.mediaAsset.update({
        where: { id: asset.id },
        data: { isPrimary: true },
      });

      await this.auditService.record(tx, {
        actor,
        action: 'MEDIA_PRIMARY_CHANGED',
        entityType: asset.entityType,
        entityId: asset.entityId,
        summary: `Set "${asset.publicId}" as primary cover photo`,
        changesAfter: { primaryMediaAssetId: asset.id },
        requestIp: trace.ip,
        userAgent: trace.userAgent,
      });

      return nextPrimary;
    });

    return toAdminMediaDto(updated);
  }

  public async deleteAsset(
    assetId: string,
    query: DeleteMediaQueryDto,
    actor: AuthenticatedUser,
    trace: RequestTrace = {},
  ): Promise<{ deleted: true; cloudinaryDeleted: boolean }> {
    const asset = await this.prisma.mediaAsset.findUnique({ where: { id: assetId } });
    if (!asset) {
      throw new NotFoundException('Media asset not found');
    }

    if (
      (query.entityType && asset.entityType !== query.entityType) ||
      (query.entityId && asset.entityId !== query.entityId)
    ) {
      throw new NotFoundException('Media asset does not belong to the specified entity');
    }

    if (asset.isPrimary && !query.confirmPrimaryDelete) {
      throw new ConflictException(
        'Cannot remove an active primary image without explicit confirmation or setting a replacement primary image first.',
      );
    }

    let cloudinaryDeleted = false;
    if (asset.provider === 'CLOUDINARY') {
      const result = await this.cloudinaryService.deleteAsset(
        asset.publicId,
        asset.resourceType === MediaResourceKind.VIDEO ? 'video' : 'image',
      );
      if (!result.deleted) {
        throw new ServiceUnavailableException(
          'Cloudinary rejected asset deletion; database association was retained.',
        );
      }
      cloudinaryDeleted = result.deleted;
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.mediaAsset.delete({ where: { id: asset.id } });
      await this.auditService.record(tx, {
        actor,
        action: 'MEDIA_DELETED',
        entityType: asset.entityType,
        entityId: asset.entityId,
        summary: `Deleted media asset "${asset.publicId}" (wasPrimary=${String(asset.isPrimary)})`,
        changesBefore: {
          mediaAssetId: asset.id,
          publicId: asset.publicId,
          isPrimary: asset.isPrimary,
        },
        requestIp: trace.ip,
        userAgent: trace.userAgent,
      });
    });

    return { deleted: true, cloudinaryDeleted };
  }

  public async cleanupOrphanAsset(
    dto: CleanupOrphanMediaDto,
    actor: AuthenticatedUser,
    trace: RequestTrace = {},
  ): Promise<{ cleaned: boolean }> {
    const target = await this.resolveTargetEntity(dto.entityType, dto.entitySlug);
    const expectedPrefix = `${this.buildControlledFolder(dto.entityType, target.slug)}/`;

    if (dto.publicId.includes('..') || !dto.publicId.startsWith(expectedPrefix)) {
      throw new BadRequestException('publicId must match the target entity Cloudinary folder.');
    }

    const persisted = await this.prisma.mediaAsset.findUnique({
      where: {
        provider_publicId: { provider: 'CLOUDINARY', publicId: dto.publicId },
      },
    });
    if (persisted) {
      throw new ConflictException(
        'This asset is already persisted in the database. Use DELETE /admin/media/:id instead.',
      );
    }

    const res = await this.cloudinaryService.deleteAsset(dto.publicId, 'image');
    await this.prisma.$transaction(async (tx) => {
      await this.auditService.record(tx, {
        actor,
        action: 'MEDIA_ORPHAN_CLEANUP',
        entityType: dto.entityType,
        entityId: target.id,
        summary: `Cleaned up unassociated Cloudinary upload "${dto.publicId}"`,
        requestIp: trace.ip,
        userAgent: trace.userAgent,
      });
    });

    return { cleaned: res.deleted };
  }

  public async getMissingPhotoManifest(): Promise<MissingPhotoManifestItem[]> {
    const [destinations, campingSites] = await Promise.all([
      this.prisma.destination.findMany({
        where: {
          media: {
            none: {
              moderationStatus: ModerationStatus.APPROVED,
              isPrimary: true,
            },
          },
        },
        orderBy: [{ isFeatured: 'desc' }, { featuredOrder: 'asc' }, { nameEn: 'asc' }],
      }),
      this.prisma.campingSite.findMany({
        where: {
          media: {
            none: {
              moderationStatus: ModerationStatus.APPROVED,
              isPrimary: true,
            },
          },
        },
        orderBy: [{ isFeatured: 'desc' }, { featuredOrder: 'asc' }, { nameEn: 'asc' }],
      }),
    ]);

    return [
      ...destinations.map((d) => ({
        entityType: 'DESTINATION' as const,
        id: d.id,
        slug: d.slug,
        nameEn: d.nameEn,
        districtEn: d.districtEn,
        recommendedFolder: `sl-travel/destinations/${d.slug}`,
        suggestedFilename: `${d.slug}-cover.jpg`,
      })),
      ...campingSites.map((c) => ({
        entityType: 'CAMPING_SITE' as const,
        id: c.id,
        slug: c.slug,
        nameEn: c.nameEn,
        districtEn: c.districtEn,
        recommendedFolder: `sl-travel/camping-sites/${c.slug}`,
        suggestedFilename: `${c.slug}-cover.jpg`,
      })),
    ];
  }

  private buildControlledFolder(entityType: MediaEntityType, slug: string): string {
    if (entityType === MediaEntityType.DESTINATION) {
      return `sl-travel/destinations/${slug}`;
    }
    if (entityType === MediaEntityType.NEARBY_PLACE) {
      return `sl-travel/nearby-places/${slug}`;
    }
    return `sl-travel/camping-sites/${slug}`;
  }

  private async resolveTargetEntity(
    entityType: MediaEntityType,
    slug: string,
  ): Promise<{ id: string; slug: string }> {
    if (entityType === MediaEntityType.DESTINATION) {
      const dest = await this.prisma.destination.findUnique({ where: { slug } });
      if (!dest) {
        throw new NotFoundException(`Destination with slug "${slug}" not found`);
      }
      return { id: dest.id, slug: dest.slug };
    }

    if (entityType === MediaEntityType.CAMPING_SITE) {
      const site = await this.prisma.campingSite.findUnique({ where: { slug } });
      if (!site) {
        throw new NotFoundException(`Camping site with slug "${slug}" not found`);
      }
      return { id: site.id, slug: site.slug };
    }

    if (entityType === MediaEntityType.NEARBY_PLACE) {
      const place = await this.prisma.nearbyPlace.findUnique({ where: { slug } });
      if (!place) {
        throw new NotFoundException(`Nearby place with slug "${slug}" not found`);
      }
      return { id: place.id, slug: place.slug };
    }

    throw new NotFoundException(`Unsupported media entity type "${entityType}"`);
  }
}
