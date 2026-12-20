import type { GeoPoint, NearbyServiceItemDto } from '@sl-travel/shared-types';

const EARTH_RADIUS_M = 6371000;

export function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function haversineMeters(a: GeoPoint, b: GeoPoint): number {
  const dLat = toRadians(b.latitude - a.latitude);
  const dLng = toRadians(b.longitude - a.longitude);
  const lat1 = toRadians(a.latitude);
  const lat2 = toRadians(b.latitude);

  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);

  return Math.round(2 * EARTH_RADIUS_M * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h)));
}

function pointToSegmentMeters(p: GeoPoint, a: [number, number], b: [number, number]): number {
  const refLat = toRadians(p.latitude);
  const mPerDegLat = 111132.92;
  const mPerDegLng = 111412.84 * Math.cos(refLat);

  const ax = (a[0] - p.longitude) * mPerDegLng;
  const ay = (a[1] - p.latitude) * mPerDegLat;
  const bx = (b[0] - p.longitude) * mPerDegLng;
  const by = (b[1] - p.latitude) * mPerDegLat;

  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) {
    return Math.round(Math.hypot(ax, ay));
  }

  const t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / lenSq));
  const closestX = ax + t * dx;
  const closestY = ay + t * dy;
  return Math.round(Math.hypot(closestX, closestY));
}

export function pointToPolylineMeters(point: GeoPoint, line: Array<[number, number]>): number {
  if (line.length === 0) return Number.MAX_SAFE_INTEGER;
  if (line.length === 1) {
    return haversineMeters(point, { longitude: line[0]![0], latitude: line[0]![1] });
  }
  let best = Number.MAX_SAFE_INTEGER;
  for (let i = 0; i < line.length - 1; i++) {
    const dist = pointToSegmentMeters(point, line[i]!, line[i + 1]!);
    if (dist < best) best = dist;
  }
  return best;
}

export function sampleRouteCorridorPoints(
  line: Array<[number, number]>,
  maxSamples = 3,
): GeoPoint[] {
  if (line.length === 0) return [];
  if (line.length <= maxSamples) {
    return line.map(([lng, lat]) => ({ longitude: lng, latitude: lat }));
  }

  const indices = new Set<number>();
  for (let i = 0; i < maxSamples; i++) {
    const idx = Math.round((i * (line.length - 1)) / (maxSamples - 1));
    indices.add(idx);
  }
  return Array.from(indices).map((idx) => ({
    longitude: line[idx]![0],
    latitude: line[idx]![1],
  }));
}

function normalizePlaceName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function namesMatchConservatively(a: string, b: string): boolean {
  const normA = normalizePlaceName(a);
  const normB = normalizePlaceName(b);
  if (!normA || !normB) return false;
  if (normA === normB) return true;

  const wordsA = new Set(normA.split(' ').filter((w) => w.length >= 3));
  const wordsB = new Set(normB.split(' ').filter((w) => w.length >= 3));
  if (wordsA.size === 0 || wordsB.size === 0) return false;

  let overlap = 0;
  for (const w of wordsA) {
    if (wordsB.has(w)) overlap++;
  }
  const minSize = Math.min(wordsA.size, wordsB.size);
  return overlap / minSize >= 0.75;
}

export function deduplicateNearbyServices(
  curated: NearbyServiceItemDto[],
  external: NearbyServiceItemDto[],
): NearbyServiceItemDto[] {
  const keptExternal: NearbyServiceItemDto[] = [];

  for (const ext of external) {
    const duplicateOfCurated = curated.some((cur) => {
      if (cur.category !== ext.category) return false;
      const distance = haversineMeters(
        { latitude: cur.latitude, longitude: cur.longitude },
        { latitude: ext.latitude, longitude: ext.longitude },
      );
      if (distance > 120) return false;
      return namesMatchConservatively(cur.name, ext.name);
    });

    if (!duplicateOfCurated) {
      keptExternal.push(ext);
    }
  }

  return [...curated, ...keptExternal].sort((a, b) => {
    if (a.isLinkedToDestination !== b.isLinkedToDestination) {
      return a.isLinkedToDestination ? -1 : 1;
    }
    return (
      (a.distanceMeters ?? Number.MAX_SAFE_INTEGER) - (b.distanceMeters ?? Number.MAX_SAFE_INTEGER)
    );
  });
}
