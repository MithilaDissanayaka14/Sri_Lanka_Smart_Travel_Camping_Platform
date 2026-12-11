import { Module } from '@nestjs/common';
import { CloudinaryService } from '@/integrations/cloudinary/cloudinary.service';

@Module({
  providers: [CloudinaryService],
  exports: [CloudinaryService],
})
export class CloudinaryModule {}
