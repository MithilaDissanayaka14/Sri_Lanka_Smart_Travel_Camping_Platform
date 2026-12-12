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
import { AdminGovernanceService } from '@/modules/admin/admin-governance.service';
import {
  AdminReviewsQueryDto,
  AdminUsersQueryDto,
  ModerateReviewDto,
  UpdateAdminUserDto,
  UpsertAdminCategoryDto,
  UpsertAnnouncementDto,
  UpsertResponsibleTipDto,
} from '@/modules/admin/dto/admin-governance.dto';

function getTrace(req: Request): RequestTrace {
  return {
    ip: req.ip,
    userAgent: req.headers['user-agent'],
  };
}

@ApiTags('Admin Governance')
@ApiBearerAuth()
@Roles(UserRole.ADMIN)
@Controller('admin')
export class AdminGovernanceController {
  constructor(private readonly governanceService: AdminGovernanceService) {}

  // ---- Users ----

  @Get('users')
  @ApiOperation({ summary: 'List registered accounts (safe fields only; never secrets/hashes)' })
  public listUsers(@Query() query: AdminUsersQueryDto) {
    return this.governanceService.listUsers(query);
  }

  @Patch('users/:id')
  @ApiOperation({
    summary: 'Update user role or active status with self-lockout protection and audit trail',
  })
  public updateUser(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateAdminUserDto,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    return this.governanceService.updateUser(id, dto, user, getTrace(req));
  }

  // ---- Categories ----

  @Get('categories')
  @ApiOperation({ summary: 'List all platform categories with destination counts' })
  public listCategories() {
    return this.governanceService.listCategories();
  }

  @Post('categories')
  @ApiOperation({ summary: 'Create a platform category' })
  public createCategory(
    @Body() dto: UpsertAdminCategoryDto,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    return this.governanceService.createCategory(dto, user, getTrace(req));
  }

  @Patch('categories/:id')
  @ApiOperation({ summary: 'Update category bilingual labels, display order, or active state' })
  public updateCategory(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpsertAdminCategoryDto,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    return this.governanceService.updateCategory(id, dto, user, getTrace(req));
  }

  // ---- Responsible Tourism ----

  @Get('responsible-tourism')
  @ApiOperation({ summary: 'List responsible tourism guidance cards' })
  public listResponsibleTips() {
    return this.governanceService.listResponsibleTips();
  }

  @Post('responsible-tourism')
  @ApiOperation({ summary: 'Create a responsible tourism guidance card' })
  public createResponsibleTip(
    @Body() dto: UpsertResponsibleTipDto,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    return this.governanceService.createResponsibleTip(dto, user, getTrace(req));
  }

  @Patch('responsible-tourism/:id')
  @ApiOperation({ summary: 'Update a responsible tourism guidance card' })
  public updateResponsibleTip(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpsertResponsibleTipDto,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    return this.governanceService.updateResponsibleTip(id, dto, user, getTrace(req));
  }

  // ---- Reviews & Reports ----

  @Get('reviews')
  @ApiOperation({ summary: 'List community reviews and flagged reports for moderation' })
  public listReviews(@Query() query: AdminReviewsQueryDto) {
    return this.governanceService.listReviews(query);
  }

  @Post('reviews/:id/moderate')
  @ApiOperation({ summary: 'Approve, reject, or hide a community review/report' })
  public moderateReview(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ModerateReviewDto,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    return this.governanceService.moderateReview(id, dto, user, getTrace(req));
  }

  // ---- Announcements ----

  @Get('announcements')
  @ApiOperation({ summary: 'List platform announcements and advisories' })
  public listAnnouncements() {
    return this.governanceService.listAnnouncements();
  }

  @Post('announcements')
  @ApiOperation({ summary: 'Create a platform announcement' })
  public createAnnouncement(
    @Body() dto: UpsertAnnouncementDto,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    return this.governanceService.createAnnouncement(dto, user, getTrace(req));
  }

  @Patch('announcements/:id')
  @ApiOperation({ summary: 'Update a platform announcement' })
  public updateAnnouncement(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpsertAnnouncementDto,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    return this.governanceService.updateAnnouncement(id, dto, user, getTrace(req));
  }

  @Delete('announcements/:id')
  @ApiOperation({ summary: 'Delete a platform announcement' })
  public deleteAnnouncement(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    return this.governanceService.deleteAnnouncement(id, user, getTrace(req));
  }
}
