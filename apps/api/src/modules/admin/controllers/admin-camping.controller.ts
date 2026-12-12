import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import type { Request } from 'express';
import { type AuthenticatedUser, CurrentUser } from '@/common/decorators/current-user.decorator';
import { Roles } from '@/common/decorators/roles.decorator';
import { AdminCampingService } from '@/modules/admin/admin-camping.service';
import type { RequestTrace } from '@/modules/admin/admin-destinations.service';
import {
  AdminCampingQueryDto,
  CreateAdminCampingDto,
  UpdateAdminCampingDto,
} from '@/modules/admin/dto/admin-camping.dto';
import {
  ApproveModerationDto,
  RejectModerationDto,
} from '@/modules/admin/dto/admin-destination.dto';

function getTrace(req: Request): RequestTrace {
  return {
    ip: req.ip,
    userAgent: req.headers['user-agent'],
  };
}

@ApiTags('Admin Camping Sites')
@ApiBearerAuth()
@Roles(UserRole.ADMIN)
@Controller('admin/camping-sites')
export class AdminCampingController {
  constructor(private readonly campingService: AdminCampingService) {}

  @Get()
  @ApiOperation({
    summary: 'List all camping sites with search, category, permit, and state filters',
  })
  public list(@Query() query: AdminCampingQueryDto) {
    return this.campingService.list(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get camping site detail for editing or review' })
  public getById(@Param('id', ParseUUIDPipe) id: string) {
    return this.campingService.getById(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a camping site with permit & coordinate protection rules' })
  public create(
    @Body() dto: CreateAdminCampingDto,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    return this.campingService.create(dto, user, getTrace(req));
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update camping site details, permits, fees, or status dimensions' })
  public update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateAdminCampingDto,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    return this.campingService.update(id, dto, user, getTrace(req));
  }

  @Post(':id/approve')
  @ApiOperation({ summary: 'Approve camping site moderation' })
  public approve(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ApproveModerationDto,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    return this.campingService.approve(id, dto, user, getTrace(req));
  }

  @Post(':id/reject')
  @ApiOperation({ summary: 'Reject camping site moderation with mandatory reason' })
  public reject(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: RejectModerationDto,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    return this.campingService.reject(id, dto, user, getTrace(req));
  }

  @Post(':id/archive')
  @ApiOperation({ summary: 'Safely archive camping site (PERMANENTLY_CLOSED + PRIVATE)' })
  public archive(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    return this.campingService.archive(id, user, getTrace(req));
  }
}
