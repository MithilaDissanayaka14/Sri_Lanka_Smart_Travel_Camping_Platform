import { Module } from '@nestjs/common';
import { DestinationsController } from '@/modules/destinations/destinations.controller';
import { DestinationsService } from '@/modules/destinations/destinations.service';

@Module({
  controllers: [DestinationsController],
  providers: [DestinationsService],
  exports: [DestinationsService],
})
export class DestinationsModule {}

