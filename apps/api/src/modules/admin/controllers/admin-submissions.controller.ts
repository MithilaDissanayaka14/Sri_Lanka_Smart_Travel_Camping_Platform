import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Query, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import type { Request } from 'express';
import { type AuthenticatedUser, CurrentUser } from '@/common/decorators/current-user.decorator';
import { Roles } from '@/common/decorators/roles.decorator';
import type { RequestTrace } from '@/modules/admin/admin-destinations.service';
import { AdminSubmissionsService } from '@/modules/admin/admin-submissions.service';
import {
  ApproveModerationDto,
  RejectModerationDto,
} from '@/modules/admin/dto/admin-destination.dto';
import { AdminSubmissionsQueryDto } from '@/modules/admin/dto/admin-governance.dto';

function getTrace(req: Request): RequestTrace {
  return {
    ip: req.ip,
    userAgent: req.headers['user-agent'],
  };
}

@ApiTags('Admin Submissions')
@ApiBearerAuth()
@Roles(UserRole.ADMIN)
@Controller('admin/submissions')
export class AdminSubmissionsController {
  constructor(private readonly submissionsService: AdminSubmissionsService) {}

  @Get()
  @ApiOperation({ summary: 'List content submissions with status, type, and search filters' })
  public list(@Query() query: AdminSubmissionsQueryDto) {
    return this.submissionsService.list(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get submission detail and proposed changes' })
  public getById(@Param('id', ParseUUIDPipe) id: string) {
    return this.submissionsService.getById(id);
  }

  @Post(':id/approve')
  @ApiOperation({ summary: 'Approve a pending submission inside an audited transaction' })
  public approve(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ApproveModerationDto,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    return this.submissionsService.approve(id, dto, user, getTrace(req));
  }

  @Post(':id/reject')
  @ApiOperation({ summary: 'Reject a pending submission with mandatory reason' })
  public reject(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: RejectModerationDto,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    return this.submissionsService.reject(id, dto, user, getTrace(req));
  }
}
