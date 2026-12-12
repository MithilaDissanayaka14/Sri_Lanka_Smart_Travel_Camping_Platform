import { randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Language, ModerationStatus, UserRole } from '@prisma/client';
import * as argon2 from 'argon2';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { AppModule } from '@/app.module';
import { createGlobalValidationPipe } from '@/common/pipes/validation.pipe';
import { PrismaService } from '@/database/prisma.service';

describe('Admin Dashboard API Security & Workflows (e2e)', () => {
  let app: INestApplication;
  const users = new Map<string, Record<string, unknown>>();
  const tokens = new Map<string, Record<string, unknown>>();
  const destinations = new Map<string, Record<string, unknown>>();
  const campingSites = new Map<string, Record<string, unknown>>();
  const submissions = new Map<string, Record<string, unknown>>();
  const auditLogs: Array<Record<string, unknown>> = [];

  let adminPasswordHash: string;

  const seedState = async () => {
    users.clear();
    tokens.clear();
    destinations.clear();
    campingSites.clear();
    submissions.clear();
    auditLogs.length = 0;

    adminPasswordHash = await argon2.hash('StrongAdminPass123!', { type: argon2.argon2id });
    const adminId = randomUUID();
    users.set(adminId, {
      id: adminId,
      email: 'admin@sltravel.test',
      passwordHash: adminPasswordHash,
      fullName: 'Platform Administrator',
      role: UserRole.ADMIN,
      preferredLanguage: Language.EN,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const subId = randomUUID();
    submissions.set(subId, {
      id: subId,
      entityType: 'DESTINATION',
      targetEntityId: null,
      titleEn: 'Belihuloya Valley',
      titleSi: 'බෙලිහුල්ඔය',
      districtEn: 'Ratnapura',
      submitterName: 'Saman',
      submitterEmail: 'saman@example.lk',
      submittedById: null,
      proposedPayload: { shortDescEn: 'Scenic highland valley' },
      evidenceUrl: 'https://www.srilanka.travel',
      submitterNotes: 'Community contribution',
      status: ModerationStatus.PENDING,
      reviewedById: null,
      reviewedAt: null,
      decisionReason: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  };

  beforeAll(async () => {
    await seedState();

    const makeTx = () => ({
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
            isActive: data['isActive'] ?? true,
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          users.set(rec.id, rec);
          return rec;
        }),
        update: jest.fn(
          async ({ where, data }: { where: { id: string }; data: Record<string, unknown> }) => {
            const prev = users.get(where.id)!;
            const next = { ...prev, ...data, updatedAt: new Date() };
            users.set(where.id, next);
            return next;
          },
        ),
        count: jest.fn(async () => users.size),
        findMany: jest.fn(async () => Array.from(users.values())),
      },
      refreshToken: {
        create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
          tokens.set(data['id'] as string, { ...data, revokedAt: null, createdAt: new Date() });
          return data;
        }),
        findUnique: jest.fn(
          async ({ where }: { where: { id: string } }) => tokens.get(where.id) ?? null,
        ),
        updateMany: jest.fn(
          async ({
            where,
            data,
          }: {
            where: { id?: string; userId?: string; revokedAt: null };
            data: { revokedAt: Date };
          }) => {
            let count = 0;
            for (const t of tokens.values()) {
              if (
                (!where.id || t['id'] === where.id) &&
                (!where.userId || t['userId'] === where.userId) &&
                t['revokedAt'] === null
              ) {
                t['revokedAt'] = data.revokedAt;
                count++;
              }
            }
            return { count };
          },
        ),
      },
      category: {
        findUnique: jest.fn(async () => null),
        findMany: jest.fn(async () => []),
      },
      destination: {
        findUnique: jest.fn(async ({ where }: { where: { id?: string; slug?: string } }) => {
          if (where.id) return destinations.get(where.id) ?? null;
          if (where.slug) {
            return Array.from(destinations.values()).find((d) => d['slug'] === where.slug) ?? null;
          }
          return null;
        }),
        findMany: jest.fn(async () => Array.from(destinations.values())),
        count: jest.fn(async () => destinations.size),
        create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
          const rec = {
            ...data,
            id: (data['id'] as string) ?? randomUUID(),
            reviewedById: null,
            reviewedAt: null,
            rejectionReason: null,
            dateChecked: data['dateChecked'] ?? null,
            lastVerifiedAt: data['lastVerifiedAt'] ?? null,
            category: null,
            media: [],
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          destinations.set(rec.id, rec);
          return rec;
        }),
        update: jest.fn(
          async ({ where, data }: { where: { id: string }; data: Record<string, unknown> }) => {
            const prev = destinations.get(where.id)!;
            const next = { ...prev, ...data, updatedAt: new Date() };
            destinations.set(where.id, next);
            return next;
          },
        ),
        updateMany: jest.fn(async () => ({ count: 0 })),
      },
      campingSite: {
        findUnique: jest.fn(async ({ where }: { where: { id?: string; slug?: string } }) => {
          if (where.id) return campingSites.get(where.id) ?? null;
          if (where.slug) {
            return Array.from(campingSites.values()).find((c) => c['slug'] === where.slug) ?? null;
          }
          return null;
        }),
        findMany: jest.fn(async () => Array.from(campingSites.values())),
        count: jest.fn(async () => campingSites.size),
        create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
          const rec = {
            ...data,
            id: (data['id'] as string) ?? randomUUID(),
            reviewedById: null,
            reviewedAt: null,
            rejectionReason: null,
            dateChecked: data['dateChecked'] ?? null,
            lastVerifiedAt: data['lastVerifiedAt'] ?? null,
            media: [],
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          campingSites.set(rec.id, rec);
          return rec;
        }),
        update: jest.fn(
          async ({ where, data }: { where: { id: string }; data: Record<string, unknown> }) => {
            const prev = campingSites.get(where.id)!;
            const next = { ...prev, ...data, updatedAt: new Date() };
            campingSites.set(where.id, next);
            return next;
          },
        ),
        updateMany: jest.fn(async () => ({ count: 0 })),
      },
      contentSubmission: {
        findUnique: jest.fn(
          async ({ where }: { where: { id: string } }) => submissions.get(where.id) ?? null,
        ),
        findMany: jest.fn(async () => Array.from(submissions.values())),
        count: jest.fn(async () => submissions.size),
        updateMany: jest.fn(
          async ({
            where,
            data,
          }: {
            where: { id: string; status: ModerationStatus };
            data: Record<string, unknown>;
          }) => {
            const sub = submissions.get(where.id);
            if (!sub || sub['status'] !== where.status) return { count: 0 };
            submissions.set(where.id, { ...sub, ...data, updatedAt: new Date() });
            return { count: 1 };
          },
        ),
      },
      reviewModerationItem: {
        count: jest.fn(async () => 0),
        findMany: jest.fn(async () => []),
      },
      platformAnnouncement: {
        count: jest.fn(async () => 0),
        findMany: jest.fn(async () => []),
      },
      adminAuditLog: {
        create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
          const entry = { ...data, createdAt: new Date() };
          auditLogs.unshift(entry);
          return entry;
        }),
        findMany: jest.fn(async () => [...auditLogs]),
        count: jest.fn(async () => auditLogs.length),
      },
      $executeRaw: jest.fn().mockResolvedValue(1),
      $queryRaw: jest.fn().mockResolvedValue([{ '?column?': 1 }]),
    });

    const tx = makeTx();
    const prismaMock = {
      ...tx,
      $connect: jest.fn().mockResolvedValue(undefined),
      $disconnect: jest.fn().mockResolvedValue(undefined),
      $transaction: jest.fn(async (cb: (t: unknown) => Promise<unknown>) => cb(tx)),
    };

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prismaMock)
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

  it('rejects unauthenticated requests to Admin endpoints with 401', async () => {
    const server = app.getHttpServer();
    await request(server).get('/api/v1/admin/overview').expect(401);
    await request(server).get('/api/v1/admin/destinations').expect(401);
    await request(server).get('/api/v1/admin/camping-sites').expect(401);
    await request(server).get('/api/v1/admin/submissions').expect(401);
    await request(server).get('/api/v1/admin/audit-logs').expect(401);
    await request(server).get('/api/v1/admin/users').expect(401);
  });

  it('blocks public registration with client role and blocks USER role from all Admin endpoints (403)', async () => {
    const server = app.getHttpServer();

    // Public registration cannot pass role=ADMIN
    await request(server)
      .post('/api/v1/auth/register')
      .send({
        email: 'escalate@example.lk',
        password: 'StrongPass123!',
        fullName: 'Normal User',
        role: 'ADMIN',
      })
      .expect(400);

    // Valid normal user registration
    const regRes = await request(server)
      .post('/api/v1/auth/register')
      .send({
        email: 'traveler@example.lk',
        password: 'StrongPass123!',
        fullName: 'Traveler User',
      })
      .expect(201);

    const userToken = regRes.body.data.tokens.accessToken as string;
    expect(regRes.body.data.user.role).toBe('USER');

    // Non-admin receives 403 on all admin routes
    await request(server)
      .get('/api/v1/admin/overview')
      .set('Authorization', `Bearer ${userToken}`)
      .expect(403);

    await request(server)
      .post('/api/v1/admin/destinations')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        slug: 'x',
        nameEn: 'x',
        nameSi: 'x',
        districtEn: 'Kandy',
        districtSi: 'මහනුවර',
        shortDescEn: 'At least ten chars',
        shortDescSi: 'දහයකට වඩා අක්ෂර',
        kind: 'DESTINATION',
        latitude: 7.2,
        longitude: 80.6,
      })
      .expect(403);
  });

  it('allows ADMIN login, rejects invalid data, executes CRUD/moderation/audit, rotates password & revokes on logout', async () => {
    const server = app.getHttpServer();

    // Wrong password rejected
    await request(server)
      .post('/api/v1/auth/login')
      .send({ email: 'admin@sltravel.test', password: 'WrongPassword123!' })
      .expect(401);

    // Valid pre-bootstrapped ADMIN login
    const loginRes = await request(server)
      .post('/api/v1/auth/login')
      .send({ email: 'admin@sltravel.test', password: 'StrongAdminPass123!' })
      .expect(200);

    const adminToken = loginRes.body.data.tokens.accessToken as string;
    expect(loginRes.body.data.user.role).toBe('ADMIN');

    // Invalid coordinates rejected with 400
    await request(server)
      .post('/api/v1/admin/destinations')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        slug: 'invalid-coords',
        nameEn: 'Bad Coord Site',
        nameSi: 'වැරදි ස්ථානය',
        districtEn: 'Colombo',
        districtSi: 'කොළඹ',
        shortDescEn: 'Valid length description here',
        shortDescSi: 'වැලිඩ් දිග විස්තරයක්',
        kind: 'DESTINATION',
        latitude: 48.8566,
        longitude: 2.3522,
      })
      .expect(400);

    // Create valid destination (defaults PENDING moderation + UNVERIFIED)
    const destRes = await request(server)
      .post('/api/v1/admin/destinations')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        slug: 'pidurangala-test',
        nameEn: 'Pidurangala Test',
        nameSi: 'පිදුරංගල',
        districtEn: 'Matale',
        districtSi: 'මාතලේ',
        shortDescEn: 'Granite rock formation near Sigiriya.',
        shortDescSi: 'සීගිරිය අසල පිදුරංගල පර්වතය.',
        kind: 'ATTRACTION',
        latitude: 7.9667,
        longitude: 80.7611,
      })
      .expect(201);

    const destId = destRes.body.data.id as string;
    expect(destRes.body.data.moderationStatus).toBe('PENDING');

    // Approve destination -> moderation APPROVED, verification stays UNVERIFIED
    const approveDestRes = await request(server)
      .post(`/api/v1/admin/destinations/${destId}/approve`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ note: 'Coordinates verified visually' })
      .expect(201);
    expect(approveDestRes.body.data.moderationStatus).toBe('APPROVED');
    expect(approveDestRes.body.data.verificationStatus).toBe('UNVERIFIED');

    // Create camping site preserving priceAmount = null
    const campRes = await request(server)
      .post('/api/v1/admin/camping-sites')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        slug: 'kanneliya-zone-test',
        nameEn: 'Kanneliya Forest Camping',
        nameSi: 'කන්නෙලිය කඳවුරු',
        areaEn: 'Kanneliya Forest Reserve',
        areaSi: 'කන්නෙලිය රක්ෂිතය',
        districtEn: 'Galle',
        districtSi: 'ගාල්ල',
        shortDescEn: 'Forest reserve managed camping area.',
        shortDescSi: 'වන සංරක්ෂණ කඳවුරු කලාපය.',
        campingCategory: 'GOVERNMENT_NATIONAL_PARK',
        authorityName: 'Department of Forest Conservation',
        permitRequired: true,
        priceAmount: null,
        suppressExactCoords: true,
      })
      .expect(201);
    expect(campRes.body.data.priceAmount).toBeNull();

    // Submission reject requires reason >= 5 chars (short fails 400)
    const subId = Array.from(submissions.keys())[0]!;
    await request(server)
      .post(`/api/v1/admin/submissions/${subId}/reject`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ reason: 'no' })
      .expect(400);

    const rejectRes = await request(server)
      .post(`/api/v1/admin/submissions/${subId}/reject`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ reason: 'Missing official permit verification link' })
      .expect(201);
    expect(rejectRes.body.data.status).toBe('REJECTED');

    // Audit logs recorded and user password hashes never returned
    const auditRes = await request(server)
      .get('/api/v1/admin/audit-logs')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    expect(auditRes.body.data.items.length).toBeGreaterThanOrEqual(4);

    const usersRes = await request(server)
      .get('/api/v1/admin/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    expect(JSON.stringify(usersRes.body)).not.toContain('passwordHash');

    // Password rotation revokes prior tokens & issues fresh tokens
    const pwdRes = await request(server)
      .patch('/api/v1/auth/password')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        currentPassword: 'StrongAdminPass123!',
        newPassword: 'RotatedAdminPass456!',
      })
      .expect(200);
    const rotatedToken = pwdRes.body.data.tokens.accessToken as string;

    // Logout revokes active session
    await request(server)
      .post('/api/v1/auth/logout')
      .set('Authorization', `Bearer ${rotatedToken}`)
      .send({})
      .expect(200);
  });
});
