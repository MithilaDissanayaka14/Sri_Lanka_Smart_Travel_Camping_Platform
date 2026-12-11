import { Module } from '@nestjs/common';
import { MapboxProvider } from '@/integrations/maps/mapbox.provider';
import { MAP_PROVIDER_TOKEN } from '@/integrations/maps/maps.interface';

@Module({
  providers: [
    MapboxProvider,
    {
      provide: MAP_PROVIDER_TOKEN,
      useExisting: MapboxProvider,
    },
  ],
  exports: [MAP_PROVIDER_TOKEN],
})
export class MapsModule {}
