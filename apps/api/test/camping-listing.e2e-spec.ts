import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '@/app.module';
import { PrismaService } from '@/database/prisma.service';
import { createGlobalValidationPipe } from '@/common/pipes/validation.pipe';
import { PUBLIC_CAMPING } from '@/modules/camping/camping-listing.service';

const base = {
  id: 'a',
  slug: 'ella-camp',
  nameEn: 'Ella Camp',
  nameSi: 'ඇල්ල කඳවුර',
  areaEn: 'Ella',
  areaSi: 'ඇල්ල',
  districtEn: 'Badulla',
  districtSi: 'බදුල්ල',
  shortDescEn: 'Public campsite',
  shortDescSi: 'කඳවුර',
  campingCategory: 'PRIVATE',
  authorityName: null,
  permitRequired: false,
  permitSummaryEn: null,
  permitSummarySi: null,
  facilities: ['Water', 'Parking'],
  verificationStatus: 'COMMUNITY_REPORTED',
  sourceName: 'Community',
  lastVerifiedAt: null,
  updatedAt: new Date('2026-12-12'),
  ...PUBLIC_CAMPING,
  media: [],
  provenanceNotes: 'private-keyword',
  latitude: 6.8,
  longitude: 81,
  priceAmount: 100,
  priceCurrency: 'LKR',
};
type Row = Record<string, unknown>;
function matches(row: Row, where: Row): boolean {
  return Object.entries(where).every(([key, value]) => {
    if (key === 'OR') return (value as Row[]).some((v) => matches(row, v));
    if (typeof value !== 'object' || value === null) return row[key] === value;
    const condition = value as { in?: string[]; hasEvery?: string[]; contains?: string };
    if (condition.in) return condition.in.includes(row[key] as string);
    if (condition.hasEvery)
      return condition.hasEvery.every((v) => (row[key] as string[]).includes(v));
    if (condition.contains)
      return String(row[key]).toLowerCase().includes(condition.contains.toLowerCase());
    return false;
  });
}
describe('Public Camping Explorer API', () => {
  let app: INestApplication;
  let rows: Row[];
  const findMany = jest.fn(
    ({ where, orderBy, skip, take }: { where: Row; orderBy: Row[]; skip: number; take: number }) =>
      Promise.resolve(
        rows
          .filter((r) => matches(r, where))
          .sort((a, b) => {
            for (const order of orderBy) {
              const [key, direction] = Object.entries(order)[0];
              const diff = String(a[key]).localeCompare(String(b[key]));
              if (diff) return direction === 'desc' ? -diff : diff;
            }
            return 0;
          })
          .slice(skip, skip + take),
      ),
  );
  const count = jest.fn(({ where }: { where: Row }) =>
    Promise.resolve(rows.filter((r) => matches(r, where)).length),
  );
  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue({
        $connect: jest.fn(),
        $disconnect: jest.fn(),
        $transaction: (queries: Promise<unknown>[]) => Promise.all(queries),
        $queryRaw: jest.fn().mockResolvedValue([{ value: 'Water' }, { value: 'Parking' }]),
        campingSite: {
          findMany,
          count,
          groupBy: jest.fn().mockResolvedValue([{ districtEn: 'Badulla', districtSi: 'බදුල්ල' }]),
        },
      })
      .compile();
    app = module.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(createGlobalValidationPipe());
    await app.init();
  });
  beforeEach(() => {
    rows = [
      base,
      { ...base, id: 'b', slug: 'second', nameEn: 'Ella Camp' },
      { ...base, id: 'c', moderationStatus: 'PENDING' },
      { ...base, id: 'd', moderationStatus: 'REJECTED' },
      { ...base, id: 'e', visibility: 'PRIVATE' },
      { ...base, id: 'f', visibility: 'PROTECTED_SENSITIVE' },
      { ...base, id: 'g', operationalStatus: 'PERMANENTLY_CLOSED' },
    ];
    findMany.mockClear();
    count.mockClear();
  });
  afterAll(async () => app.close());
  it('allows guests and excludes every hidden status with matching row/count predicates', async () => {
    const { body } = await request(app.getHttpServer()).get('/api/v1/camping-sites').expect(200);
    expect(body.success).toBe(true);
    expect(body.data.total).toBe(2);
    expect(body.data.items.map((r: Row) => r.id)).toEqual(['a', 'b']);
    expect(findMany.mock.calls[0][0].where).toEqual(count.mock.calls[0][0].where);
    expect(findMany.mock.calls[0][0].where).toEqual(PUBLIC_CAMPING);
  });
  it('normalizes public-field search and never searches private provenance', async () => {
    const good = await request(app.getHttpServer())
      .get('/api/v1/camping-sites')
      .query({ q: '  ELLA  ' })
      .expect(200);
    expect(good.body.data.total).toBe(2);
    const hidden = await request(app.getHttpServer())
      .get('/api/v1/camping-sites')
      .query({ q: 'private-keyword' })
      .expect(200);
    expect(hidden.body.data.total).toBe(0);
    expect(JSON.stringify(findMany.mock.calls[1][0].where)).not.toContain('provenanceNotes');
  });
  it('combines OR types/status with AND facilities before pagination', async () => {
    rows[1] = { ...base, id: 'b', facilities: ['Water'] };
    const { body } = await request(app.getHttpServer())
      .get(
        '/api/v1/camping-sites?district=Badulla&type=PRIVATE&type=FREE&facility=Water&facility=Parking&status=COMMUNITY_REPORTED&limit=1',
      )
      .expect(200);
    expect(body.data.total).toBe(1);
    expect(body.data.items[0].id).toBe('a');
    expect(findMany.mock.calls[0][0].where).toMatchObject({
      facilities: { hasEvery: ['Water', 'Parking'] },
      campingCategory: { in: ['PRIVATE', 'FREE'] },
    });
  });
  it('uses deterministic tie-breaking and localized public names', async () => {
    const a = await request(app.getHttpServer())
      .get('/api/v1/camping-sites?limit=1&page=1')
      .expect(200);
    const b = await request(app.getHttpServer())
      .get('/api/v1/camping-sites?limit=1&page=2')
      .expect(200);
    expect(a.body.data.items[0].id).toBe('a');
    expect(b.body.data.items[0].id).toBe('b');
    expect(b.body.data.totalPages).toBe(2);
    const si = await request(app.getHttpServer())
      .get('/api/v1/camping-sites?lang=si&sort=updated')
      .expect(200);
    expect(si.body.data.items[0].name).toBe('ඇල්ල කඳවුර');
    expect(findMany.mock.calls[2][0].orderBy).toEqual([{ updatedAt: 'desc' }, { id: 'asc' }]);
  });
  it('returns only approved associated primary images and omits private/unsupported fields', async () => {
    const image = {
      id: 'im',
      entityId: 'a',
      campingSiteId: 'a',
      entityType: 'CAMPING_SITE',
      moderationStatus: 'APPROVED',
      resourceType: 'IMAGE',
      isPrimary: true,
      sortOrder: 0,
      secureUrl: 'https://res.cloudinary.com/demo/image/upload/v1/camp.jpg',
      publicId: 'camp',
      altTextEn: 'Camp',
      altTextSi: 'කඳවුර',
      width: 800,
      height: 500,
    };
    rows = [
      {
        ...base,
        media: [{ ...image, entityId: 'hidden' }, { ...image, moderationStatus: 'PENDING' }, image],
      },
    ];
    const { body } = await request(app.getHttpServer()).get('/api/v1/camping-sites').expect(200);
    const item = body.data.items[0];
    expect(item.primaryImage.altText).toBe('Camp');
    expect(item.primaryImage.url).toContain('c_fill');
    for (const key of [
      'priceAmount',
      'priceCurrency',
      'rating',
      'latitude',
      'longitude',
      'provenanceNotes',
      'media',
    ])
      expect(item).not.toHaveProperty(key);
    rows = [{ ...base, media: [{ ...image, entityId: 'hidden' }] }];
    const hidden = await request(app.getHttpServer()).get('/api/v1/camping-sites').expect(200);
    expect(hidden.body.data.items[0].primaryImage).toBeNull();
  });
  it('localizes catalogue labels without exposing private content', async () => {
    const { body } = await request(app.getHttpServer())
      .get('/api/v1/camping-sites/filters?lang=si')
      .expect(200);
    expect(body.data.districts).toEqual([{ value: 'Badulla', label: 'බදුල්ල' }]);
    expect(body.data.types).toContain('FREE');
  });
  it.each([
    'page=0',
    'page=1.5',
    'page=501',
    'limit=51',
    'limit=-1',
    'sort=rating',
    'sort=price',
    'type=FAKE',
    'status=APPROVED',
    'lang=fr',
    'district=Unknown',
    'facility=Unknown',
    'minPrice=-1',
    'lat=91',
    'province=Uva',
    'q=' + 'x'.repeat(121),
  ])('rejects invalid or unsupported input %s', async (query) => {
    const { body } = await request(app.getHttpServer())
      .get('/api/v1/camping-sites?' + query)
      .expect(400);
    expect(body.success).toBe(false);
    expect(body.error.code).toMatch(/BAD_REQUEST|VALIDATION_ERROR/);
  });
});
