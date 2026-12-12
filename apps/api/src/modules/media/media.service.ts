import { randomUUID } from 'node:crypto';
import { Injectable, NotFoundException } from '@nestjs/common';
import { MediaEntityType, MediaResourceKind, ModerationStatus } from '@prisma/client';
import { PrismaService } from '@/database/prisma.service';
import { CloudinaryService } from '@/integrations/cloudinary/cloudinary.service';
import type { AssociateMediaDto, SignMediaUploadDto } from '@/modules/media/dto/media.dto';

export interface MissingPhotoManifestItem {
  entityType: 'DESTINATION' | 'CAMPING_SITE';
  id: string;
  slug: string;
  nameEn: string;
  districtEn: string;
  recommendedFolder: string;
  suggestedFilename: string;
}

@Injectable()
export class MediaService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  public async createSignedUpload(dto: SignMediaUploadDto) {
    const target = await this.resolveTargetEntity(dto.entityType, dto.entitySlug);
    const folder =
      dto.entityType === MediaEntityType.DESTINATION
        ? `sl-travel/destinations/${target.slug}`
        : `sl-travel/camping-sites/${target.slug}`;

    const signed = this.cloudinaryService.createSignedUploadParams({
      folder,
      resourceType: dto.resourceType === MediaResourceKind.VIDEO ? 'video' : 'image',
    });

    return {
      ...signed,
      entityId: target.id,
      entitySlug: target.slug,
      entityType: dto.entityType,
    };
  }

  public async associateAsset(dto: AssociateMediaDto, uploadedById: string) {
    const target = await this.resolveTargetEntity(dto.entityType, dto.entitySlug);
    const isPrimary = dto.isPrimary ?? true;

    return this.prisma.$transaction(async (tx) => {
      if (isPrimary) {
        await tx.mediaAsset.updateMany({
          where: {
            entityType: dto.entityType,
            entityId: target.id,
            isPrimary: true,
          },
          data: { isPrimary: false },
        });
      }

      const existing = await tx.mediaAsset.findUnique({
        where: {
          provider_publicId: {
            provider: 'CLOUDINARY',
            publicId: dto.publicId,
          },
        },
      });

      if (existing) {
        return tx.mediaAsset.update({
          where: { id: existing.id },
          data: {
            entityType: dto.entityType,
            entityId: target.id,
            destinationId: dto.entityType === MediaEntityType.DESTINATION ? target.id : null,
            campingSiteId: dto.entityType === MediaEntityType.CAMPING_SITE ? target.id : null,
            secureUrl: dto.secureUrl,
            format: dto.format ?? existing.format,
            width: dto.width ?? existing.width,
            height: dto.height ?? existing.height,
            bytes: dto.bytes ?? existing.bytes,
            altTextEn: dto.altTextEn,
            altTextSi: dto.altTextSi ?? existing.altTextSi,
            isPrimary,
            sortOrder: dto.sortOrder ?? existing.sortOrder,
            moderationStatus: ModerationStatus.APPROVED,
            uploadedById,
          },
        });
      }

      return tx.mediaAsset.create({
        data: {
          id: randomUUID(),
          entityType: dto.entityType,
          entityId: target.id,
          destinationId: dto.entityType === MediaEntityType.DESTINATION ? target.id : null,
          campingSiteId: dto.entityType === MediaEntityType.CAMPING_SITE ? target.id : null,
          provider: 'CLOUDINARY',
          publicId: dto.publicId,
          secureUrl: dto.secureUrl,
          resourceType: MediaResourceKind.IMAGE,
          format: dto.format,
          width: dto.width,
          height: dto.height,
          bytes: dto.bytes,
          altTextEn: dto.altTextEn,
          altTextSi: dto.altTextSi,
          isPrimary,
          sortOrder: dto.sortOrder ?? 0,
          moderationStatus: ModerationStatus.APPROVED,
          uploadedById,
        },
      });
    });
  }

  public async setPrimaryAsset(assetId: string) {
    const asset = await this.prisma.mediaAsset.findUnique({ where: { id: assetId } });
    if (!asset) {
      throw new NotFoundException('Media asset not found');
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.mediaAsset.updateMany({
        where: {
          entityType: asset.entityType,
          entityId: asset.entityId,
          isPrimary: true,
        },
        data: { isPrimary: false },
      });

      return tx.mediaAsset.update({
        where: { id: asset.id },
        data: { isPrimary: true },
      });
    });
  }

  public async deleteAsset(
    assetId: string,
  ): Promise<{ deleted: true; cloudinaryDeleted: boolean }> {
    const asset = await this.prisma.mediaAsset.findUnique({ where: { id: assetId } });
    if (!asset) {
      throw new NotFoundException('Media asset not found');
    }

    let cloudinaryDeleted = false;
    if (asset.provider === 'CLOUDINARY' && this.cloudinaryService.isConfigured()) {
      const result = await this.cloudinaryService.deleteAsset(
        asset.publicId,
        asset.resourceType === MediaResourceKind.VIDEO ? 'video' : 'image',
      );
      cloudinaryDeleted = result.deleted;
    }

    await this.prisma.mediaAsset.delete({ where: { id: asset.id } });
    return { deleted: true, cloudinaryDeleted };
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

    throw new NotFoundException(`Unsupported media entity type "${entityType}"`);
  }
}
