import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '@/app.module';
import { PrismaService } from '@/database/prisma.service';
import { createGlobalValidationPipe } from '@/common/pipes/validation.pipe';

const image = {
  id: 'image',
  entityType: 'DESTINATION',
  entityId: 'd',
  destinationId: 'd',
  moderationStatus: 'APPROVED',
  resourceType: 'IMAGE',
  isPrimary: true,
  sortOrder: 0,
  secureUrl: 'https://res.cloudinary.com/demo/image/upload/v1/destination.jpg',
  publicId: 'destination',
  altTextEn: 'Ella hills',
  altTextSi: 'ඇල්ල කඳු',
  captionEn: 'Recorded caption',
  captionSi: null,
  width: 1200,
  height: 800,
};
const base = {
  id: 'd',
  slug: 'ella',
  nameEn: 'Ella',
  nameSi: 'ඇල්ල',
  districtEn: 'Badulla',
  districtSi: 'බදුල්ල',
  provinceEn: 'Uva Province',
  shortDescEn: 'Public valley town',
  shortDescSi: 'කඳුකර නගරය',
  kind: 'DESTINATION',
  category: { slug: 'destinations', nameEn: 'Destinations', nameSi: 'ගමනාන්ත', isActive: true },
  verificationStatus: 'COMMUNITY_REPORTED',
  sourceName: 'Community reference',
  sourceUrl: 'https://example.com/source',
  lastVerifiedAt: null,
  updatedAt: new Date('2026-12-12T00:00:00Z'),
  visitingGuidanceEn: 'Recorded guidance',
  visitingGuidanceSi: null,
  media: [image],
  moderationStatus: 'APPROVED',
  operationalStatus: 'ACTIVE',
  visibility: 'PUBLIC',
  latitude: 6.87654321,
  longitude: 81.12345678,
  provenanceNotes: 'private notes',
  reviewedById: 'private-admin',
  rejectionReason: 'private reason',
};

describe('Destination Details public HTTP contract', () => {
  let app: INestApplication;
  let record: typeof base | null;
  const findFirst = jest.fn(async ({ where }: { where: Record<string, string> }) =>
    record && Object.entries(where).every(([k, v]) => record?.[k as keyof typeof base] === v)
      ? record
      : null,
  );
  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue({ $connect: jest.fn(), $disconnect: jest.fn(), destination: { findFirst } })
      .compile();
    app = module.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(createGlobalValidationPipe());
    await app.init();
  });
  beforeEach(() => {
    record = { ...base, media: [image] };
    findFirst.mockClear();
  });
  afterAll(async () => app.close());
  it('allows guests, uses the shared envelope and never returns hidden coordinates or moderation data', async () => {
    const { body } = await request(app.getHttpServer())
      .get('/api/v1/destinations/ella')
      .expect(200);
    expect(body.success).toBe(true);
    expect(body.data.name).toBe('Ella');
    expect(body.data.detailRoute).toBe('/destinations/ella');
    expect(body.data.verificationStatus).toBe('COMMUNITY_REPORTED');
    expect(body.data.gallery).toHaveLength(1);
    for (const key of [
      'latitude',
      'longitude',
      'location',
      'provenanceNotes',
      'reviewedById',
      'rejectionReason',
      'rating',
      'fees',
      'facilities',
      'activities',
    ])
      expect(body.data).not.toHaveProperty(key);
    expect(JSON.stringify(body)).not.toContain('6.87654321');
    expect(findFirst.mock.calls[0][0].where).toEqual({
      slug: 'ella',
      moderationStatus: 'APPROVED',
      operationalStatus: 'ACTIVE',
      visibility: 'PUBLIC',
    });
    const call = findFirst.mock.calls[0][0] as unknown as { select: Record<string, unknown> };
    expect(call.select).not.toHaveProperty('latitude');
    expect(call.select).not.toHaveProperty('longitude');
  });
  it.each([
    { moderationStatus: 'PENDING' },
    { moderationStatus: 'REJECTED' },
    { visibility: 'PRIVATE' },
    { visibility: 'PROTECTED_SENSITIVE' },
    { visibility: 'RESTRICTED' },
    { operationalStatus: 'PERMANENTLY_CLOSED' },
  ])('uses a generic 404 for hidden records %j', async (patch) => {
    record = { ...base, ...patch };
    const { body } = await request(app.getHttpServer())
      .get('/api/v1/destinations/ella')
      .expect(404);
    expect(body.error.message).toBe('Destination not found');
    expect(body).not.toHaveProperty('data');
  });
  it('uses the same generic missing response', async () => {
    record = null;
    const { body } = await request(app.getHttpServer())
      .get('/api/v1/destinations/ella')
      .expect(404);
    expect(body.error.message).toBe('Destination not found');
  });
  it('omits all coordinates even when precision is approximate and the record is public', async () => {
    const { body } = await request(app.getHttpServer())
      .get('/api/v1/destinations/ella?lang=si')
      .expect(200);
    expect(body.data.name).toBe('ඇල්ල');
    expect(body.data.visitingGuidance).toBe('Recorded guidance');
    expect(body.data.gallery[0].altText).toBe('ඇල්ල කඳු');
    expect(body.data).not.toHaveProperty('coordinates');
  });
  it('filters pending, unassociated and non-image media and hides inactive categories', async () => {
    record = {
      ...base,
      category: { ...base.category, isActive: false },
      media: [
        { ...image, moderationStatus: 'PENDING' },
        { ...image, entityId: 'other' },
        { ...image, destinationId: 'other' },
        { ...image, resourceType: 'VIDEO' },
      ],
    };
    const { body } = await request(app.getHttpServer())
      .get('/api/v1/destinations/ella')
      .expect(200);
    expect(body.data.gallery).toEqual([]);
    expect(body.data.primaryImage).toBeNull();
    expect(body.data.categoryName).toBeNull();
  });
  it('omits unsafe source URLs', async () => {
    record = { ...base, sourceUrl: 'javascript:alert(1)' };
    const { body } = await request(app.getHttpServer())
      .get('/api/v1/destinations/ella')
      .expect(200);
    expect(body.data.sourceUrl).toBeNull();
  });
  it.each(['lang=fr', 'extra=true'])('validates unsupported query input %s', async (query) => {
    await request(app.getHttpServer())
      .get('/api/v1/destinations/ella?' + query)
      .expect(400);
  });
  it('rejects malformed slugs as unavailable without a database lookup', async () => {
    await request(app.getHttpServer()).get('/api/v1/destinations/INVALID_slug').expect(404);
    expect(findFirst).not.toHaveBeenCalled();
  });
});
