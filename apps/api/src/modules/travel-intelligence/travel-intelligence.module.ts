import { Module } from '@nestjs/common';
import { MapsModule } from '@/integrations/maps/maps.module';
import { WeatherModule } from '@/integrations/weather/weather.module';
import { TravelIntelligenceController } from '@/modules/travel-intelligence/travel-intelligence.controller';
import { TravelIntelligenceService } from '@/modules/travel-intelligence/travel-intelligence.service';

@Module({
  imports: [WeatherModule, MapsModule],
  controllers: [TravelIntelligenceController],
  providers: [TravelIntelligenceService],
  exports: [TravelIntelligenceService],
})
export class TravelIntelligenceModule {}

