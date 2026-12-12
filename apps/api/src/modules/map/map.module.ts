import { Module } from '@nestjs/common';
import { MapsModule } from '@/integrations/maps/maps.module';
import { MapController } from '@/modules/map/map.controller';
import { MapService } from '@/modules/map/map.service';

@Module({
  imports: [MapsModule],
  controllers: [MapController],
  providers: [MapService],
  exports: [MapService],
})
export class MapModule {}

