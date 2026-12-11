import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { HealthCheckStatus } from '@sl-travel/shared-types';
import { Public } from '@/common/decorators/public.decorator';
import { HealthService } from '@/modules/health/health.service';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Check API and PostgreSQL database health' })
  public async getHealth(): Promise<HealthCheckStatus> {
    return this.healthService.check();
  }
}
