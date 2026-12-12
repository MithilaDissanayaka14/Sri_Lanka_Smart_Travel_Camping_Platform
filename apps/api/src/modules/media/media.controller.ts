import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { type AuthenticatedUser, CurrentUser } from '@/common/decorators/current-user.decorator';
import { Roles } from '@/common/decorators/roles.decorator';
import { AssociateMediaDto, SignMediaUploadDto } from '@/modules/media/dto/media.dto';
import { MediaService } from '@/modules/media/media.service';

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
      'Associate an uploaded Cloudinary asset with a destination or camping site (Admin only)',
  })
  public async associateMedia(
    @Body() dto: AssociateMediaDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.mediaService.associateAsset(dto, user.id);
  }

  @Patch(':id/primary')
  @ApiOperation({ summary: 'Mark an existing media asset as the primary cover photo (Admin only)' })
  public async setPrimary(@Param('id', ParseUUIDPipe) id: string) {
    return this.mediaService.setPrimaryAsset(id);
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Delete a media asset record and remove from Cloudinary if configured (Admin only)',
  })
  public async deleteMedia(@Param('id', ParseUUIDPipe) id: string) {
    return this.mediaService.deleteAsset(id);
  }

  @Get('manifest')
  @ApiOperation({
    summary: 'List destinations and camping sites that still need primary photographs (Admin only)',
  })
  public async getMissingManifest() {
    return this.mediaService.getMissingPhotoManifest();
  }
}
