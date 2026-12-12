import { Module } from '@nestjs/common';
import { CampingModule } from '@/modules/camping/camping.module';
import { CategoriesModule } from '@/modules/categories/categories.module';
import { ContentModule } from '@/modules/content/content.module';
import { DestinationsModule } from '@/modules/destinations/destinations.module';
import { HomeController } from '@/modules/home/home.controller';
import { HomeService } from '@/modules/home/home.service';
import { MapModule } from '@/modules/map/map.module';
import { TravelIntelligenceModule } from '@/modules/travel-intelligence/travel-intelligence.module';

@Module({
  imports: [
    CategoriesModule,
    DestinationsModule,
    CampingModule,
    MapModule,
    ContentModule,
    TravelIntelligenceModule,
  ],
  controllers: [HomeController],
  providers: [HomeService],
  exports: [HomeService],
})
export class HomeModule {}

