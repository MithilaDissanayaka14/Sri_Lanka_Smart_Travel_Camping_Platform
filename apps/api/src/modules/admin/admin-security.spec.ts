import { ConflictException, ForbiddenException } from '@nestjs/common';
import { type PrismaClient, UserRole } from '@prisma/client';
import * as argon2 from 'argon2';
import { AdminGovernanceService } from '@/modules/admin/admin-governance.service';
import { AdminSubmissionsService } from '@/modules/admin/admin-submissions.service';
import { AuditService } from '@/modules/admin/audit.service';
import { bootstrapInitialAdmin } from '@/modules/auth/admin-bootstrap.util';

describe('Admin Security, Bootstrap, Submissions & Audit Controls', () => {
  describe('bootstrapInitialAdmin', () => {
    it('rejects missing or weak bootstrap credentials', async () => {
      const prisma = { user: { findUnique: jest.fn() } } as unknown as PrismaClient;

      await expect(bootstrapInitialAdmin(prisma, {})).rejects.toThrow(
        /ADMIN_BOOTSTRAP_EMAIL and ADMIN_BOOTSTRAP_PASSWORD/,
      );

      await expect(
        bootstrapInitialAdmin(prisma, {
          email: 'admin@example.lk',
          password: 'weak',
        }),
      ).rejects.toThrow(/12-128 characters/);
    });

    it('creates an ADMIN user with Argon2id hash and audit record when absent, then stays idempotent', async () => {
      const store = new Map<
        string,
        { id: string; email: string; passwordHash: string; role: UserRole }
      >();
      const auditEvents: Array<Record<string, unknown>> = [];

      const prisma = {
        user: {
          findUnique: jest.fn(
            async ({ where }: { where: { email: string } }) => store.get(where.email) ?? null,
          ),
        },
        $transaction: jest.fn(async (cb: (tx: unknown) => Promise<unknown>) => {
          const tx = {
            user: {
              create: jest.fn(
                async ({
                  data,
                }: {
                  data: { id: string; email: string; passwordHash: string; role: UserRole };
                }) => {
                  const rec = { ...data };
                  store.set(rec.email, rec);
                  return { id: rec.id, email: rec.email };
                },
              ),
            },
            adminAuditLog: {
              create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
                auditEvents.push(data);
                return data;
              }),
            },
          };
          return cb(tx);
        }),
      } as unknown as PrismaClient;

      const firstRun = await bootstrapInitialAdmin(prisma, {
        email: 'Admin@Example.lk',
        password: 'StrongAdminPass123!',
      });

      expect(firstRun.status).toBe('created');
      expect(firstRun.email).toBe('admin@example.lk');

      const createdUser = store.get('admin@example.lk')!;
      expect(createdUser.role).toBe(UserRole.ADMIN);
      expect(createdUser.passwordHash).not.toContain('StrongAdminPass123!');
      expect(await argon2.verify(createdUser.passwordHash, 'StrongAdminPass123!')).toBe(true);
      expect(auditEvents).toHaveLength(1);
      expect(auditEvents[0]?.action).toBe('ADMIN_BOOTSTRAP_CREATED');
      expect(JSON.stringify(auditEvents[0])).not.toContain('StrongAdminPass123!');

      // Second run with a DIFFERENT password must NOT overwrite existing passwordHash
      const originalHash = createdUser.passwordHash;
      const secondRun = await bootstrapInitialAdmin(prisma, {
        email: 'admin@example.lk',
        password: 'DifferentStrongPass456!',
      });

      expect(secondRun.status).toBe('already_exists');
      expect(store.get('admin@example.lk')!.passwordHash).toBe(originalHash);
    });

    it('refuses to hijack an existing normal USER account during bootstrap', async () => {
      const prisma = {
        user: {
          findUnique: jest.fn().mockResolvedValue({
            id: 'u-1',
            email: 'user@example.lk',
            role: UserRole.USER,
          }),
        },
      } as unknown as PrismaClient;

      await expect(
        bootstrapInitialAdmin(prisma, {
          email: 'user@example.lk',
          password: 'StrongAdminPass123!',
        }),
      ).rejects.toThrow(/non-admin user/);
    });
  });

  describe('AuditService', () => {
    it('strips secret/credential keys before persisting before/after JSON diffs', async () => {
      const captured: Array<{ changesBefore?: unknown; changesAfter?: unknown }> = [];
      const service = new AuditService({} as never);
      const tx = {
        adminAuditLog: {
          create: jest.fn(
            async ({ data }: { data: { changesBefore?: unknown; changesAfter?: unknown } }) => {
              captured.push(data);
              return data;
            },
          ),
        },
      };

      await service.record(tx as never, {
        actor: { id: 'adm-1', email: 'admin@example.lk', role: UserRole.ADMIN },
        action: 'USER_GOVERNANCE_UPDATED',
        entityType: 'USER',
        entityId: 'u-2',
        summary: 'Updated user',
        changesBefore: { role: 'USER', passwordHash: 'secret-hash', apiSecret: 'top-secret' },
        changesAfter: { role: 'ADMIN', refreshToken: 'secret-tok', isActive: true },
      });

      expect(captured[0]?.changesBefore).toEqual({ role: 'USER' });
      expect(captured[0]?.changesAfter).toEqual({ role: 'ADMIN', isActive: true });
    });
  });

  describe('AdminGovernanceService user safeguards', () => {
    it('blocks self-demotion and demoting the last active ADMIN', async () => {
      const findUnique = jest.fn().mockResolvedValue({
        id: 'adm-1',
        email: 'admin@example.lk',
        role: UserRole.ADMIN,
        isActive: true,
      });

      const prisma = {
        user: { findUnique },
        $transaction: jest.fn(async (cb: (tx: unknown) => Promise<unknown>) =>
          cb({
            user: { count: jest.fn().mockResolvedValue(0) },
          }),
        ),
      } as never;

      const service = new AdminGovernanceService(prisma, new AuditService(prisma));

      await expect(
        service.updateUser(
          'adm-1',
          { role: UserRole.USER },
          { id: 'adm-1', email: 'admin@example.lk', role: UserRole.ADMIN },
          {},
        ),
      ).rejects.toThrow(ForbiddenException);

      await expect(
        service.updateUser(
          'adm-2',
          { role: UserRole.USER },
          { id: 'adm-1', email: 'admin@example.lk', role: UserRole.ADMIN },
          {},
        ),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('AdminSubmissionsService moderation independence', () => {
    it('approves moderation without altering destination verificationStatus and logs audit', async () => {
      const destUpdates: unknown[] = [];
      const auditLogs: unknown[] = [];

      const existingSub = {
        id: 'sub-1',
        entityType: 'DESTINATION',
        targetEntityId: 'dest-1',
        titleEn: 'Knuckles Ridge Trail',
        titleSi: null,
        districtEn: 'Matale',
        submitterName: 'Kasun',
        submitterEmail: null,
        submittedById: null,
        proposedPayload: { visitingGuidanceEn: 'Bring rain gear' },
        evidenceUrl: null,
        submitterNotes: null,
        status: 'PENDING',
        reviewedById: null,
        reviewedAt: null,
        decisionReason: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const prisma = {
        $transaction: jest.fn(async (cb: (tx: unknown) => Promise<unknown>) => {
          const tx = {
            contentSubmission: {
              findUnique: jest
                .fn()
                .mockResolvedValueOnce(existingSub)
                .mockResolvedValueOnce({
                  ...existingSub,
                  status: 'APPROVED',
                  reviewedById: 'adm-1',
                }),
              updateMany: jest.fn().mockResolvedValue({ count: 1 }),
            },
            destination: {
              updateMany: jest.fn(async (args: unknown) => {
                destUpdates.push(args);
                return { count: 1 };
              }),
            },
            adminAuditLog: {
              create: jest.fn(async ({ data }: { data: unknown }) => {
                auditLogs.push(data);
                return data;
              }),
            },
          };
          return cb(tx);
        }),
      } as never;

      const service = new AdminSubmissionsService(prisma, new AuditService(prisma));
      const result = await service.approve(
        'sub-1',
        { note: 'Checked details' },
        { id: 'adm-1', email: 'admin@example.lk', role: UserRole.ADMIN },
        {},
      );

      expect(result.status).toBe('APPROVED');
      expect(destUpdates).toHaveLength(1);
      // Must NOT automatically verify record officially
      expect(JSON.stringify(destUpdates[0])).not.toContain('OFFICIALLY_VERIFIED');
      expect(auditLogs).toHaveLength(1);
    });
  });
});
