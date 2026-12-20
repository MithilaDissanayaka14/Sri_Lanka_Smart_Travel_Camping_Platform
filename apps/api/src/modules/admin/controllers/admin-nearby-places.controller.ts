import {
  Body,
  Controller,
  Delete,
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
import type { RequestTrace } from '@/modules/admin/admin-destinations.service';
import { AdminNearbyPlacesService } from '@/modules/admin/admin-nearby-places.service';
import {
  ApproveModerationDto,
  RejectModerationDto,
} from '@/modules/admin/dto/admin-destination.dto';
import {
  AdminNearbyPlaceQueryDto,
  AdminNearbyPlaceReportsQueryDto,
  CreateAdminNearbyPlaceDto,
  LinkNearbyDestinationDto,
  ModerateNearbyPlaceReportDto,
  UpdateAdminNearbyPlaceDto,
} from '@/modules/admin/dto/admin-nearby-place.dto';

function getTrace(req: Request): RequestTrace {
  return {
    ip: req.ip,
    userAgent: req.headers['user-agent'],
  };
}

@ApiTags('Admin Nearby Places')
@ApiBearerAuth()
@Roles(UserRole.ADMIN)
@Controller('admin/nearby-places')
export class AdminNearbyPlacesController {
  constructor(private readonly nearbyPlacesService: AdminNearbyPlacesService) {}

  @Get()
  @ApiOperation({
    summary: 'List and search curated nearby places (used for duplicate checks and management)',
  })
  public list(@Query() query: AdminNearbyPlaceQueryDto) {
    return this.nearbyPlacesService.list(query);
  }

  @Get('reports')
  @ApiOperation({ summary: 'List user-submitted accuracy/closure reports on nearby places' })
  public listReports(@Query() query: AdminNearbyPlaceReportsQueryDto) {
    return this.nearbyPlacesService.listReports(query);
  }

  @Patch('reports/:reportId')
  @ApiOperation({ summary: 'Moderate a user-submitted report on a nearby place' })
  public moderateReport(
    @Param('reportId', ParseUUIDPipe) reportId: string,
    @Body() dto: ModerateNearbyPlaceReportDto,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    return this.nearbyPlacesService.moderateReport(reportId, dto, user, getTrace(req));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve curated nearby place detail and linked destinations' })
  public getById(@Param('id', ParseUUIDPipe) id: string) {
    return this.nearbyPlacesService.getById(id);
  }

  @Post()
  @ApiOperation({
    summary: 'Create a curated nearby place (defaults to PENDING moderation and UNVERIFIED)',
  })
  public create(
    @Body() dto: CreateAdminNearbyPlaceDto,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    return this.nearbyPlacesService.create(dto, user, getTrace(req));
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update curated nearby place details, coordinates, or states' })
  public update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateAdminNearbyPlaceDto,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    return this.nearbyPlacesService.update(id, dto, user, getTrace(req));
  }

  @Post(':id/link-destination')
  @ApiOperation({ summary: 'Link a curated nearby place to a destination without duplication' })
  public linkDestination(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: LinkNearbyDestinationDto,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    return this.nearbyPlacesService.linkDestination(id, dto, user, getTrace(req));
  }

  @Delete(':id/link-destination/:destinationId')
  @ApiOperation({ summary: 'Unlink a destination from a curated nearby place' })
  public unlinkDestination(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('destinationId', ParseUUIDPipe) destinationId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    return this.nearbyPlacesService.unlinkDestination(id, destinationId, user, getTrace(req));
  }

  @Post(':id/approve')
  @ApiOperation({ summary: 'Approve curated nearby place moderation (never auto-verifies)' })
  public approve(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ApproveModerationDto,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    return this.nearbyPlacesService.approve(id, dto, user, getTrace(req));
  }

  @Post(':id/reject')
  @ApiOperation({ summary: 'Reject curated nearby place moderation with mandatory reason' })
  public reject(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: RejectModerationDto,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    return this.nearbyPlacesService.reject(id, dto, user, getTrace(req));
  }

  @Post(':id/archive')
  @ApiOperation({ summary: 'Archive curated nearby place (PRIVATE + PERMANENTLY_CLOSED)' })
  public archive(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    return this.nearbyPlacesService.archive(id, user, getTrace(req));
  }
}
