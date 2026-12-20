import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import {
  Compass,
  Landmark,
  LocateFixed,
  Maximize2,
  Minus,
  Plus,
  RotateCcw,
  Store,
  Tent,
  MapPin,
} from 'lucide-react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import type {
  GeoPoint,
  MapLocationItemDto,
  MapRouteResponseDto,
  NearbyServiceItemDto,
} from '@sl-travel/shared-types';
import { env } from '@/config/env';
import { MapLegend } from '@/features/map/components/MapLegend';
import type { MapScreenCopy } from '@/features/map/data/map.i18n';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/utils/cn';

const SRI_LANKA_BOUNDS = {
  minLat: 5.82,
  maxLat: 9.92,
  minLng: 79.52,
  maxLng: 81.98,
  width: 400,
  height: 560,
};

function projectToSvg(lat: number, lng: number): { x: number; y: number } {
  const x =
    ((lng - SRI_LANKA_BOUNDS.minLng) / (SRI_LANKA_BOUNDS.maxLng - SRI_LANKA_BOUNDS.minLng)) *
    SRI_LANKA_BOUNDS.width;
  const y =
    ((SRI_LANKA_BOUNDS.maxLat - lat) / (SRI_LANKA_BOUNDS.maxLat - SRI_LANKA_BOUNDS.minLat)) *
    SRI_LANKA_BOUNDS.height;
  return { x, y };
}

const SRI_LANKA_ISLAND_PATH =
  'M 103 20 L 122 14 L 148 28 L 178 65 L 228 118 L 270 165 L 302 218 L 325 272 L 368 335 L 385 385 L 372 428 L 334 468 L 285 498 L 234 522 L 185 544 L 136 538 L 95 512 L 66 470 L 58 415 L 48 358 L 46 298 L 52 242 L 65 186 L 78 135 L 92 78 L 86 42 Z';

const HIGHLAND_CONTOUR_PATH =
  'M 148 258 C 175 236, 225 244, 245 282 C 266 324, 256 382, 218 408 C 180 434, 134 405, 128 355 C 122 308, 126 276, 148 258 Z';

interface ClusterOrMarker {
  key: string;
  isCluster: boolean;
  count: number;
  latitude: number;
  longitude: number;
  items: MapLocationItemDto[];
}

function clusterLocations(items: MapLocationItemDto[], zoom: number): ClusterOrMarker[] {
  if (zoom >= 1.35 || items.length <= 6) {
    return items.map((item) => ({
      key: item.id,
      isCluster: false,
      count: 1,
      latitude: item.latitude,
      longitude: item.longitude,
      items: [item],
    }));
  }

  const cellSizeDeg = 0.42;
  const buckets = new Map<string, MapLocationItemDto[]>();
  for (const item of items) {
    const gx = Math.floor(item.longitude / cellSizeDeg);
    const gy = Math.floor(item.latitude / cellSizeDeg);
    const bucketKey = `${gx}:${gy}`;
    const list = buckets.get(bucketKey) ?? [];
    list.push(item);
    buckets.set(bucketKey, list);
  }

  return Array.from(buckets.entries()).map(([bucketKey, group]) => {
    if (group.length === 1) {
      const single = group[0]!;
      return {
        key: single.id,
        isCluster: false,
        count: 1,
        latitude: single.latitude,
        longitude: single.longitude,
        items: group,
      };
    }
    const avgLat = group.reduce((sum, i) => sum + i.latitude, 0) / group.length;
    const avgLng = group.reduce((sum, i) => sum + i.longitude, 0) / group.length;
    return {
      key: `cluster-${bucketKey}`,
      isCluster: true,
      count: group.length,
      latitude: avgLat,
      longitude: avgLng,
      items: group,
    };
  });
}

interface MapCanvasProps {
  copy: MapScreenCopy;
  locations: MapLocationItemDto[];
  nearbyServices: NearbyServiceItemDto[];
  selectedLocationId: string | null;
  selectedServiceId: string | null;
  onSelectLocation: (item: MapLocationItemDto) => void;
  onSelectService: (service: NearbyServiceItemDto) => void;
  routeData?: MapRouteResponseDto;
  userCoords: GeoPoint | null;
  geoMessage: string | null;
  onRequestMyLocation: () => void;
}

export function MapCanvas({
  copy,
  locations,
  nearbyServices,
  selectedLocationId,
  selectedServiceId,
  onSelectLocation,
  onSelectService,
  routeData,
  userCoords,
  geoMessage,
  onRequestMyLocation,
}: MapCanvasProps) {
  const { resolvedTheme } = useTheme();
  const hasMapboxToken = Boolean(env.VITE_MAPBOX_PUBLIC_TOKEN);
  const [mapboxReady, setMapboxReady] = useState(false);
  const [mapboxFailed, setMapboxFailed] = useState(false);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<mapboxgl.Map | null>(null);

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);

  const locationsRef = useRef(locations);
  const servicesRef = useRef(nearbyServices);
  const onSelectLocationRef = useRef(onSelectLocation);
  const onSelectServiceRef = useRef(onSelectService);
  useEffect(() => {
    locationsRef.current = locations;
    servicesRef.current = nearbyServices;
    onSelectLocationRef.current = onSelectLocation;
    onSelectServiceRef.current = onSelectService;
  }, [locations, nearbyServices, onSelectLocation, onSelectService]);

  const useLiveMapbox = hasMapboxToken && !mapboxFailed;

  // Initialize Mapbox GL JS when public browser token is provided
  useEffect(() => {
    if (!useLiveMapbox || !mapContainerRef.current) return;

    let disposed = false;
    try {
      mapboxgl.accessToken = env.VITE_MAPBOX_PUBLIC_TOKEN!;
      const map = new mapboxgl.Map({
        container: mapContainerRef.current,
        style:
          resolvedTheme === 'dark'
            ? 'mapbox://styles/mapbox/dark-v11'
            : 'mapbox://styles/mapbox/outdoors-v12',
        center: [80.7718, 7.8731],
        zoom: 7.1,
      });

      map.on('load', () => {
        if (disposed) return;

        map.addSource('sl-locations', {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] },
          cluster: true,
          clusterMaxZoom: 11,
          clusterRadius: 45,
        });

        map.addLayer({
          id: 'sl-clusters',
          type: 'circle',
          source: 'sl-locations',
          filter: ['has', 'point_count'],
          paint: {
            'circle-color': '#173D2B',
            'circle-radius': ['step', ['get', 'point_count'], 18, 10, 24, 25, 30],
            'circle-stroke-width': 2,
            'circle-stroke-color': '#E9B96E',
          },
        });

        map.addLayer({
          id: 'sl-cluster-count',
          type: 'symbol',
          source: 'sl-locations',
          filter: ['has', 'point_count'],
          layout: {
            'text-field': ['get', 'point_count_abbreviated'],
            'text-size': 12,
          },
          paint: { 'text-color': '#F7F8F3' },
        });

        map.addLayer({
          id: 'sl-unclustered',
          type: 'circle',
          source: 'sl-locations',
          filter: ['!', ['has', 'point_count']],
          paint: {
            'circle-radius': ['case', ['boolean', ['get', 'selected'], false], 10, 7],
            'circle-color': [
              'match',
              ['get', 'markerType'],
              'camping_site',
              '#173D2B',
              'attraction',
              '#B45309',
              '#4D8060',
            ],
            'circle-stroke-width': 2.5,
            'circle-stroke-color': [
              'case',
              ['boolean', ['get', 'selected'], false],
              '#E9B96E',
              '#FFFFFF',
            ],
          },
        });

        map.addSource('sl-nearby', {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] },
        });

        map.addLayer({
          id: 'sl-nearby-points',
          type: 'circle',
          source: 'sl-nearby',
          paint: {
            'circle-radius': ['case', ['boolean', ['get', 'selected'], false], 8, 6],
            'circle-color': [
              'match',
              ['get', 'sourceType'],
              'EXTERNAL_PROVIDER',
              '#0284C7',
              '#059669',
            ],
            'circle-stroke-width': 2,
            'circle-stroke-color': '#FFFFFF',
          },
        });

        map.addSource('sl-route', {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] },
        });

        map.addLayer({
          id: 'sl-route-line',
          type: 'line',
          source: 'sl-route',
          layout: { 'line-join': 'round', 'line-cap': 'round' },
          paint: {
            'line-color': '#E9B96E',
            'line-width': 4,
            'line-opacity': 0.92,
          },
        });

        map.on('click', 'sl-clusters', (e) => {
          const features = map.queryRenderedFeatures(e.point, { layers: ['sl-clusters'] });
          const cluster = features[0] as
            | {
                properties?: { cluster_id?: number };
                geometry?: { type?: string; coordinates?: [number, number] };
              }
            | undefined;
          const clusterId = cluster?.properties?.cluster_id;
          const src = map.getSource('sl-locations') as mapboxgl.GeoJSONSource | undefined;
          if (src && typeof clusterId === 'number') {
            src.getClusterExpansionZoom(clusterId, (err, nextZoom) => {
              if (!err && typeof nextZoom === 'number' && cluster?.geometry?.type === 'Point') {
                map.easeTo({
                  center: cluster.geometry.coordinates as [number, number],
                  zoom: nextZoom,
                });
              }
            });
          }
        });

        map.on('click', 'sl-unclustered', (e) => {
          const first = e.features?.[0] as { properties?: { id?: string } } | undefined;
          const id = first?.properties?.id;
          const match = locationsRef.current.find((l) => l.id === id);
          if (match) onSelectLocationRef.current(match);
        });

        map.on('click', 'sl-nearby-points', (e) => {
          const first = e.features?.[0] as { properties?: { id?: string } } | undefined;
          const id = first?.properties?.id;
          const match = servicesRef.current.find((s) => s.id === id);
          if (match) onSelectServiceRef.current(match);
        });

        mapInstanceRef.current = map;
        setMapboxReady(true);
      });

      map.on('error', () => {
        if (!disposed) {
          setMapboxFailed(true);
        }
      });

      return () => {
        disposed = true;
        mapInstanceRef.current = null;
        setMapboxReady(false);
        map.remove();
      };
    } catch {
      queueMicrotask(() => setMapboxFailed(true));
      return undefined;
    }
  }, [resolvedTheme, useLiveMapbox]);

  // Sync GeoJSON sources in Mapbox GL JS
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !mapboxReady) return;

    const locSource = map.getSource('sl-locations') as mapboxgl.GeoJSONSource | undefined;
    locSource?.setData({
      type: 'FeatureCollection',
      features: locations.map((loc) => ({
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [loc.longitude, loc.latitude] },
        properties: {
          id: loc.id,
          markerType: loc.type,
          selected: loc.id === selectedLocationId,
        },
      })),
    });

    const nearbySource = map.getSource('sl-nearby') as mapboxgl.GeoJSONSource | undefined;
    nearbySource?.setData({
      type: 'FeatureCollection',
      features: nearbyServices.map((s) => ({
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [s.longitude, s.latitude] },
        properties: {
          id: s.id,
          sourceType: s.sourceType,
          selected: s.id === selectedServiceId,
        },
      })),
    });

    const routeSource = map.getSource('sl-route') as mapboxgl.GeoJSONSource | undefined;
    routeSource?.setData(
      routeData
        ? {
            type: 'FeatureCollection',
            features: [
              {
                type: 'Feature',
                geometry: routeData.geometry,
                properties: {},
              },
            ],
          }
        : { type: 'FeatureCollection', features: [] },
    );
  }, [locations, mapboxReady, nearbyServices, routeData, selectedLocationId, selectedServiceId]);

  const clusteredNodes = useMemo(() => clusterLocations(locations, zoom), [locations, zoom]);

  const handleZoomIn = () => {
    if (useLiveMapbox && mapInstanceRef.current) {
      mapInstanceRef.current.zoomIn();
      return;
    }
    setZoom((z) => Math.min(2.6, Number((z + 0.35).toFixed(2))));
  };

  const handleZoomOut = () => {
    if (useLiveMapbox && mapInstanceRef.current) {
      mapInstanceRef.current.zoomOut();
      return;
    }
    setZoom((z) => Math.max(0.85, Number((z - 0.35).toFixed(2))));
  };

  const handleResetView = () => {
    if (useLiveMapbox && mapInstanceRef.current) {
      mapInstanceRef.current.flyTo({ center: [80.7718, 7.8731], zoom: 7.1 });
      return;
    }
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleFitResults = () => {
    if (locations.length === 0) {
      handleResetView();
      return;
    }
    if (useLiveMapbox && mapInstanceRef.current) {
      const bounds = new mapboxgl.LngLatBounds();
      for (const loc of locations) {
        bounds.extend([loc.longitude, loc.latitude]);
      }
      mapInstanceRef.current.fitBounds(bounds, { padding: 56, maxZoom: 12 });
      return;
    }
    setZoom(1.15);
    setPan({ x: 0, y: 0 });
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (useLiveMapbox || (e.target as HTMLElement).closest('button, a')) return;
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setPan({
      x: Math.max(-180, Math.min(180, dragStartRef.current.panX + dx)),
      y: Math.max(-180, Math.min(180, dragStartRef.current.panY + dy)),
    });
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const routeSvgPath = useMemo(() => {
    if (!routeData || routeData.geometry.coordinates.length < 2) return null;
    return routeData.geometry.coordinates
      .map(([lng, lat], idx) => {
        const pt = projectToSvg(lat, lng);
        const xPct = (pt.x / SRI_LANKA_BOUNDS.width) * 100;
        const yPct = (pt.y / SRI_LANKA_BOUNDS.height) * 100;
        return `${idx === 0 ? 'M' : 'L'} ${xPct.toFixed(2)} ${yPct.toFixed(2)}`;
      })
      .join(' ');
  }, [routeData]);

  const userSvgPoint = useMemo(() => {
    if (!userCoords) return null;
    return projectToSvg(userCoords.latitude, userCoords.longitude);
  }, [userCoords]);

  return (
    <div
      className="relative h-full min-h-[460px] w-full overflow-hidden bg-gradient-to-br from-[#e7f1ec] via-[#ddebe2] to-[#d0e2d8] select-none dark:from-[#0a1c14] dark:via-[#10291e] dark:to-[#08150f]"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      {/* Live Mapbox Vector Canvas */}
      {useLiveMapbox ? <div ref={mapContainerRef} className="h-full w-full" /> : null}

      {/* Graceful Topographic Interactive Fallback Canvas */}
      {!useLiveMapbox ? (
        <div
          data-testid="map-fallback-canvas"
          className="relative flex h-full w-full items-center justify-center p-4"
        >
          <div
            className="relative aspect-[400/560] h-[min(86%,660px)] max-w-full transition-transform duration-200 ease-out"
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            }}
          >
            <svg
              viewBox="0 0 400 560"
              aria-hidden="true"
              className="h-full w-full drop-shadow-[0_18px_36px_rgba(23,61,43,0.18)]"
            >
              <defs>
                <linearGradient id="screen04IslandGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#669A79" stopOpacity="0.34" />
                  <stop offset="55%" stopColor="#4D8060" stopOpacity="0.44" />
                  <stop offset="100%" stopColor="#173D2B" stopOpacity="0.56" />
                </linearGradient>
              </defs>
              <path
                d={SRI_LANKA_ISLAND_PATH}
                fill="url(#screen04IslandGrad)"
                stroke="#173D2B"
                strokeOpacity="0.55"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <path
                d={HIGHLAND_CONTOUR_PATH}
                fill="#4D8060"
                fillOpacity="0.16"
                stroke="#4D8060"
                strokeOpacity="0.3"
                strokeDasharray="4 4"
                strokeWidth="1.2"
              />
            </svg>

            {/* Route Line Overlay in Fallback SVG coordinates */}
            {routeSvgPath ? (
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                <path
                  d={routeSvgPath}
                  fill="none"
                  stroke="#E9B96E"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                />
              </svg>
            ) : null}

            {/* User Location Dot */}
            {userSvgPoint ? (
              <div
                aria-label="Your device location"
                style={{
                  left: `${(userSvgPoint.x / SRI_LANKA_BOUNDS.width) * 100}%`,
                  top: `${(userSvgPoint.y / SRI_LANKA_BOUNDS.height) * 100}%`,
                }}
                className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
              >
                <span className="block h-3.5 w-3.5 rounded-full bg-sky-500 ring-4 ring-sky-500/30" />
              </div>
            ) : null}

            {/* Nearby Service Markers */}
            {nearbyServices.map((service) => {
              const pt = projectToSvg(service.latitude, service.longitude);
              const leftPct = (pt.x / SRI_LANKA_BOUNDS.width) * 100;
              const topPct = (pt.y / SRI_LANKA_BOUNDS.height) * 100;
              const selected = service.id === selectedServiceId;

              return (
                <button
                  key={service.id}
                  type="button"
                  onClick={() => onSelectService(service)}
                  aria-label={`${service.name} (${service.sourceLabel})`}
                  aria-pressed={selected}
                  style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                  className={cn(
                    'absolute z-10 flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-white shadow-sm transition-transform',
                    service.sourceType === 'EXTERNAL_PROVIDER'
                      ? 'bg-sky-600 ring-1 ring-white/85'
                      : 'bg-emerald-600 ring-1 ring-white/85',
                    selected && 'z-30 scale-125 ring-2 ring-gold',
                  )}
                >
                  <Store className="h-3 w-3" aria-hidden="true" />
                </button>
              );
            })}

            {/* Clustered or Individual Destinations / Camping Sites */}
            {clusteredNodes.map((node) => {
              const pt = projectToSvg(node.latitude, node.longitude);
              const leftPct = (pt.x / SRI_LANKA_BOUNDS.width) * 100;
              const topPct = (pt.y / SRI_LANKA_BOUNDS.height) * 100;

              if (node.isCluster) {
                return (
                  <button
                    key={node.key}
                    type="button"
                    onClick={() => setZoom(1.65)}
                    aria-label={`Cluster of ${node.count} locations — click to zoom`}
                    style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                    className="absolute z-20 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-forest text-xs font-bold text-warm-white ring-2 ring-gold shadow-md transition-transform hover:scale-110"
                  >
                    {node.count}
                  </button>
                );
              }

              const item = node.items[0]!;
              const selected = item.id === selectedLocationId;
              const Icon =
                item.type === 'camping_site'
                  ? Tent
                  : item.type === 'attraction'
                    ? Landmark
                    : MapPin;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectLocation(item)}
                  aria-label={`${item.name} — ${item.district}`}
                  aria-pressed={selected}
                  style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                  className={cn(
                    'absolute z-20 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full shadow-md transition-all',
                    selected
                      ? 'z-30 scale-120 bg-gold text-forest-deep ring-4 ring-gold/40'
                      : item.type === 'camping_site'
                        ? 'bg-forest text-sage ring-2 ring-white/90 hover:scale-110'
                        : item.type === 'attraction'
                          ? 'bg-amber-700 text-white ring-2 ring-white/90 hover:scale-110'
                          : 'bg-nature text-white ring-2 ring-white/90 hover:scale-110',
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Top-left Map Status / Attribution Notice */}
      <div className="pointer-events-none absolute top-3 left-3 z-20 flex max-w-md flex-col gap-1.5">
        {!useLiveMapbox ? (
          <div className="pointer-events-auto inline-flex items-center gap-2 rounded-xl border border-border/80 bg-surface-card/90 px-3 py-1.5 text-[11px] font-medium text-ink shadow-xs backdrop-blur-md">
            <Compass className="h-3.5 w-3.5 shrink-0 text-nature" aria-hidden="true" />
            <span>{copy.controls.fallbackNotice}</span>
          </div>
        ) : null}
        {geoMessage ? (
          <div className="pointer-events-auto rounded-xl border border-border/80 bg-surface-card/95 px-3 py-1.5 text-[11px] font-medium text-ink shadow-xs backdrop-blur-md">
            {geoMessage}
          </div>
        ) : null}
      </div>

      {/* Top-right Map Controls */}
      <div className="absolute top-3 right-3 z-20 flex flex-col gap-1.5">
        <button
          type="button"
          onClick={handleZoomIn}
          aria-label={copy.controls.zoomIn}
          title={copy.controls.zoomIn}
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-border bg-surface-card/95 text-ink shadow-sm backdrop-blur-md hover:border-nature"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          aria-label={copy.controls.zoomOut}
          title={copy.controls.zoomOut}
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-border bg-surface-card/95 text-ink shadow-sm backdrop-blur-md hover:border-nature"
        >
          <Minus className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={handleFitResults}
          aria-label={copy.controls.fitResults}
          title={copy.controls.fitResults}
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-border bg-surface-card/95 text-ink shadow-sm backdrop-blur-md hover:border-nature"
        >
          <Maximize2 className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={handleResetView}
          aria-label={copy.controls.resetView}
          title={copy.controls.resetView}
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-border bg-surface-card/95 text-ink shadow-sm backdrop-blur-md hover:border-nature"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onRequestMyLocation}
          aria-label={copy.controls.myLocation}
          title={copy.controls.myLocation}
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-border bg-surface-card/95 text-nature shadow-sm backdrop-blur-md hover:border-nature"
        >
          <LocateFixed className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Bottom-left Legend */}
      <div className="pointer-events-none absolute right-3 bottom-3 left-3 z-20 flex items-end justify-between gap-3">
        <MapLegend copy={copy} />
      </div>
    </div>
  );
}
