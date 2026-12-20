import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';
import type { NearbyPlaceReportReason } from '@sl-travel/shared-types';
import {
  fetchAlongRouteNearbyServices,
  fetchMapDirections,
  fetchMapLocations,
  fetchNearbyServices,
  submitNearbyPlaceReport,
  type AlongRouteNearbyPayload,
  type DirectionsParams,
  type MapLocationsFilters,
  type NearbyServicesParams,
} from '@/features/map/services/map.service';

export function useMapLocationsQuery(filters: MapLocationsFilters) {
  return useQuery({
    queryKey: ['map', 'locations', filters],
    queryFn: () => fetchMapLocations(filters),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });
}

export function useNearbyServicesQuery(params: NearbyServicesParams | null, enabled: boolean) {
  return useQuery({
    queryKey: ['map', 'nearby-services', params],
    queryFn: () => fetchNearbyServices(params!),
    enabled: Boolean(enabled && params),
    staleTime: 120_000,
  });
}

export function useAlongRouteServicesQuery(
  payload: AlongRouteNearbyPayload | null,
  enabled: boolean,
) {
  return useQuery({
    queryKey: ['map', 'nearby-along-route', payload],
    queryFn: () => fetchAlongRouteNearbyServices(payload!),
    enabled: Boolean(enabled && payload && payload.coordinates.length >= 2),
    staleTime: 120_000,
  });
}

export function useMapDirectionsQuery(params: DirectionsParams | null, enabled: boolean) {
  return useQuery({
    queryKey: ['map', 'directions', params],
    queryFn: () => fetchMapDirections(params!),
    enabled: Boolean(enabled && params),
    retry: false,
    staleTime: 120_000,
  });
}

export function useSubmitNearbyReportMutation() {
  return useMutation({
    mutationFn: ({
      nearbyPlaceId,
      reason,
      comment,
    }: {
      nearbyPlaceId: string;
      reason: NearbyPlaceReportReason;
      comment: string;
    }) => submitNearbyPlaceReport(nearbyPlaceId, { reason, comment }),
  });
}
