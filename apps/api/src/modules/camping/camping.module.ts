import { Module } from '@nestjs/common';
import { CampingController } from '@/modules/camping/camping.controller';
import { CampingService } from '@/modules/camping/camping.service';

@Module({
  controllers: [CampingController],
  providers: [CampingService],
  exports: [CampingService],
})
export class CampingModule {}

