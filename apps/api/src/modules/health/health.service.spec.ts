import type { PrismaService } from '@/database/prisma.service';
import { HealthService } from '@/modules/health/health.service';

describe('HealthService', () => {
  it('returns ok when database probe succeeds', async () => {
    const prismaMock = {
      $queryRaw: jest.fn().mockResolvedValue([{ '?column?': 1 }]),
    } as unknown as PrismaService;

    const service = new HealthService(prismaMock);
    const result = await service.check();

    expect(result.status).toBe('ok');
    expect(result.checks.database).toBe('up');
  });

  it('returns degraded when database probe fails', async () => {
    const prismaMock = {
      $queryRaw: jest.fn().mockRejectedValue(new Error('Connection refused')),
    } as unknown as PrismaService;

    const service = new HealthService(prismaMock);
    const result = await service.check();

    expect(result.status).toBe('degraded');
    expect(result.checks.database).toBe('down');
  });
});
