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
import {
  AssociateMediaDto,
  CleanupOrphanMediaDto,
  DeleteMediaQueryDto,
  MediaEntityQueryDto,
  ReorderMediaDto,
  SignMediaUploadDto,
  UpdateMediaMetadataDto,
} from '@/modules/media/dto/media.dto';
import { MediaService } from '@/modules/media/media.service';

function getTrace(req: Request): RequestTrace {
  return {
    ip: req.ip,
    userAgent: req.headers['user-agent'],
  };
}

@ApiTags('Admin Media')
@ApiBearerAuth()
@Roles(UserRole.ADMIN)
@Controller('admin/media')
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Post('sign-upload')
  @ApiOperation({ summary: 'Generate backend-signed Cloudinary upload parameters (Admin only)' })
  public async signUpload(@Body() dto: SignMediaUploadDto) {
    return this.mediaService.createSignedUpload(dto);
  }

  @Post('associate')
  @ApiOperation({
    summary:
      'Verify Cloudinary upload ownership/dimensions and associate asset with Destination or Camping Site (Admin only)',
  })
  public async associateMedia(
    @Body() dto: AssociateMediaDto,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    return this.mediaService.associateAsset(dto, user, getTrace(req));
  }

  @Get()
  @ApiOperation({ summary: 'List ordered media gallery assets for an entity (Admin only)' })
  public async listEntityMedia(@Query() query: MediaEntityQueryDto) {
    return this.mediaService.listForEntity(query);
  }

  @Get('manifest')
  @ApiOperation({
    summary: 'List destinations and camping sites that still need primary photographs (Admin only)',
  })
  public async getMissingManifest() {
    return this.mediaService.getMissingPhotoManifest();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve a single media asset record by ID (Admin only)' })
  public async getMediaById(@Param('id', ParseUUIDPipe) id: string) {
    return this.mediaService.getById(id);
  }

  @Patch('reorder')
  @ApiOperation({ summary: 'Persist deterministic gallery display order inside a transaction' })
  public async reorderGallery(
    @Body() dto: ReorderMediaDto,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    return this.mediaService.reorderGallery(dto, user, getTrace(req));
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update media alt text, bilingual captions, or moderation status' })
  public async updateMetadata(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateMediaMetadataDto,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    return this.mediaService.updateMetadata(id, dto, user, getTrace(req));
  }

  @Patch(':id/primary')
  @ApiOperation({ summary: 'Mark an existing media asset as the primary cover photo (Admin only)' })
  public async setPrimary(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    return this.mediaService.setPrimaryAsset(id, user, getTrace(req));
  }

  @Delete(':id')
  @ApiOperation({
    summary:
      'Delete Cloudinary asset and remove database association safely (requires confirmPrimaryDelete=true if deleting primary)',
  })
  public async deleteMedia(
    @Param('id', ParseUUIDPipe) id: string,
    @Query() query: DeleteMediaQueryDto,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    return this.mediaService.deleteAsset(id, query, user, getTrace(req));
  }

  @Post('cleanup-orphan')
  @ApiOperation({
    summary:
      'Clean up a verified Cloudinary asset if association failed or admin cancelled before saving',
  })
  public async cleanupOrphan(
    @Body() dto: CleanupOrphanMediaDto,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    return this.mediaService.cleanupOrphanAsset(dto, user, getTrace(req));
  }
}
