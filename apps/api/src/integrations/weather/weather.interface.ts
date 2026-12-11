import type { GeoPoint } from '@sl-travel/shared-types';

export const WEATHER_PROVIDER_TOKEN = Symbol('WEATHER_PROVIDER_TOKEN');

export interface WeatherForecast {
  temperatureCelsius: number;
  precipitationProbability: number;
  windSpeedKmh: number;
  conditionSummary: string;
  observedAt: string;
}

export interface WeatherProvider {
  isConfigured(): boolean;
  getForecast(location: GeoPoint): Promise<WeatherForecast>;
}
