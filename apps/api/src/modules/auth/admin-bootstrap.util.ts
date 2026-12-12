import { randomUUID } from 'node:crypto';
import { type PrismaClient, UserRole } from '@prisma/client';
import * as argon2 from 'argon2';

export const ADMIN_BOOTSTRAP_PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{12,128}$/;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface AdminBootstrapConfig {
  email?: string;
  password?: string;
}

export interface AdminBootstrapResult {
  status: 'created' | 'already_exists';
  userId: string;
  email: string;
}

/**
 * Idempotently provisions the initial ADMIN user from protected configuration.
 * Never overwrites existing passwords or exposes credentials.
 */
export async function bootstrapInitialAdmin(
  prisma: PrismaClient,
  config: AdminBootstrapConfig,
): Promise<AdminBootstrapResult> {
  const email = config.email?.trim().toLowerCase();
  const password = config.password;

  if (!email || !password) {
    throw new Error(
      'ADMIN_BOOTSTRAP_EMAIL and ADMIN_BOOTSTRAP_PASSWORD must both be set before running bootstrap.',
    );
  }

  if (!EMAIL_REGEX.test(email) || email.length > 255) {
    throw new Error('ADMIN_BOOTSTRAP_EMAIL must be a valid email address.');
  }

  if (!ADMIN_BOOTSTRAP_PASSWORD_REGEX.test(password)) {
    throw new Error(
      'ADMIN_BOOTSTRAP_PASSWORD must be 12-128 characters and include uppercase, lowercase, a digit, and a special character.',
    );
  }

  const existing = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true, role: true },
  });

  if (existing) {
    if (existing.role !== UserRole.ADMIN) {
      throw new Error(
        `Refusing to overwrite existing non-admin user "${existing.email}". Promote explicitly via audited Admin workflow instead.`,
      );
    }

    return {
      status: 'already_exists',
      userId: existing.id,
      email: existing.email,
    };
  }

  const passwordHash = await argon2.hash(password, { type: argon2.argon2id });

  const created = await prisma.$transaction(async (tx) => {
    const adminUser = await tx.user.create({
      data: {
        id: randomUUID(),
        email,
        passwordHash,
        fullName: 'Platform Administrator',
        role: UserRole.ADMIN,
        isActive: true,
      },
      select: { id: true, email: true },
    });

    await tx.adminAuditLog.create({
      data: {
        id: randomUUID(),
        actorUserId: adminUser.id,
        actorEmail: adminUser.email,
        action: 'ADMIN_BOOTSTRAP_CREATED',
        entityType: 'USER',
        entityId: adminUser.id,
        summary: 'Initial administrator account provisioned via trusted server bootstrap',
        changesAfter: { role: UserRole.ADMIN, isActive: true },
      },
    });

    return adminUser;
  });

  return {
    status: 'created',
    userId: created.id,
    email: created.email,
  };
}
