import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { Roles } from '@/common/decorators/roles.decorator';
import { AdminOverviewService } from '@/modules/admin/admin-overview.service';
import { AuditService } from '@/modules/admin/audit.service';
import { AdminAuditLogQueryDto } from '@/modules/admin/dto/admin-governance.dto';

@ApiTags('Admin Overview & Audit')
@ApiBearerAuth()
@Roles(UserRole.ADMIN)
@Controller('admin')
export class AdminOverviewController {
  constructor(
    private readonly overviewService: AdminOverviewService,
    private readonly auditService: AuditService,
  ) {}

  @Get('overview')
  @ApiOperation({
    summary: 'Get real database-derived metrics, pending queue, and recent audit activity',
  })
  public getOverview() {
    return this.overviewService.getOverview();
  }

  @Get('audit-logs')
  @ApiOperation({ summary: 'List paginated Admin audit events with filters' })
  public listAuditLogs(@Query() query: AdminAuditLogQueryDto) {
    return this.auditService.listAuditLogs(query);
  }
}
