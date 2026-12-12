import { randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Language, UserRole } from '@prisma/client';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { AppModule } from '@/app.module';
import { createGlobalValidationPipe } from '@/common/pipes/validation.pipe';
import { PrismaService } from '@/database/prisma.service';

interface InMemoryUserRecord {
  id: string;
  email: string;
  passwordHash: string;
  fullName: string;
  role: UserRole;
  preferredLanguage: Language;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface InMemoryTokenRecord {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  revokedAt: Date | null;
  userAgent: string | null;
  ipAddress: string | null;
  createdAt: Date;
}

describe('Auth & Users API (e2e)', () => {
  let app: INestApplication;
  const users = new Map<string, InMemoryUserRecord>();
  const tokens = new Map<string, InMemoryTokenRecord>();

  beforeAll(async () => {
    const prismaMock = {
      $connect: jest.fn().mockResolvedValue(undefined),
      $disconnect: jest.fn().mockResolvedValue(undefined),
      $queryRaw: jest.fn().mockResolvedValue([{ '?column?': 1 }]),
      user: {
        findUnique: jest.fn(async ({ where }: { where: { id?: string; email?: string } }) => {
          if (where.id) {
            return users.get(where.id) ?? null;
          }
          if (where.email) {
            for (const user of users.values()) {
              if (user.email === where.email) {
                return user;
              }
            }
          }
          return null;
        }),
        create: jest.fn(
          async ({
            data,
          }: {
            data: {
              email: string;
              passwordHash: string;
              fullName: string;
              role: UserRole;
              preferredLanguage: Language;
            };
          }) => {
            const now = new Date();
            const record: InMemoryUserRecord = {
              id: randomUUID(),
              email: data.email,
              passwordHash: data.passwordHash,
              fullName: data.fullName,
              role: data.role,
              preferredLanguage: data.preferredLanguage,
              isActive: true,
              createdAt: now,
              updatedAt: now,
            };
            users.set(record.id, record);
            return record;
          },
        ),
        findMany: jest.fn(async () => Array.from(users.values())),
      },
      refreshToken: {
        create: jest.fn(
          async ({
            data,
          }: {
            data: {
              id: string;
              userId: string;
              tokenHash: string;
              expiresAt: Date;
              userAgent?: string;
              ipAddress?: string;
            };
          }) => {
            const record: InMemoryTokenRecord = {
              id: data.id,
              userId: data.userId,
              tokenHash: data.tokenHash,
              expiresAt: data.expiresAt,
              revokedAt: null,
              userAgent: data.userAgent ?? null,
              ipAddress: data.ipAddress ?? null,
              createdAt: new Date(),
            };
            tokens.set(record.id, record);
            return record;
          },
        ),
        findUnique: jest.fn(async ({ where }: { where: { id: string } }) => {
          return tokens.get(where.id) ?? null;
        }),
        updateMany: jest.fn(
          async ({
            where,
            data,
          }: {
            where: { id?: string; userId?: string; revokedAt?: null };
            data: { revokedAt: Date };
          }) => {
            let count = 0;
            for (const record of tokens.values()) {
              const idMatch = where.id === undefined || record.id === where.id;
              const userMatch = where.userId === undefined || record.userId === where.userId;
              const revokedMatch = where.revokedAt === undefined || record.revokedAt === null;
              if (idMatch && userMatch && revokedMatch) {
                record.revokedAt = data.revokedAt;
                count += 1;
              }
            }
            return { count };
          },
        ),
      },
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

  beforeEach(() => {
    users.clear();
    tokens.clear();
  });

  afterAll(async () => {
    await app?.close();
  });

  it('GET /api/v1/health returns wrapped success response', async () => {
    const response = await request(app.getHttpServer()).get('/api/v1/health').expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.data.status).toBe('ok');
  });

  it('rejects unauthenticated access to /api/v1/users/me with 401', async () => {
    const response = await request(app.getHttpServer()).get('/api/v1/users/me').expect(401);

    expect(response.body.success).toBe(false);
    expect(response.body.error.code).toBe('UNAUTHORIZED');
  });

  it('rejects self-registration with client-supplied role and invalid inputs', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        email: 'admin-attempt@example.lk',
        password: 'StrongPassword1',
        fullName: 'Hacker',
        role: 'ADMIN',
      })
      .expect(400);

    const weakRes = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        email: 'bad-email',
        password: 'short',
        fullName: 'A',
      })
      .expect(400);

    expect(weakRes.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('completes register -> duplicate reject -> login -> /users/me -> admin 403 -> refresh rotation -> logout', async () => {
    const agent = request.agent(app.getHttpServer());

    // 1. Register
    const regRes = await agent
      .post('/api/v1/auth/register')
      .send({
        email: '  Kasun@Example.LK ',
        password: 'StrongPassword123',
        fullName: '  Kasun Perera ',
        preferredLanguage: 'en',
      })
      .expect(201);

    expect(regRes.body.success).toBe(true);
    expect(regRes.body.data.user.email).toBe('kasun@example.lk');
    expect(regRes.body.data.user.role).toBe('USER');
    expect(regRes.body.data.user.passwordHash).toBeUndefined();
    expect(regRes.headers['set-cookie']?.[0]).toContain('sl_travel_refresh_token=');

    const accessToken = regRes.body.data.tokens.accessToken as string;

    // 2. Duplicate normalized email rejected
    await agent
      .post('/api/v1/auth/register')
      .send({
        email: 'kasun@example.lk',
        password: 'StrongPassword123',
        fullName: 'Kasun Perera',
      })
      .expect(409);

    // 3. Authenticated /users/me succeeds
    const meRes = await agent
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);
    expect(meRes.body.data.email).toBe('kasun@example.lk');

    // 4. USER cannot access ADMIN route /users
    await agent.get('/api/v1/users').set('Authorization', `Bearer ${accessToken}`).expect(403);

    // 5. Invalid password returns generic 401
    const badLogin = await agent
      .post('/api/v1/auth/login')
      .send({ email: 'kasun@example.lk', password: 'WrongPassword123' })
      .expect(401);
    expect(badLogin.body.error.message).toBe('Invalid email or password');

    // 6. Refresh rotates cookie and issues new access token
    const refreshRes = await agent.post('/api/v1/auth/refresh').send({}).expect(200);
    const rotatedAccessToken = refreshRes.body.data.tokens.accessToken as string;
    expect(rotatedAccessToken).toBeTruthy();

    // 7. Logout revokes session and clears cookie, causing subsequent refresh to fail
    await agent
      .post('/api/v1/auth/logout')
      .set('Authorization', `Bearer ${rotatedAccessToken}`)
      .send({})
      .expect(200);

    await agent.post('/api/v1/auth/refresh').send({}).expect(401);
  });

  it('allows ADMIN role to access GET /api/v1/users', async () => {
    const regRes = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        email: 'admin-user@example.lk',
        password: 'StrongPassword123',
        fullName: 'Admin Candidate',
      })
      .expect(201);

    // Promote in-memory record (role promotion happens only server-side)
    const userId = regRes.body.data.user.id as string;
    const record = users.get(userId)!;
    record.role = UserRole.ADMIN;

    const loginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'admin-user@example.lk', password: 'StrongPassword123' })
      .expect(200);

    const adminToken = loginRes.body.data.tokens.accessToken as string;
    const listRes = await request(app.getHttpServer())
      .get('/api/v1/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    expect(listRes.body.data).toHaveLength(1);
    expect(listRes.body.data[0].role).toBe('ADMIN');
  });
});
