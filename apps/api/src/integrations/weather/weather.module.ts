import { Module } from '@nestjs/common';
import { NoopWeatherProvider } from '@/integrations/weather/noop-weather.provider';
import { WEATHER_PROVIDER_TOKEN } from '@/integrations/weather/weather.interface';

@Module({
  providers: [
    NoopWeatherProvider,
    {
      provide: WEATHER_PROVIDER_TOKEN,
      useExisting: NoopWeatherProvider,
    },
  ],
  exports: [WEATHER_PROVIDER_TOKEN],
})
export class WeatherModule {}
