import { Injectable, Logger } from '@nestjs/common';
import type { HealthCheckStatus } from '@sl-travel/shared-types';
import { PrismaService } from '@/database/prisma.service';

@Injectable()
export class HealthService {
  private readonly logger = new Logger(HealthService.name);

  constructor(private readonly prisma: PrismaService) {}

  public async check(): Promise<HealthCheckStatus> {
    let databaseStatus: 'up' | 'down' = 'down';

    try {
      await this.prisma.$queryRaw`SELECT 1`;
      databaseStatus = 'up';
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Database check failed';
      this.logger.warn(`Health check database probe failed: ${message}`);
    }

    return {
      status: databaseStatus === 'up' ? 'ok' : 'degraded',
      service: 'sl-travel-api',
      version: '0.1.0',
      timestamp: new Date().toISOString(),
      checks: {
        database: databaseStatus,
      },
    };
  }
}
