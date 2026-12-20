import type {
  GeoPoint,
  MapRouteResponseDto,
  NearbyServiceCategory,
  SectionAvailabilityStatus,
  TravelMode,
} from '@sl-travel/shared-types';

export const MAP_PROVIDER_TOKEN = Symbol('MAP_PROVIDER_TOKEN');
export const PLACES_PROVIDER_TOKEN = Symbol('PLACES_PROVIDER_TOKEN');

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
  fetchDirections(
    origin: GeoPoint,
    destination: GeoPoint,
    mode: TravelMode,
  ): Promise<MapRouteResponseDto>;
}

export interface ExternalNearbyPlaceCandidate {
  providerPlaceId: string;
  name: string;
  category: NearbyServiceCategory;
  address: string | null;
  district: string | null;
  latitude: number;
  longitude: number;
  publicPhone: string | null;
  websiteUrl: string | null;
  openingHoursText: string | null;
  attribution: string;
}

export interface ExternalPlacesSearchResult {
  status: SectionAvailabilityStatus;
  providerName: string;
  attribution: string | null;
  notice: string | null;
  items: ExternalNearbyPlaceCandidate[];
}

export interface PlacesProvider {
  searchNearbyPlaces(params: {
    points: GeoPoint[];
    radiusMeters: number;
    categories?: NearbyServiceCategory[];
  }): Promise<ExternalPlacesSearchResult>;
}
