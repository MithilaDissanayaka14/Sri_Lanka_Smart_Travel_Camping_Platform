import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { GeoPoint } from '@sl-travel/shared-types';
import type { AppEnv } from '@/config/env.schema';
import type { GeocodeResult, MapProvider, RouteEstimate } from '@/integrations/maps/maps.interface';

@Injectable()
export class MapboxProvider implements MapProvider {
  private readonly accessToken?: string;

  constructor(private readonly configService: ConfigService<AppEnv, true>) {
    this.accessToken = this.configService.get('MAPBOX_ACCESS_TOKEN', { infer: true });
  }

  public isConfigured(): boolean {
    return Boolean(this.accessToken);
  }

  public async geocode(_query: string): Promise<GeocodeResult[]> {
    this.assertConfigured();
    throw new ServiceUnavailableException('Mapbox geocoding integration is not implemented yet.');
  }

  public async estimateRoute(_origin: GeoPoint, _destination: GeoPoint): Promise<RouteEstimate> {
    this.assertConfigured();
    throw new ServiceUnavailableException('Mapbox routing integration is not implemented yet.');
  }

  private assertConfigured(): void {
    if (!this.isConfigured()) {
      throw new ServiceUnavailableException('MAPBOX_ACCESS_TOKEN is not configured.');
    }
  }
}
