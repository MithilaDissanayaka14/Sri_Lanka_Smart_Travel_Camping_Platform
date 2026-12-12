import { Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { bootstrapInitialAdmin } from '../src/modules/auth/admin-bootstrap.util';

async function main(): Promise<void> {
  const logger = new Logger('AdminBootstrap');
  const prisma = new PrismaClient();

  try {
    const result = await bootstrapInitialAdmin(prisma, {
      email: process.env['ADMIN_BOOTSTRAP_EMAIL'],
      password: process.env['ADMIN_BOOTSTRAP_PASSWORD'],
    });

    if (result.status === 'already_exists') {
      logger.log(`Admin account already exists for ${result.email}; existing credentials kept.`);
    } else {
      logger.log(`Initial ADMIN account created for ${result.email} (id: ${result.userId}).`);
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : 'Unknown error during admin bootstrap';
  console.error(`[AdminBootstrap] Failed: ${message}`);
  process.exit(1);
});
