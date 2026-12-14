import { randomUUID } from 'node:crypto';
import { ServiceUnavailableException, type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import {
  Language,
  ModerationStatus,
  OperationalStatus,
  UserRole,
  VisibilityStatus,
} from '@prisma/client';
import * as argon2 from 'argon2';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { AppModule } from '@/app.module';
import { createGlobalValidationPipe } from '@/common/pipes/validation.pipe';
import { PrismaService } from '@/database/prisma.service';
import { CloudinaryService } from '@/integrations/cloudinary/cloudinary.service';

describe('Cloudinary Media Management API (e2e)', () => {
  let app: INestApplication;
  const users = new Map<string, Record<string, unknown>>();
  const tokens = new Map<string, Record<string, unknown>>();
  const mediaAssets = new Map<string, Record<string, unknown>>();
  const auditLogs: Array<Record<string, unknown>> = [];

  const destId = randomUUID();
  const campId = randomUUID();

  beforeAll(async () => {
    const adminHash = await argon2.hash('StrongAdminPass123!', { type: argon2.argon2id });
    const adminId = randomUUID();
    users.set(adminId, {
      id: adminId,
      email: 'media-admin@sltravel.test',
      passwordHash: adminHash,
      fullName: 'Media Admin',
      role: UserRole.ADMIN,
      preferredLanguage: Language.EN,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const destRecord = {
      id: destId,
      slug: 'sigiriya',
      nameEn: 'Sigiriya Rock Fortress',
      nameSi: 'සීගිරිය',
      moderationStatus: ModerationStatus.APPROVED,
      operationalStatus: OperationalStatus.ACTIVE,
      visibility: VisibilityStatus.PUBLIC,
    };

    const campRecord = {
      id: campId,
      slug: 'horton-plains-park-campsites',
      nameEn: 'Horton Plains Designated Campsites',
      nameSi: 'හෝටන් තැන්න කඳවුරු',
      moderationStatus: ModerationStatus.APPROVED,
      operationalStatus: OperationalStatus.ACTIVE,
      visibility: VisibilityStatus.PUBLIC,
    };

    const cloudinaryMock = {
      isConfigured: jest.fn().mockReturnValue(true),
      getCloudName: jest.fn().mockReturnValue('demo-cloud'),
      getMaxFileBytes: jest.fn().mockReturnValue(10 * 1024 * 1024),
      getMaxFilesPerRequest: jest.fn().mockReturnValue(5),
      createSignedUploadParams: jest.fn(({ folder }) => ({
        cloudName: 'demo-cloud',
        apiKey: 'demo-api-key',
        timestamp: 1700000000,
        signature: '1234567890abcdef1234567890abcdef12345678',
        folder,
        resourceType: 'image',
        allowedFormats: 'jpg,jpeg,png,webp',
        maxFileBytes: 10 * 1024 * 1024,
        uploadUrl: 'https://api.cloudinary.com/v1_1/demo-cloud/image/upload',
      })),
      verifyUploadedAsset: jest.fn(async (publicId: string) => ({
        publicId,
        secureUrl: `https://res.cloudinary.com/demo-cloud/image/upload/v1700/${publicId}.jpg`,
        resourceType: 'image',
        format: 'jpg',
        width: 1600,
        height: 1200,
        bytes: 420000,
      })),
      deleteAsset: jest.fn().mockResolvedValue({ deleted: true }),
    };

    const tx = {
      user: {
        findUnique: jest.fn(async ({ where }: { where: { id?: string; email?: string } }) => {
          if (where.id) return users.get(where.id) ?? null;
          if (where.email) {
            return Array.from(users.values()).find((u) => u['email'] === where.email) ?? null;
          }
          return null;
        }),
        create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
          const rec = {
            id: (data['id'] as string) ?? randomUUID(),
            ...data,
            role: data['role'] ?? UserRole.USER,
            preferredLanguage: data['preferredLanguage'] ?? Language.EN,
            isActive: true,
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          users.set(rec.id, rec);
          return rec;
        }),
      },
      refreshToken: {
        create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
          tokens.set(data['id'] as string, { ...data, revokedAt: null });
          return data;
        }),
      },
      destination: {
        findUnique: jest.fn(async ({ where }: { where: { slug?: string; id?: string } }) =>
          where.slug === destRecord.slug || where.id === destId ? destRecord : null,
        ),
        findFirst: jest.fn(async ({ where }: { where: { slug?: string } }) =>
          where.slug === destRecord.slug
            ? {
                ...destRecord,
                media: Array.from(mediaAssets.values()).filter(
                  (a) => a['destinationId'] === destId,
                ),
              }
            : null,
        ),
      },
      campingSite: {
        findUnique: jest.fn(async ({ where }: { where: { slug?: string; id?: string } }) =>
          where.slug === campRecord.slug || where.id === campId ? campRecord : null,
        ),
        findFirst: jest.fn(async ({ where }: { where: { slug?: string } }) =>
          where.slug === campRecord.slug
            ? {
                ...campRecord,
                media: Array.from(mediaAssets.values()).filter(
                  (a) => a['campingSiteId'] === campId,
                ),
              }
            : null,
        ),
      },
      mediaAsset: {
        count: jest.fn(
          async ({ where }: { where: { entityType?: string; entityId?: string } }) =>
            Array.from(mediaAssets.values()).filter(
              (a) =>
                (!where.entityType || a['entityType'] === where.entityType) &&
                (!where.entityId || a['entityId'] === where.entityId),
            ).length,
        ),
        findUnique: jest.fn(
          async ({
            where,
          }: {
            where: { id?: string; provider_publicId?: { provider: string; publicId: string } };
          }) => {
            if (where.id) return mediaAssets.get(where.id) ?? null;
            if (where.provider_publicId) {
              return (
                Array.from(mediaAssets.values()).find(
                  (a) =>
                    a['provider'] === where.provider_publicId?.provider &&
                    a['publicId'] === where.provider_publicId?.publicId,
                ) ?? null
              );
            }
            return null;
          },
        ),
        findMany: jest.fn(
          async ({ where }: { where: { entityType?: string; entityId?: string } }) =>
            Array.from(mediaAssets.values())
              .filter(
                (a) =>
                  (!where.entityType || a['entityType'] === where.entityType) &&
                  (!where.entityId || a['entityId'] === where.entityId),
              )
              .sort((a, b) => Number(a['sortOrder']) - Number(b['sortOrder'])),
        ),
        aggregate: jest.fn(async () => ({ _max: { sortOrder: mediaAssets.size - 1 } })),
        create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
          const rec: Record<string, unknown> = {
            ...data,
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          mediaAssets.set(rec['id'] as string, rec);
          return rec;
        }),
        update: jest.fn(
          async ({ where, data }: { where: { id: string }; data: Record<string, unknown> }) => {
            const prev = mediaAssets.get(where.id)!;
            const next = { ...prev, ...data, updatedAt: new Date() };
            mediaAssets.set(where.id, next);
            return next;
          },
        ),
        updateMany: jest.fn(
          async ({
            where,
            data,
          }: {
            where: { entityId?: string };
            data: Record<string, unknown>;
          }) => {
            let count = 0;
            for (const entry of mediaAssets.values()) {
              if (!where.entityId || entry['entityId'] === where.entityId) {
                Object.assign(entry, data);
                count++;
              }
            }
            return { count };
          },
        ),
        delete: jest.fn(async ({ where }: { where: { id: string } }) => {
          const existing = mediaAssets.get(where.id);
          mediaAssets.delete(where.id);
          return existing;
        }),
      },
      adminAuditLog: {
        create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
          auditLogs.push(data);
          return data;
        }),
      },
      $connect: jest.fn().mockResolvedValue(undefined),
      $disconnect: jest.fn().mockResolvedValue(undefined),
      $queryRaw: jest.fn().mockResolvedValue([{ '?column?': 1 }]),
    };

    const prismaMock = {
      ...tx,
      $transaction: jest.fn(async (cb: (t: unknown) => Promise<unknown>) => cb(tx)),
    };

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prismaMock)
      .overrideProvider(CloudinaryService)
      .useValue(cloudinaryMock)
      .compile();

    app = moduleRef.createNestApplication();
    app.use(cookieParser());
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(createGlobalValidationPipe());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('blocks unauthenticated and normal USER callers from Admin media endpoints', async () => {
    const server = app.getHttpServer();

    await request(server)
      .post('/api/v1/admin/media/sign-upload')
      .send({
        entityType: 'DESTINATION',
        entitySlug: 'sigiriya',
        mimeType: 'image/jpeg',
        fileSizeBytes: 500000,
      })
      .expect(401);

    const reg = await request(server)
      .post('/api/v1/auth/register')
      .send({
        email: 'normal-media-user@sltravel.test',
        password: 'StrongPass123!',
        fullName: 'Traveler',
      })
      .expect(201);

    const userToken = reg.body.data.tokens.accessToken as string;

    await request(server)
      .post('/api/v1/admin/media/sign-upload')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        entityType: 'DESTINATION',
        entitySlug: 'sigiriya',
        mimeType: 'image/jpeg',
        fileSizeBytes: 500000,
      })
      .expect(403);
  });

  it('returns verification failures and permits association retry of an existing upload', async () => {
    const server = app.getHttpServer();
    const login = await request(server)
      .post('/api/v1/auth/login')
      .send({ email: 'media-admin@sltravel.test', password: 'StrongAdminPass123!' })
      .expect(200);
    const token = login.body.data.tokens.accessToken as string;
    const cloudinary = app.get(CloudinaryService);
    const before = mediaAssets.size;
    (cloudinary.verifyUploadedAsset as jest.Mock).mockRejectedValueOnce(
      new ServiceUnavailableException('Cloudinary verification temporarily unavailable'),
    );
    const payload = {
      entityType: 'DESTINATION',
      entitySlug: 'sigiriya',
      publicId: 'sl-travel/destinations/sigiriya/retry-existing',
      secureUrl:
        'https://res.cloudinary.com/demo-cloud/image/upload/v1700/sl-travel/destinations/sigiriya/retry-existing.jpg',
      resourceType: 'image',
      altTextEn: 'Recovered existing upload',
    };
    const failed = await request(server)
      .post('/api/v1/admin/media/associate')
      .set('Authorization', `Bearer ${token}`)
      .send(payload)
      .expect(503);
    expect(failed.body.error.message).toContain('temporarily unavailable');
    expect(mediaAssets.size).toBe(before);
    expect(cloudinary.deleteAsset).not.toHaveBeenCalled();
    const recovered = await request(server)
      .post('/api/v1/admin/media/associate')
      .set('Authorization', `Bearer ${token}`)
      .send(payload)
      .expect(201);
    expect(recovered.body.data.entityId).toBe(destId);
    expect(mediaAssets.size).toBe(before + 1);
    // Isolate the next workflow's two-image gallery fixture (in-memory mock only).
    mediaAssets.clear();
  });

  it('executes full signed upload, verification, gallery metadata/ordering, primary selection, public delivery, and guarded deletion', async () => {
    const server = app.getHttpServer();

    const loginRes = await request(server)
      .post('/api/v1/auth/login')
      .send({ email: 'media-admin@sltravel.test', password: 'StrongAdminPass123!' })
      .expect(200);
    const adminToken = loginRes.body.data.tokens.accessToken as string;

    // Reject SVG & invalid parameters
    await request(server)
      .post('/api/v1/admin/media/sign-upload')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        entityType: 'DESTINATION',
        entitySlug: 'sigiriya',
        mimeType: 'image/svg+xml',
        fileSizeBytes: 50000,
      })
      .expect(400);

    // Valid signature request for Destination & Camping Site (without API secret in response)
    const signDest = await request(server)
      .post('/api/v1/admin/media/sign-upload')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        entityType: 'DESTINATION',
        entitySlug: 'sigiriya',
        mimeType: 'image/jpeg',
        fileSizeBytes: 420000,
      })
      .expect(201);
    expect(signDest.body.data.folder).toBe('sl-travel/destinations/sigiriya');
    expect(signDest.body.data.allowedFormats).toBe('jpg,jpeg,png,webp');

    // Associate two destination images
    const a1 = await request(server)
      .post('/api/v1/admin/media/associate')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        entityType: 'DESTINATION',
        entitySlug: 'sigiriya',
        publicId: 'sl-travel/destinations/sigiriya/photo-1',
        secureUrl:
          'https://res.cloudinary.com/demo-cloud/image/upload/v1700/sl-travel/destinations/sigiriya/photo-1.jpg',
        altTextEn: 'Sigiriya sunrise view',
        captionEn: 'North garden panorama',
      })
      .expect(201);
    expect(a1.body.data.isPrimary).toBe(false);

    const a2 = await request(server)
      .post('/api/v1/admin/media/associate')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        entityType: 'DESTINATION',
        entitySlug: 'sigiriya',
        publicId: 'sl-travel/destinations/sigiriya/photo-2',
        secureUrl:
          'https://res.cloudinary.com/demo-cloud/image/upload/v1700/sl-travel/destinations/sigiriya/photo-2.jpg',
        altTextEn: 'Sigiriya lion paw staircase',
      })
      .expect(201);

    const id1 = a1.body.data.id as string;
    const id2 = a2.body.data.id as string;

    // An existing Cloudinary upload can be associated again safely after a lost response.
    const retry = await request(server)
      .post('/api/v1/admin/media/associate')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        entityType: 'DESTINATION',
        entitySlug: 'sigiriya',
        publicId: 'sl-travel/destinations/sigiriya/photo-1',
        secureUrl: a1.body.data.secureUrl,
        altTextEn: 'Sigiriya sunrise view',
      })
      .expect(201);
    expect(retry.body.data.id).toBe(id1);
    expect(mediaAssets.size).toBe(2);
    expect(retry.body.data.entityId).toBe(destId);
    expect(mediaAssets.get(id1)?.['destinationId']).toBe(destId);

    // Duplicate cross-entity association blocked (409)
    await request(server)
      .post('/api/v1/admin/media/associate')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        entityType: 'CAMPING_SITE',
        entitySlug: 'horton-plains-park-campsites',
        publicId: 'sl-travel/destinations/sigiriya/photo-1',
        secureUrl:
          'https://res.cloudinary.com/demo-cloud/image/upload/v1700/sl-travel/destinations/sigiriya/photo-1.jpg',
        altTextEn: 'Cross-entity hijacking test',
      })
      .expect(400); // blocked at prefix guard before even DB!

    // Update alt text & captions
    const patched = await request(server)
      .patch(`/api/v1/admin/media/${id2}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ captionEn: 'Updated granite terrace caption', captionSi: 'සංශෝධිත විස්තරය' })
      .expect(200);
    expect(patched.body.data.captionEn).toBe('Updated granite terrace caption');

    // Reorder gallery [id2, id1]
    const reordered = await request(server)
      .patch('/api/v1/admin/media/reorder')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ entityType: 'DESTINATION', entityId: destId, orderedIds: [id2, id1] })
      .expect(200);
    expect(reordered.body.data.map((x: { id: string }) => x.id)).toEqual([id2, id1]);

    // Set primary image
    const prim = await request(server)
      .patch(`/api/v1/admin/media/${id2}/primary`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({})
      .expect(200);
    expect(prim.body.data.isPrimary).toBe(true);

    // Public destination gallery endpoint exposes ordered variants cleanly
    const publicGallery = await request(server)
      .get('/api/v1/destinations/sigiriya/media?lang=en')
      .expect(200);
    expect(publicGallery.body.data).toHaveLength(2);
    expect(publicGallery.body.data[0].id).toBe(id2);
    expect(publicGallery.body.data[0].url).toContain(
      'https://res.cloudinary.com/demo-cloud/image/upload/',
    );
    expect(publicGallery.body.data[0].heroUrl).toContain('c_fill,w_1920,h_1080');

    // Even if a relation includes an unapproved row, the public mapper must hide it.
    mediaAssets.get(id1)!['moderationStatus'] = ModerationStatus.PENDING;
    const approvedOnly = await request(server)
      .get('/api/v1/destinations/sigiriya/media?lang=en')
      .expect(200);
    expect(approvedOnly.body.data.map((asset: { id: string }) => asset.id)).toEqual([id2]);
    mediaAssets.get(id1)!['moderationStatus'] = ModerationStatus.APPROVED;

    // Guard against accidental primary deletion (409 unless confirmPrimaryDelete=true)
    await request(server)
      .delete(`/api/v1/admin/media/${id2}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(409);

    await request(server)
      .delete(`/api/v1/admin/media/${id2}?confirmPrimaryDelete=true`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    // Camping site association + public gallery also works cleanly
    await request(server)
      .post('/api/v1/admin/media/associate')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        entityType: 'CAMPING_SITE',
        entitySlug: 'horton-plains-park-campsites',
        publicId: 'sl-travel/camping-sites/horton-plains-park-campsites/camp-1',
        secureUrl:
          'https://res.cloudinary.com/demo-cloud/image/upload/v1700/sl-travel/camping-sites/horton-plains-park-campsites/camp-1.jpg',
        altTextEn: 'Horton Plains designated camp clearing',
        isPrimary: true,
      })
      .expect(201);

    const campGallery = await request(server)
      .get('/api/v1/camping-sites/horton-plains-park-campsites/media')
      .expect(200);
    expect(campGallery.body.data).toHaveLength(1);
    expect(campGallery.body.data[0].mapThumbnailUrl).toContain('c_fill,w_320,h_240');
  });
});
