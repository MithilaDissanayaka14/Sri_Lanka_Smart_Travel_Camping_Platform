import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { GeoPoint } from '@sl-travel/shared-types';
import type { AppEnv } from '@/config/env.schema';
import type { WeatherForecast, WeatherProvider } from '@/integrations/weather/weather.interface';

@Injectable()
export class NoopWeatherProvider implements WeatherProvider {
  private readonly apiKey?: string;

  constructor(private readonly configService: ConfigService<AppEnv, true>) {
    this.apiKey = this.configService.get('WEATHER_API_KEY', { infer: true });
  }

  public isConfigured(): boolean {
    return Boolean(this.apiKey);
  }

  public async getForecast(_location: GeoPoint): Promise<WeatherForecast> {
    throw new ServiceUnavailableException(
      'Weather provider adapter has not been selected or configured yet.',
    );
  }
}
