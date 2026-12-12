import {
  BadRequestException,
  ConflictException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { MediaEntityType, MediaResourceKind, ModerationStatus, UserRole } from '@prisma/client';
import type { PrismaService } from '@/database/prisma.service';
import type { CloudinaryService } from '@/integrations/cloudinary/cloudinary.service';
import { AuditService } from '@/modules/admin/audit.service';
import { pickPrimaryPublicMedia } from '@/modules/media/media.mapper';
import { MediaService } from '@/modules/media/media.service';

const ADMIN_ACTOR = {
  id: 'admin-1',
  email: 'admin@sltravel.lk',
  role: UserRole.ADMIN,
};

describe('MediaService & Media Mapper Security Rules', () => {
  const makeMocks = () => {
    const cloudinary = {
      isConfigured: jest.fn().mockReturnValue(true),
      getCloudName: jest.fn().mockReturnValue('demo-cloud'),
      getMaxFileBytes: jest.fn().mockReturnValue(10 * 1024 * 1024),
      getMaxFilesPerRequest: jest.fn().mockReturnValue(5),
      createSignedUploadParams: jest.fn(({ folder }) => ({
        cloudName: 'demo-cloud',
        apiKey: 'demo-key',
        timestamp: 1700000000,
        signature: 'abcdef0123456789abcdef0123456789abcdef01',
        folder,
        resourceType: 'image',
        allowedFormats: 'jpg,jpeg,png,webp',
        maxFileBytes: 10 * 1024 * 1024,
        uploadUrl: 'https://api.cloudinary.com/v1_1/demo-cloud/image/upload',
      })),
      verifyUploadedAsset: jest.fn().mockResolvedValue({
        publicId: 'sl-travel/destinations/sigiriya/cover',
        secureUrl:
          'https://res.cloudinary.com/demo-cloud/image/upload/v1/sl-travel/destinations/sigiriya/cover.jpg',
        resourceType: 'image',
        format: 'jpg',
        width: 1600,
        height: 1200,
        bytes: 450000,
      }),
      deleteAsset: jest.fn().mockResolvedValue({ deleted: true }),
    } as unknown as CloudinaryService;

    const prisma = {
      destination: {
        findUnique: jest.fn().mockResolvedValue({ id: 'dest-1', slug: 'sigiriya' }),
      },
      campingSite: {
        findUnique: jest
          .fn()
          .mockResolvedValue({ id: 'camp-1', slug: 'horton-plains-park-campsites' }),
      },
      mediaAsset: {
        count: jest.fn().mockResolvedValue(0),
        findUnique: jest.fn().mockResolvedValue(null),
        findMany: jest.fn().mockResolvedValue([]),
      },
      $transaction: jest.fn(),
    } as unknown as PrismaService;

    const audit = { record: jest.fn().mockResolvedValue(undefined) } as unknown as AuditService;
    const service = new MediaService(prisma, cloudinary, audit);

    return { cloudinary, prisma, audit, service };
  };

  it('locks upload folder to entity slug and rejects oversized or excessive batch sign requests', async () => {
    const { service } = makeMocks();

    const signed = await service.createSignedUpload({
      entityType: MediaEntityType.DESTINATION,
      entitySlug: 'sigiriya',
      mimeType: 'image/jpeg',
      fileSizeBytes: 500_000,
      batchCount: 2,
    });

    expect(signed.folder).toBe('sl-travel/destinations/sigiriya');

    await expect(
      service.createSignedUpload({
        entityType: MediaEntityType.DESTINATION,
        entitySlug: 'sigiriya',
        mimeType: 'image/jpeg',
        fileSizeBytes: 15 * 1024 * 1024,
      }),
    ).rejects.toThrow(BadRequestException);

    await expect(
      service.createSignedUpload({
        entityType: MediaEntityType.DESTINATION,
        entitySlug: 'sigiriya',
        mimeType: 'image/jpeg',
        fileSizeBytes: 500_000,
        batchCount: 10,
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects folder traversal, wrong cloud URLs, and cross-entity duplicate publicIds', async () => {
    const { service, prisma } = makeMocks();

    await expect(
      service.associateAsset(
        {
          entityType: MediaEntityType.DESTINATION,
          entitySlug: 'sigiriya',
          publicId: 'sl-travel/destinations/other-place/hack',
          secureUrl:
            'https://res.cloudinary.com/demo-cloud/image/upload/v1/sl-travel/destinations/other-place/hack.jpg',
          altTextEn: 'Invalid folder attempt',
        },
        ADMIN_ACTOR,
      ),
    ).rejects.toThrow(BadRequestException);

    await expect(
      service.associateAsset(
        {
          entityType: MediaEntityType.DESTINATION,
          entitySlug: 'sigiriya',
          publicId: 'sl-travel/destinations/sigiriya/cover',
          secureUrl: 'https://res.cloudinary.com/rogue-cloud/image/upload/v1/evil.jpg',
          altTextEn: 'Wrong cloud URL',
        },
        ADMIN_ACTOR,
      ),
    ).rejects.toThrow(BadRequestException);

    (prisma.mediaAsset.findUnique as jest.Mock).mockResolvedValueOnce({
      id: 'existing-asset',
      entityType: MediaEntityType.CAMPING_SITE,
      entityId: 'camp-1',
      publicId: 'sl-travel/destinations/sigiriya/cover',
    });

    await expect(
      service.associateAsset(
        {
          entityType: MediaEntityType.DESTINATION,
          entitySlug: 'sigiriya',
          publicId: 'sl-travel/destinations/sigiriya/cover',
          secureUrl:
            'https://res.cloudinary.com/demo-cloud/image/upload/v1/sl-travel/destinations/sigiriya/cover.jpg',
          altTextEn: 'Duplicate cross-entity',
        },
        ADMIN_ACTOR,
      ),
    ).rejects.toThrow(ConflictException);
  });

  it('cleans up verified Cloudinary upload if database persistence throws inside transaction', async () => {
    const { service, prisma, cloudinary } = makeMocks();
    (prisma.$transaction as jest.Mock).mockRejectedValueOnce(new Error('DB write timeout'));

    await expect(
      service.associateAsset(
        {
          entityType: MediaEntityType.DESTINATION,
          entitySlug: 'sigiriya',
          publicId: 'sl-travel/destinations/sigiriya/cover',
          secureUrl:
            'https://res.cloudinary.com/demo-cloud/image/upload/v1/sl-travel/destinations/sigiriya/cover.jpg',
          altTextEn: 'Sigiriya fortress vista',
        },
        ADMIN_ACTOR,
      ),
    ).rejects.toThrow('DB write timeout');

    expect(cloudinary.deleteAsset).toHaveBeenCalledWith(
      'sl-travel/destinations/sigiriya/cover',
      'image',
    );
  });

  it('prevents accidental primary image deletion and aborts DB removal if Cloudinary delete fails', async () => {
    const { service, prisma, cloudinary } = makeMocks();
    (prisma.mediaAsset.findUnique as jest.Mock).mockResolvedValue({
      id: 'm-1',
      entityType: MediaEntityType.CAMPING_SITE,
      entityId: 'camp-1',
      provider: 'CLOUDINARY',
      publicId: 'sl-travel/camping-sites/horton-plains-park-campsites/main',
      resourceType: MediaResourceKind.IMAGE,
      isPrimary: true,
    });

    await expect(service.deleteAsset('m-1', {}, ADMIN_ACTOR)).rejects.toThrow(ConflictException);

    (cloudinary.deleteAsset as jest.Mock).mockResolvedValueOnce({ deleted: false });
    await expect(
      service.deleteAsset('m-1', { confirmPrimaryDelete: true }, ADMIN_ACTOR),
    ).rejects.toThrow(ServiceUnavailableException);
  });

  it('does not treat a non-primary gallery image as primary automatically', () => {
    const nonPrimaryOnly = [
      {
        id: 'm-non-primary',
        entityType: MediaEntityType.DESTINATION,
        entityId: 'd1',
        destinationId: 'd1',
        campingSiteId: null,
        provider: 'CLOUDINARY',
        publicId: 'sl-travel/destinations/sigiriya/gallery-1',
        secureUrl:
          'https://res.cloudinary.com/demo/image/upload/v1/sl-travel/destinations/sigiriya/gallery-1.jpg',
        resourceType: MediaResourceKind.IMAGE,
        format: 'jpg',
        width: 1200,
        height: 900,
        bytes: 200000,
        altTextEn: 'Gallery only',
        altTextSi: null,
        captionEn: null,
        captionSi: null,
        isPrimary: false,
        sortOrder: 0,
        moderationStatus: ModerationStatus.APPROVED,
        uploadedById: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    expect(pickPrimaryPublicMedia(nonPrimaryOnly, 'en')).toBeNull();
  });
});
