import { Module } from '@nestjs/common';
import { MAP_PROVIDER_TOKEN, PLACES_PROVIDER_TOKEN } from '@/integrations/maps/maps.interface';
import { OpenRouteServiceProvider } from '@/integrations/maps/openrouteservice.provider';
import { OverpassPlacesProvider } from '@/integrations/maps/overpass-places.provider';

@Module({
  providers: [
    OpenRouteServiceProvider,
    OverpassPlacesProvider,
    {
      provide: MAP_PROVIDER_TOKEN,
      useExisting: OpenRouteServiceProvider,
    },
    {
      provide: PLACES_PROVIDER_TOKEN,
      useExisting: OverpassPlacesProvider,
    },
  ],
  exports: [MAP_PROVIDER_TOKEN, PLACES_PROVIDER_TOKEN],
})
export class MapsModule {}
