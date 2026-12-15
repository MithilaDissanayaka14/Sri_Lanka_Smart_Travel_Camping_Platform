import { Module } from '@nestjs/common';
import { CampingController } from '@/modules/camping/camping.controller';
import { CampingService } from '@/modules/camping/camping.service';
import { CampingListingService } from './camping-listing.service';

@Module({
  controllers: [CampingController],
  providers: [CampingService, CampingListingService],
  exports: [CampingService],
})
export class CampingModule {}
