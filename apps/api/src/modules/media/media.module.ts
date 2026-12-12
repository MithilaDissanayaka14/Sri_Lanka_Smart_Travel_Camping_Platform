import { Module } from '@nestjs/common';
import { CloudinaryModule } from '@/integrations/cloudinary/cloudinary.module';
import { AdminModule } from '@/modules/admin/admin.module';
import { MediaController } from '@/modules/media/media.controller';
import { MediaService } from '@/modules/media/media.service';

@Module({
  imports: [CloudinaryModule, AdminModule],
  controllers: [MediaController],
  providers: [MediaService],
  exports: [MediaService],
})
export class MediaModule {}
