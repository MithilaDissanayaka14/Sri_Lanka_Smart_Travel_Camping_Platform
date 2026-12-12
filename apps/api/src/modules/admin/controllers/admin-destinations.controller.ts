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
import {
  AdminDestinationsService,
  type RequestTrace,
} from '@/modules/admin/admin-destinations.service';
import {
  AdminDestinationQueryDto,
  ApproveModerationDto,
  CreateAdminDestinationDto,
  RejectModerationDto,
  UpdateAdminDestinationDto,
} from '@/modules/admin/dto/admin-destination.dto';

function getTrace(req: Request): RequestTrace {
  return {
    ip: req.ip,
    userAgent: req.headers['user-agent'],
  };
}

@ApiTags('Admin Destinations')
@ApiBearerAuth()
@Roles(UserRole.ADMIN)
@Controller('admin/destinations')
export class AdminDestinationsController {
  constructor(private readonly destinationsService: AdminDestinationsService) {}

  @Get()
  @ApiOperation({ summary: 'List all destinations with search, filter, sort, and pagination' })
  public list(@Query() query: AdminDestinationQueryDto) {
    return this.destinationsService.list(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get destination detail for editing or review' })
  public getById(@Param('id', ParseUUIDPipe) id: string) {
    return this.destinationsService.getById(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a destination (defaults to PENDING unless specified)' })
  public create(
    @Body() dto: CreateAdminDestinationDto,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    return this.destinationsService.create(dto, user, getTrace(req));
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update destination fields, status dimensions, or provenance' })
  public update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateAdminDestinationDto,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    return this.destinationsService.update(id, dto, user, getTrace(req));
  }

  @Post(':id/approve')
  @ApiOperation({
    summary: 'Approve destination moderation (does not grant official verification)',
  })
  public approve(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ApproveModerationDto,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    return this.destinationsService.approve(id, dto, user, getTrace(req));
  }

  @Post(':id/reject')
  @ApiOperation({ summary: 'Reject destination moderation with mandatory reason' })
  public reject(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: RejectModerationDto,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    return this.destinationsService.reject(id, dto, user, getTrace(req));
  }

  @Post(':id/archive')
  @ApiOperation({ summary: 'Safely archive destination (PERMANENTLY_CLOSED + PRIVATE visibility)' })
  public archive(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    return this.destinationsService.archive(id, user, getTrace(req));
  }
}
