import type {
  GeoPoint,
  MapLocationsResponseDto,
  MapMarkerType,
  MapRouteResponseDto,
  NearbyPlaceReportReason,
  NearbyServiceCategory,
  NearbyServicesResponseDto,
  SupportedLanguage,
  TravelMode,
  VerificationStatus,
} from '@sl-travel/shared-types';
import { apiClient, unwrapApiResponse } from '@/lib/api-client';

export interface MapLocationsFilters {
  lang: SupportedLanguage;
  q?: string;
  type?: 'all' | MapMarkerType;
  categorySlug?: string;
  district?: string;
  province?: string;
  verificationStatus?: VerificationStatus | '';
  facility?: string;
  page?: number;
  limit?: number;
}

export interface NearbyServicesParams {
  lang: SupportedLanguage;
  destinationId?: string;
  lat?: number;
  lng?: number;
  radiusMeters?: number;
  categories?: NearbyServiceCategory[];
  source?: 'all' | 'curated' | 'external';
  q?: string;
}

export interface AlongRouteNearbyPayload {
  lang: SupportedLanguage;
  coordinates: Array<[number, number]>;
  bufferMeters?: number;
  categories?: NearbyServiceCategory[];
  source?: 'all' | 'curated' | 'external';
}

export interface DirectionsParams {
  origin: GeoPoint;
  destination: GeoPoint;
  mode: TravelMode;
}

export function fetchMapLocations(filters: MapLocationsFilters): Promise<MapLocationsResponseDto> {
  return unwrapApiResponse(
    apiClient.get('/map/locations', {
      params: {
        lang: filters.lang,
        ...(filters.q ? { q: filters.q } : {}),
        ...(filters.type && filters.type !== 'all' ? { type: filters.type } : {}),
        ...(filters.categorySlug ? { categorySlug: filters.categorySlug } : {}),
        ...(filters.district ? { district: filters.district } : {}),
        ...(filters.province ? { province: filters.province } : {}),
        ...(filters.verificationStatus ? { verificationStatus: filters.verificationStatus } : {}),
        ...(filters.facility ? { facility: filters.facility } : {}),
        page: filters.page ?? 1,
        limit: filters.limit ?? 60,
      },
    }),
  );
}

export function fetchNearbyServices(
  params: NearbyServicesParams,
): Promise<NearbyServicesResponseDto> {
  return unwrapApiResponse(
    apiClient.get('/map/nearby-services', {
      params: {
        lang: params.lang,
        ...(params.destinationId ? { destinationId: params.destinationId } : {}),
        ...(params.lat !== undefined ? { lat: params.lat } : {}),
        ...(params.lng !== undefined ? { lng: params.lng } : {}),
        ...(params.radiusMeters !== undefined ? { radiusMeters: params.radiusMeters } : {}),
        ...(params.categories && params.categories.length > 0
          ? { categories: params.categories.join(',') }
          : {}),
        ...(params.source ? { source: params.source } : {}),
        ...(params.q ? { q: params.q } : {}),
      },
    }),
  );
}

export function fetchAlongRouteNearbyServices(
  payload: AlongRouteNearbyPayload,
): Promise<NearbyServicesResponseDto> {
  return unwrapApiResponse(apiClient.post('/map/nearby-services/along-route', payload));
}

export function fetchMapDirections(params: DirectionsParams): Promise<MapRouteResponseDto> {
  return unwrapApiResponse(
    apiClient.get('/map/routes', {
      params: {
        originLat: params.origin.latitude,
        originLng: params.origin.longitude,
        destLat: params.destination.latitude,
        destLng: params.destination.longitude,
        mode: params.mode,
      },
    }),
  );
}

export function submitNearbyPlaceReport(
  nearbyPlaceId: string,
  payload: { reason: NearbyPlaceReportReason; comment: string },
): Promise<{ id: string; status: 'PENDING' }> {
  return unwrapApiResponse(apiClient.post(`/map/nearby-places/${nearbyPlaceId}/reports`, payload));
}
