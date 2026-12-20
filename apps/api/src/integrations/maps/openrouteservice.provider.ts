import { HttpException, HttpStatus, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { GeoPoint, MapRouteResponseDto, TravelMode } from '@sl-travel/shared-types';
import type { AppEnv } from '@/config/env.schema';
import type { GeocodeResult, MapProvider, RouteEstimate } from '@/integrations/maps/maps.interface';

type OrsProfile = 'driving-car' | 'foot-walking' | 'cycling-regular';

interface OrsGeoJsonStep {
  distance?: number;
  duration?: number;
  instruction?: string;
  name?: string;
}

interface OrsGeoJsonSegment {
  distance?: number;
  duration?: number;
  steps?: OrsGeoJsonStep[];
}

interface OrsGeoJsonFeature {
  type?: string;
  properties?: {
    summary?: {
      distance?: number;
      duration?: number;
    };
    segments?: OrsGeoJsonSegment[];
  };
  geometry?: {
    type?: string;
    coordinates?: Array<[number, number] | [number, number, number]>;
  };
}

interface OrsGeoJsonDirectionsResponse {
  type?: string;
  features?: OrsGeoJsonFeature[];
  error?: {
    code?: number;
    message?: string;
  };
  message?: string;
}

const DEFAULT_ORS_BASE_URL = 'https://api.heigit.org/openrouteservice/v2';
const ORS_ATTRIBUTION = '© openrouteservice.org by HeiGIT | Map data © OpenStreetMap contributors';

const PROFILE_BY_MODE: Record<TravelMode, OrsProfile> = {
  driving: 'driving-car',
  walking: 'foot-walking',
  cycling: 'cycling-regular',
};

@Injectable()
export class OpenRouteServiceProvider implements MapProvider {
  private readonly apiKey?: string;
  private readonly baseUrl: string;

  constructor(private readonly configService: ConfigService<AppEnv, true>) {
    this.apiKey = this.configService.get('OPENROUTESERVICE_API_KEY', { infer: true });
    this.baseUrl = (
      this.configService.get('OPENROUTESERVICE_BASE_URL', { infer: true }) || DEFAULT_ORS_BASE_URL
    ).replace(/\/$/, '');
  }

  public isConfigured(): boolean {
    return Boolean(this.apiKey);
  }

  public async geocode(_query: string): Promise<GeocodeResult[]> {
    throw new ServiceUnavailableException(
      'Server-side geocoding is not enabled for the current routing provider.',
    );
  }

  public async estimateRoute(origin: GeoPoint, destination: GeoPoint): Promise<RouteEstimate> {
    const route = await this.fetchDirections(origin, destination, 'driving');
    return {
      distanceMeters: route.distanceMeters,
      durationSeconds: route.durationSeconds,
    };
  }

  public async fetchDirections(
    origin: GeoPoint,
    destination: GeoPoint,
    mode: TravelMode,
  ): Promise<MapRouteResponseDto> {
    this.assertConfigured();

    const profile = PROFILE_BY_MODE[mode];
    const url = `${this.baseUrl}/directions/${profile}/geojson`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: this.apiKey!,
          'Content-Type': 'application/json; charset=utf-8',
          Accept: 'application/json, application/geo+json',
        },
        body: JSON.stringify({
          coordinates: [
            [origin.longitude, origin.latitude],
            [destination.longitude, destination.latitude],
          ],
          instructions: true,
          geometry: true,
        }),
        signal: AbortSignal.timeout(8000),
      });

      if (response.status === HttpStatus.TOO_MANY_REQUESTS) {
        throw new HttpException(
          'Routing rate limit exceeded. Please try again shortly.',
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }

      if (response.status === HttpStatus.UNAUTHORIZED || response.status === HttpStatus.FORBIDDEN) {
        throw new ServiceUnavailableException(
          'Directions service rejected the configured OpenRouteService API key.',
        );
      }

      const payload = (await response
        .json()
        .catch(() => null)) as OrsGeoJsonDirectionsResponse | null;

      if (!response.ok) {
        const providerMsg = payload?.error?.message || payload?.message;
        throw new ServiceUnavailableException(
          providerMsg
            ? `Routing request failed: ${providerMsg}`
            : 'Directions service returned an error from OpenRouteService.',
        );
      }

      const primaryFeature = payload?.features?.[0];
      const rawCoordinates = primaryFeature?.geometry?.coordinates;

      if (
        !primaryFeature ||
        primaryFeature.geometry?.type !== 'LineString' ||
        !Array.isArray(rawCoordinates) ||
        rawCoordinates.length < 2
      ) {
        throw new ServiceUnavailableException(
          'No drivable, walkable, or cycling route was returned between these points.',
        );
      }

      const normalizedCoordinates: Array<[number, number]> = [];
      for (const coord of rawCoordinates) {
        if (
          Array.isArray(coord) &&
          coord.length >= 2 &&
          typeof coord[0] === 'number' &&
          typeof coord[1] === 'number' &&
          Number.isFinite(coord[0]) &&
          Number.isFinite(coord[1])
        ) {
          normalizedCoordinates.push([coord[0], coord[1]]);
        }
      }

      if (normalizedCoordinates.length < 2) {
        throw new ServiceUnavailableException(
          'Routing provider returned invalid route coordinates.',
        );
      }

      const segments = primaryFeature.properties?.segments ?? [];
      const summary = primaryFeature.properties?.summary;

      const rawDistance =
        typeof summary?.distance === 'number'
          ? summary.distance
          : segments.reduce((sum, seg) => sum + (seg.distance ?? 0), 0);
      const rawDuration =
        typeof summary?.duration === 'number'
          ? summary.duration
          : segments.reduce((sum, seg) => sum + (seg.duration ?? 0), 0);

      const steps = segments.flatMap((seg) =>
        (seg.steps ?? [])
          .filter(
            (step) => typeof step.instruction === 'string' && step.instruction.trim().length > 0,
          )
          .map((step) => ({
            instruction: step.instruction!.trim(),
            distanceMeters: Math.round(step.distance ?? 0),
            durationSeconds: Math.round(step.duration ?? 0),
            ...(step.name && step.name !== '-' ? { name: step.name } : {}),
          })),
      );

      return {
        mode,
        providerName: 'OpenRouteService',
        distanceMeters: Math.round(rawDistance),
        durationSeconds: Math.round(rawDuration),
        geometry: {
          type: 'LineString',
          coordinates: normalizedCoordinates,
        },
        steps,
        origin,
        destination,
        attribution: ORS_ATTRIBUTION,
      };
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      }
      if (err instanceof Error && (err.name === 'TimeoutError' || err.name === 'AbortError')) {
        throw new ServiceUnavailableException(
          'OpenRouteService routing request timed out. Please try again.',
        );
      }
      throw new ServiceUnavailableException(
        'OpenRouteService routing provider is temporarily unavailable.',
      );
    }
  }

  private assertConfigured(): void {
    if (!this.isConfigured()) {
      throw new ServiceUnavailableException(
        'Directions are unavailable because OPENROUTESERVICE_API_KEY is not configured.',
      );
    }
  }
}
