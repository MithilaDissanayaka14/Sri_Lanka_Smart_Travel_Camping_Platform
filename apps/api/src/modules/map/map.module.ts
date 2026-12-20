import { Module } from '@nestjs/common';
import { MapsModule } from '@/integrations/maps/maps.module';
import { MapNearbyService } from '@/modules/map/map-nearby.service';
import { MapController } from '@/modules/map/map.controller';
import { MapService } from '@/modules/map/map.service';

@Module({
  imports: [MapsModule],
  controllers: [MapController],
  providers: [MapService, MapNearbyService],
  exports: [MapService, MapNearbyService],
})
export class MapModule {}
