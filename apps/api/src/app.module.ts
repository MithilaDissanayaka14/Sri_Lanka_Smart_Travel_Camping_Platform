import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AllExceptionsFilter } from '@/common/filters/all-exceptions.filter';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { ResponseInterceptor } from '@/common/interceptors/response.interceptor';
import { validateEnv } from '@/config/env.schema';
import { DatabaseModule } from '@/database/database.module';
import { AiModule } from '@/integrations/ai/ai.module';
import { CloudinaryModule } from '@/integrations/cloudinary/cloudinary.module';
import { MapsModule } from '@/integrations/maps/maps.module';
import { WeatherModule } from '@/integrations/weather/weather.module';
import { AdminModule } from '@/modules/admin/admin.module';
import { AuthModule } from '@/modules/auth/auth.module';
import { CampingModule } from '@/modules/camping/camping.module';
import { CategoriesModule } from '@/modules/categories/categories.module';
import { ContentModule } from '@/modules/content/content.module';
import { DestinationsModule } from '@/modules/destinations/destinations.module';
import { HealthModule } from '@/modules/health/health.module';
import { HomeModule } from '@/modules/home/home.module';
import { MapModule } from '@/modules/map/map.module';
import { MediaModule } from '@/modules/media/media.module';
import { SearchModule } from '@/modules/search/search.module';
import { TravelIntelligenceModule } from '@/modules/travel-intelligence/travel-intelligence.module';
import { UsersModule } from '@/modules/users/users.module';
import { PackingChecklistsModule } from '@/modules/packing-checklists/packing-checklists.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnv,
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100,
      },
    ]),
    DatabaseModule,
    HealthModule,
    UsersModule,
    AuthModule,
    AdminModule,
    MediaModule,
    CategoriesModule,
    DestinationsModule,
    CampingModule,
    PackingChecklistsModule,
    MapModule,
    SearchModule,
    ContentModule,
    TravelIntelligenceModule,
    HomeModule,
    CloudinaryModule,
    MapsModule,
    WeatherModule,
    AiModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: ResponseInterceptor,
    },
  ],
})
export class AppModule {}
