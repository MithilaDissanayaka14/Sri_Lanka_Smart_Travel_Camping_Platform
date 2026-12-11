import type { GeoPoint } from '@sl-travel/shared-types';

export const MAP_PROVIDER_TOKEN = Symbol('MAP_PROVIDER_TOKEN');

export interface GeocodeResult {
  label: string;
  coordinates: GeoPoint;
  district?: string;
}

export interface RouteEstimate {
  distanceMeters: number;
  durationSeconds: number;
}

export interface MapProvider {
  isConfigured(): boolean;
  geocode(query: string): Promise<GeocodeResult[]>;
  estimateRoute(origin: GeoPoint, destination: GeoPoint): Promise<RouteEstimate>;
}
