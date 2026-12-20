import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  NEARBY_SERVICE_CATEGORIES,
  type GeoPoint,
  type NearbyServiceCategory,
} from '@sl-travel/shared-types';
import type { AppEnv } from '@/config/env.schema';
import type {
  ExternalNearbyPlaceCandidate,
  ExternalPlacesSearchResult,
  PlacesProvider,
} from '@/integrations/maps/maps.interface';

interface OverpassElement {
  type: 'node' | 'way' | 'relation';
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

interface OverpassResponse {
  elements?: OverpassElement[];
}

interface CacheEntry {
  expiresAt: number;
  items: ExternalNearbyPlaceCandidate[];
}

const ATTRIBUTION = '© OpenStreetMap contributors';
const PROVIDER_NAME = 'OpenStreetMap Overpass';
const MAX_CACHE_ENTRIES = 100;
const MAX_EXTERNAL_RESULTS = 40;

const OVERPASS_TAG_FILTERS: Record<NearbyServiceCategory, string[]> = {
  FUEL_STATION: ['["amenity"="fuel"]'],
  ACCOMMODATION: ['["tourism"~"^(hotel|guest_house|hostel|chalet)$"]'],
  VEHICLE_REPAIR: ['["shop"="car_repair"]', '["craft"="car_repair"]', '["amenity"="car_repair"]'],
  TYRE_BATTERY: ['["shop"~"^(tyres|car_parts)$"]'],
  RESTAURANT_CAFE: ['["amenity"~"^(restaurant|cafe)$"]'],
  HOSPITAL: ['["amenity"~"^(hospital|clinic)$"]'],
  PHARMACY: ['["amenity"="pharmacy"]'],
  ATM: ['["amenity"="atm"]', '["amenity"="bank"]["atm"="yes"]'],
  SUPERMARKET: ['["shop"~"^(supermarket|convenience)$"]'],
};

function classifyElementTags(
  tags: Record<string, string>,
  requestedCategories: NearbyServiceCategory[],
): NearbyServiceCategory | null {
  const allowed = new Set(requestedCategories);
  const amenity = tags.amenity ?? '';
  const shop = tags.shop ?? '';
  const craft = tags.craft ?? '';
  const tourism = tags.tourism ?? '';

  if (allowed.has('FUEL_STATION') && amenity === 'fuel') return 'FUEL_STATION';
  if (allowed.has('HOSPITAL') && (amenity === 'hospital' || amenity === 'clinic')) {
    return 'HOSPITAL';
  }
  if (allowed.has('PHARMACY') && amenity === 'pharmacy') return 'PHARMACY';
  if (allowed.has('ATM') && (amenity === 'atm' || (amenity === 'bank' && tags.atm === 'yes'))) {
    return 'ATM';
  }
  if (allowed.has('RESTAURANT_CAFE') && (amenity === 'restaurant' || amenity === 'cafe')) {
    return 'RESTAURANT_CAFE';
  }
  if (
    allowed.has('ACCOMMODATION') &&
    ['hotel', 'guest_house', 'hostel', 'chalet'].includes(tourism)
  ) {
    return 'ACCOMMODATION';
  }
  if (
    allowed.has('VEHICLE_REPAIR') &&
    (shop === 'car_repair' || craft === 'car_repair' || amenity === 'car_repair')
  ) {
    return 'VEHICLE_REPAIR';
  }
  if (allowed.has('TYRE_BATTERY') && (shop === 'tyres' || shop === 'car_parts')) {
    return 'TYRE_BATTERY';
  }
  if (allowed.has('SUPERMARKET') && (shop === 'supermarket' || shop === 'convenience')) {
    return 'SUPERMARKET';
  }
  return null;
}

function formatOsmAddress(tags: Record<string, string>): string | null {
  const parts = [
    tags['addr:housenumber'],
    tags['addr:street'],
    tags['addr:city'] ?? tags['addr:suburb'] ?? tags['addr:town'],
  ].filter((v): v is string => Boolean(v && v.trim()));
  return parts.length > 0 ? parts.join(', ') : null;
}

function sanitizePublicUrl(raw?: string): string | null {
  if (!raw) return null;
  try {
    const url = new URL(raw.startsWith('http') ? raw : `https://${raw}`);
    if ((url.protocol === 'http:' || url.protocol === 'https:') && !url.username && !url.password) {
      return url.href;
    }
  } catch {
    return null;
  }
  return null;
}

@Injectable()
export class OverpassPlacesProvider implements PlacesProvider {
  private readonly logger = new Logger(OverpassPlacesProvider.name);
  private readonly overpassUrl: string;
  private readonly cacheTtlMs: number;
  private readonly cache = new Map<string, CacheEntry>();

  constructor(private readonly configService: ConfigService<AppEnv, true>) {
    this.overpassUrl =
      this.configService.get('OVERPASS_API_URL', { infer: true }) ||
      'https://overpass-api.de/api/interpreter';
    const ttlSeconds =
      this.configService.get('MAP_PROVIDER_CACHE_TTL_SECONDS', { infer: true }) ?? 300;
    this.cacheTtlMs = ttlSeconds * 1000;
  }

  public async searchNearbyPlaces(params: {
    points: GeoPoint[];
    radiusMeters: number;
    categories?: NearbyServiceCategory[];
  }): Promise<ExternalPlacesSearchResult> {
    const points = params.points.slice(0, 3);
    if (points.length === 0) {
      return {
        status: 'unavailable',
        providerName: PROVIDER_NAME,
        attribution: ATTRIBUTION,
        notice: 'No search coordinates provided.',
        items: [],
      };
    }

    const radius = Math.max(500, Math.min(25000, Math.round(params.radiusMeters)));
    const categories =
      params.categories && params.categories.length > 0
        ? params.categories
        : [...NEARBY_SERVICE_CATEGORIES];

    const cacheKey = this.buildCacheKey(points, radius, categories);
    const cached = this.cache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return {
        status: 'available',
        providerName: PROVIDER_NAME,
        attribution: ATTRIBUTION,
        notice: null,
        items: cached.items,
      };
    }

    const statements: string[] = [];
    for (const pt of points) {
      for (const category of categories) {
        for (const selector of OVERPASS_TAG_FILTERS[category]) {
          statements.push(`nwr${selector}(around:${radius},${pt.latitude},${pt.longitude});`);
        }
      }
    }

    const query = `[out:json][timeout:10];(${statements.join('')});out center ${MAX_EXTERNAL_RESULTS};`;

    try {
      const response = await fetch(this.overpassUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          'User-Agent': 'SriLankaSmartTravel/1.0 (+https://sl-travel.local)',
        },
        body: `data=${encodeURIComponent(query)}`,
        signal: AbortSignal.timeout(9000),
      });

      if (!response.ok) {
        this.logger.warn(`Overpass request returned HTTP ${response.status}`);
        return {
          status: 'unavailable',
          providerName: PROVIDER_NAME,
          attribution: ATTRIBUTION,
          notice:
            'External OpenStreetMap listings are temporarily unavailable; showing platform-curated records only.',
          items: [],
        };
      }

      const payload = (await response.json()) as OverpassResponse;
      const seenIds = new Set<string>();
      const items: ExternalNearbyPlaceCandidate[] = [];

      for (const el of payload.elements ?? []) {
        const tags = el.tags ?? {};
        const name = (tags['name:en'] ?? tags.name ?? '').trim();
        if (!name) continue;

        const lat = el.lat ?? el.center?.lat;
        const lng = el.lon ?? el.center?.lon;
        if (typeof lat !== 'number' || typeof lng !== 'number') continue;

        const category = classifyElementTags(tags, categories);
        if (!category) continue;

        const providerPlaceId = `osm:${el.type}:${el.id}`;
        if (seenIds.has(providerPlaceId)) continue;
        seenIds.add(providerPlaceId);

        items.push({
          providerPlaceId,
          name,
          category,
          address: formatOsmAddress(tags),
          district: tags['addr:district'] ?? tags['addr:city'] ?? null,
          latitude: lat,
          longitude: lng,
          publicPhone: tags.phone ?? tags['contact:phone'] ?? null,
          websiteUrl: sanitizePublicUrl(tags.website ?? tags['contact:website']),
          openingHoursText: tags.opening_hours ?? null,
          attribution: ATTRIBUTION,
        });

        if (items.length >= MAX_EXTERNAL_RESULTS) break;
      }

      this.writeCache(cacheKey, items);

      return {
        status: 'available',
        providerName: PROVIDER_NAME,
        attribution: ATTRIBUTION,
        notice: null,
        items,
      };
    } catch (err) {
      this.logger.warn(
        `Overpass lookup failed: ${err instanceof Error ? err.message : 'Unknown error'}`,
      );
      return {
        status: 'unavailable',
        providerName: PROVIDER_NAME,
        attribution: ATTRIBUTION,
        notice:
          'External OpenStreetMap listings timed out or are unavailable; showing platform-curated records only.',
        items: [],
      };
    }
  }

  private buildCacheKey(
    points: GeoPoint[],
    radius: number,
    categories: NearbyServiceCategory[],
  ): string {
    const roundedPoints = points
      .map((p) => `${p.latitude.toFixed(2)},${p.longitude.toFixed(2)}`)
      .join('|');
    const sortedCats = [...categories].sort().join(',');
    const bucketedRadius = Math.round(radius / 500) * 500;
    return `${roundedPoints}::${bucketedRadius}::${sortedCats}`;
  }

  private writeCache(key: string, items: ExternalNearbyPlaceCandidate[]): void {
    if (this.cache.size >= MAX_CACHE_ENTRIES) {
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey) this.cache.delete(oldestKey);
    }
    this.cache.set(key, {
      expiresAt: Date.now() + this.cacheTtlMs,
      items,
    });
  }
}
