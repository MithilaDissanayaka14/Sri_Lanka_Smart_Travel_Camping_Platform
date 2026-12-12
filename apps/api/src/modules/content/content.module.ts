import { Module } from '@nestjs/common';
import { ContentController } from '@/modules/content/content.controller';
import { ContentService } from '@/modules/content/content.service';

@Module({
  controllers: [ContentController],
  providers: [ContentService],
  exports: [ContentService],
})
export class ContentModule {}

