import { useMemo, useRef, useState, type PointerEvent } from 'react';
import {
  ArrowRight,
  Compass,
  Landmark,
  List,
  LocateFixed,
  Map as MapIcon,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  Tent,
  X,
} from 'lucide-react';
import { Link } from 'react-router';
import { env } from '@/config/env';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { FEATURED_MAP_MARKERS } from '@/features/home/data/home.data';
import { HOME_COPY } from '@/features/home/data/home.i18n';
import type { MapLocationMarker, MapMarkerCategory } from '@/features/home/types/home.types';
import { useLanguage } from '@/hooks/useLanguage';
import { cn } from '@/utils/cn';

// Sri Lanka bounding box for equirectangular SVG projection (400 x 560 viewport)
const MAP_BOUNDS = {
  minLat: 5.82,
  maxLat: 9.92,
  minLng: 79.52,
  maxLng: 81.98,
  width: 400,
  height: 560,
};

function projectToSvg(lat: number, lng: number): { x: number; y: number } {
  const x =
    ((lng - MAP_BOUNDS.minLng) / (MAP_BOUNDS.maxLng - MAP_BOUNDS.minLng)) * MAP_BOUNDS.width;
  const y =
    ((MAP_BOUNDS.maxLat - lat) / (MAP_BOUNDS.maxLat - MAP_BOUNDS.minLat)) * MAP_BOUNDS.height;
  return { x, y };
}

// Accurate simplified Sri Lanka island coastline path in projected SVG coordinates
const SRI_LANKA_ISLAND_PATH =
  'M 103 20 L 122 14 L 148 28 L 178 65 L 228 118 L 270 165 L 302 218 L 325 272 L 368 335 L 385 385 L 372 428 L 334 468 L 285 498 L 234 522 L 185 544 L 136 538 L 95 512 L 66 470 L 58 415 L 48 358 L 46 298 L 52 242 L 65 186 L 78 135 L 92 78 L 86 42 Z';

const HIGHLAND_CONTOUR_PATH =
  'M 148 258 C 175 236, 225 244, 245 282 C 266 324, 256 382, 218 408 C 180 434, 134 405, 128 355 C 122 308, 126 276, 148 258 Z';

const CENTRAL_PEAK_CONTOUR_PATH =
  'M 176 312 C 195 298, 222 312, 224 342 C 226 372, 195 388, 174 374 C 156 362, 158 326, 176 312 Z';

export function InteractiveSriLankaMapSection() {
  const { language } = useLanguage();
  const copy = HOME_COPY[language];

  const [categoryFilter, setCategoryFilter] = useState<MapMarkerCategory>('all');
  const [selectedId, setSelectedId] = useState<string>('ella');
  const [mobileView, setMobileView] = useState<'map' | 'list'>('map');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [geoMessage, setGeoMessage] = useState<string | null>(null);

  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const markerButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const hasMapboxToken = Boolean(env.VITE_MAPBOX_PUBLIC_TOKEN);

  const visibleMarkers = useMemo(() => {
    if (categoryFilter === 'all') {
      return FEATURED_MAP_MARKERS;
    }
    return FEATURED_MAP_MARKERS.filter((m) => m.category === categoryFilter);
  }, [categoryFilter]);

  const selectedMarker: MapLocationMarker | null = useMemo(() => {
    if (!selectedId) {
      return null;
    }
    return visibleMarkers.find((m) => m.id === selectedId) ?? visibleMarkers[0] ?? null;
  }, [selectedId, visibleMarkers]);

  const handleClosePreview = () => {
    const idToFocus = selectedMarker?.id;
    setSelectedId('');
    if (idToFocus) {
      window.requestAnimationFrame(() => {
        markerButtonRefs.current[idToFocus]?.focus();
      });
    }
  };

  const handleZoomIn = () => setZoom((z) => Math.min(2.2, Number((z + 0.25).toFixed(2))));
  const handleZoomOut = () => setZoom((z) => Math.max(0.9, Number((z - 0.25).toFixed(2))));
  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleLocateMe = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoMessage(copy.mapPreview.locationDenied);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGeoMessage(copy.mapPreview.locationCentered);
      },
      () => {
        setGeoMessage(copy.mapPreview.locationDenied);
      },
      { timeout: 6000 },
    );
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a')) {
      return;
    }
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) {
      return;
    }
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setPan({
      x: Math.max(-140, Math.min(140, dragStartRef.current.panX + dx)),
      y: Math.max(-140, Math.min(140, dragStartRef.current.panY + dy)),
    });
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const markerStyle = (cat: MapLocationMarker['category'], isSelected: boolean) => {
    if (isSelected) {
      return 'bg-gold text-forest-deep ring-4 ring-gold/35 scale-115 z-20';
    }
    switch (cat) {
      case 'camping':
        return 'bg-forest text-sage ring-2 ring-white/85 hover:scale-110 dark:bg-nature';
      case 'attraction':
        return 'bg-amber-700 text-white ring-2 ring-white/85 hover:scale-110';
      default:
        return 'bg-nature text-white ring-2 ring-white/85 hover:scale-110';
    }
  };

  const markerIcon = (cat: MapLocationMarker['category']) => {
    switch (cat) {
      case 'camping':
        return <Tent className="h-3.5 w-3.5" aria-hidden="true" />;
      case 'attraction':
        return <Landmark className="h-3.5 w-3.5" aria-hidden="true" />;
      default:
        return <MapPin className="h-3.5 w-3.5" aria-hidden="true" />;
    }
  };

  const filterButtons: Array<{ id: MapMarkerCategory; label: string }> = [
    { id: 'all', label: copy.mapPreview.filters.all },
    { id: 'destination', label: copy.mapPreview.filters.destination },
    { id: 'camping', label: copy.mapPreview.filters.camping },
    { id: 'attraction', label: copy.mapPreview.filters.attraction },
  ];

  const userPointInSriLanka =
    userCoords &&
    userCoords.lat >= MAP_BOUNDS.minLat &&
    userCoords.lat <= MAP_BOUNDS.maxLat &&
    userCoords.lng >= MAP_BOUNDS.minLng &&
    userCoords.lng <= MAP_BOUNDS.maxLng
      ? projectToSvg(userCoords.lat, userCoords.lng)
      : null;

  return (
    <section
      aria-labelledby="map-preview-heading"
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
    >
      <Reveal>
        <div id="map-preview-heading">
          <SectionHeader
            eyebrow={copy.mapPreview.eyebrow}
            title={copy.mapPreview.title}
            description={copy.mapPreview.description}
            action={
              <Link
                to="/map"
                className="group inline-flex items-center gap-2 rounded-xl bg-forest px-4 py-2.5 text-sm font-semibold text-warm-white shadow-xs transition-all hover:bg-nature dark:bg-nature dark:hover:bg-nature-dark"
              >
                <MapIcon className="h-4 w-4 text-gold" aria-hidden="true" />
                <span>{copy.mapPreview.openFullMap}</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            }
          />
        </div>

        {/* Filter bar + mobile Map/List toggle */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
          <div role="group" aria-label="Map category filters" className="flex flex-wrap gap-2">
            {filterButtons.map((btn) => {
              const active = categoryFilter === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => {
                    setCategoryFilter(btn.id);
                    const nextVisible =
                      btn.id === 'all'
                        ? FEATURED_MAP_MARKERS
                        : FEATURED_MAP_MARKERS.filter((m) => m.category === btn.id);
                    if (nextVisible.length > 0 && !nextVisible.some((m) => m.id === selectedId)) {
                      setSelectedId(nextVisible[0]!.id);
                    }
                  }}
                  aria-pressed={active}
                  className={cn(
                    'cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors sm:text-sm',
                    active
                      ? 'border-nature bg-nature text-white'
                      : 'border-border bg-surface-card text-ink-muted hover:border-nature/45 hover:text-ink',
                  )}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1 rounded-xl border border-border bg-surface-card p-1 md:hidden">
            <button
              type="button"
              onClick={() => setMobileView('map')}
              className={cn(
                'inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold',
                mobileView === 'map'
                  ? 'bg-forest text-warm-white dark:bg-nature'
                  : 'text-ink-muted',
              )}
            >
              <MapIcon className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.mapPreview.mapMode}
            </button>
            <button
              type="button"
              onClick={() => setMobileView('list')}
              className={cn(
                'inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold',
                mobileView === 'list'
                  ? 'bg-forest text-warm-white dark:bg-nature'
                  : 'text-ink-muted',
              )}
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.mapPreview.listMode}
            </button>
          </div>
        </div>

        {/* Map + Preview Layout */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Interactive Map Canvas */}
          <div
            className={cn(
              'relative overflow-hidden rounded-2xl border border-border bg-[#e1efe6] shadow-sm lg:col-span-7 dark:bg-[#0e2219]',
              mobileView === 'list' ? 'hidden md:block' : 'block',
            )}
          >
            {/* Status pill + graceful fallback notice */}
            <div className="pointer-events-none absolute top-3 left-3 z-20 flex flex-wrap items-center gap-2 pr-14">
              <Badge tone="forest" className="shadow-xs backdrop-blur-md">
                <Compass className="h-3 w-3 text-gold" aria-hidden="true" />
                <span>{hasMapboxToken ? 'Mapbox Configured' : copy.mapPreview.fallbackBadge}</span>
              </Badge>
            </div>

            {/* Zoom, Reset & Geolocation Controls */}
            <div className="absolute top-3 right-3 z-20 flex flex-col gap-1.5">
              <button
                type="button"
                onClick={handleZoomIn}
                aria-label={copy.mapPreview.zoomIn}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-border bg-surface-card/95 text-ink shadow-xs backdrop-blur transition-colors hover:bg-surface-elevated"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleZoomOut}
                aria-label={copy.mapPreview.zoomOut}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-border bg-surface-card/95 text-ink shadow-xs backdrop-blur transition-colors hover:bg-surface-elevated"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleResetView}
                aria-label={copy.mapPreview.resetView}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-border bg-surface-card/95 text-ink shadow-xs backdrop-blur transition-colors hover:bg-surface-elevated"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleLocateMe}
                aria-label={copy.mapPreview.currentLocation}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-border bg-surface-card/95 text-ink shadow-xs backdrop-blur transition-colors hover:bg-surface-elevated"
              >
                <LocateFixed
                  className={cn('h-4 w-4', userCoords && 'text-nature')}
                  aria-hidden="true"
                />
              </button>
            </div>

            {/* Interactive pan & zoom Sri Lanka topographic viewport */}
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              className={cn(
                'relative h-[430px] w-full overflow-hidden select-none sm:h-[490px]',
                isDragging ? 'cursor-grabbing' : 'cursor-grab',
              )}
            >
              <div
                style={{
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                  transformOrigin: 'center center',
                }}
                className="relative mx-auto h-full w-full max-w-[420px] transition-transform duration-150 ease-out"
              >
                <svg
                  viewBox={`0 0 ${MAP_BOUNDS.width} ${MAP_BOUNDS.height}`}
                  className="h-full w-full"
                  role="img"
                  aria-label="Topographic map of Sri Lanka with featured location markers"
                >
                  <defs>
                    <linearGradient id="slLandGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#cce2cf" />
                      <stop offset="55%" stopColor="#a7cbb1" />
                      <stop offset="100%" stopColor="#88b698" />
                    </linearGradient>
                    <linearGradient id="slLandDarkGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#1c3f2e" />
                      <stop offset="60%" stopColor="#26503b" />
                      <stop offset="100%" stopColor="#193829" />
                    </linearGradient>
                  </defs>

                  {/* Subtle coordinate grid */}
                  <g
                    stroke="currentColor"
                    className="text-nature/15 dark:text-sage/10"
                    strokeWidth="1"
                  >
                    <line x1="0" y1="140" x2="400" y2="140" />
                    <line x1="0" y1="280" x2="400" y2="280" />
                    <line x1="0" y1="420" x2="400" y2="420" />
                    <line x1="133" y1="0" x2="133" y2="560" />
                    <line x1="266" y1="0" x2="266" y2="560" />
                  </g>

                  {/* Island landmass */}
                  <path
                    d={SRI_LANKA_ISLAND_PATH}
                    className="fill-[url(#slLandGrad)] stroke-nature/55 dark:fill-[url(#slLandDarkGrad)] dark:stroke-sage/35"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />

                  {/* Central Highlands topographic contour */}
                  <path
                    d={HIGHLAND_CONTOUR_PATH}
                    className="fill-nature/20 stroke-nature/35 dark:fill-nature/25 dark:stroke-sage/25"
                    strokeWidth="1.2"
                  />
                  <path
                    d={CENTRAL_PEAK_CONTOUR_PATH}
                    className="fill-forest/15 stroke-forest/30 dark:fill-gold/15 dark:stroke-gold/30"
                    strokeWidth="1"
                  />

                  {/* Mahaweli & Kelani inspired river lines */}
                  <path
                    d="M 192 330 Q 215 265 258 175"
                    fill="none"
                    className="stroke-sky-600/35 dark:stroke-sky-300/30"
                    strokeWidth="1.5"
                    strokeDasharray="3 2"
                  />
                </svg>

                {/* Positioned interactive markers */}
                <div className="pointer-events-none absolute inset-0">
                  {visibleMarkers.map((marker) => {
                    const pos = projectToSvg(marker.latitude, marker.longitude);
                    const leftPct = (pos.x / MAP_BOUNDS.width) * 100;
                    const topPct = (pos.y / MAP_BOUNDS.height) * 100;
                    const isSelected = selectedMarker?.id === marker.id;

                    return (
                      <button
                        key={marker.id}
                        ref={(el) => {
                          markerButtonRefs.current[marker.id] = el;
                        }}
                        type="button"
                        onClick={() => setSelectedId(marker.id)}
                        style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                        aria-label={`${marker.name[language]} (${marker.district[language]})`}
                        aria-pressed={isSelected}
                        className={cn(
                          'pointer-events-auto absolute flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full shadow-md transition-all duration-200',
                          markerStyle(marker.category, isSelected),
                        )}
                      >
                        {markerIcon(marker.category)}
                        {isSelected ? (
                          <span className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 rounded-md bg-forest-deep px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap text-warm-white shadow-sm">
                            {marker.name[language]}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}

                  {userPointInSriLanka ? (
                    <span
                      style={{
                        left: `${(userPointInSriLanka.x / MAP_BOUNDS.width) * 100}%`,
                        top: `${(userPointInSriLanka.y / MAP_BOUNDS.height) * 100}%`,
                      }}
                      title="Your location"
                      className="absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky-500 ring-4 ring-sky-400/35"
                    />
                  ) : null}
                </div>
              </div>

              {/* Legend + honest Mapbox fallback status bar */}
              <div className="pointer-events-none absolute inset-x-3 bottom-3 z-20 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/80 bg-surface-card/90 px-3 py-2 text-[11px] text-ink-muted backdrop-blur-md">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-nature" />
                    {copy.mapPreview.filters.destination}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-forest dark:bg-nature" />
                    {copy.mapPreview.filters.camping}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-700" />
                    {copy.mapPreview.filters.attraction}
                  </span>
                </div>
                {geoMessage ? (
                  <span className="font-medium text-ink">{geoMessage}</span>
                ) : (
                  <span>{visibleMarkers.length} featured locations</span>
                )}
              </div>
            </div>
          </div>

          {/* Mobile List View */}
          {mobileView === 'list' ? (
            <div className="grid gap-2.5 md:hidden">
              {visibleMarkers.map((marker) => {
                const isSelected = selectedMarker?.id === marker.id;
                return (
                  <button
                    key={marker.id}
                    type="button"
                    onClick={() => setSelectedId(marker.id)}
                    className={cn(
                      'flex cursor-pointer items-center justify-between rounded-xl border p-3.5 text-left transition-colors',
                      isSelected
                        ? 'border-nature bg-sage/35 dark:bg-nature/20'
                        : 'border-border bg-surface-card',
                    )}
                  >
                    <div>
                      <p className="font-heading text-sm font-bold text-ink">
                        {marker.name[language]}
                      </p>
                      <p className="text-xs text-ink-muted">{marker.district[language]}</p>
                    </div>
                    <Badge tone="sage">{marker.category}</Badge>
                  </button>
                );
              })}
            </div>
          ) : null}

          {/* Location Preview Card + Marker Quick Selector */}
          <div className="flex flex-col gap-4 lg:col-span-5">
            {selectedMarker ? (
              <article
                aria-label={selectedMarker.name[language]}
                className="overflow-hidden rounded-2xl border border-border bg-surface-card shadow-md"
              >
                <div className="relative h-52 overflow-hidden bg-surface-muted">
                  <img
                    src={selectedMarker.image}
                    alt={selectedMarker.imageAlt[language]}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-forest-deep/80 via-transparent to-transparent"
                  />
                  <button
                    type="button"
                    onClick={handleClosePreview}
                    aria-label={copy.mapPreview.closePreview}
                    className="absolute top-3 right-3 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-forest-deep/75 text-white backdrop-blur transition-colors hover:bg-forest-deep"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <div className="absolute right-4 bottom-3 left-4 flex items-end justify-between gap-2">
                    <div>
                      <h3 className="font-heading text-xl font-bold text-white">
                        {selectedMarker.name[language]}
                      </h3>
                      <p className="flex items-center gap-1 text-xs text-sage">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        {selectedMarker.district[language]}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      tone={
                        selectedMarker.verification === 'permission_required'
                          ? 'warning'
                          : selectedMarker.verification === 'community_reported'
                            ? 'info'
                            : 'sage'
                      }
                    >
                      {copy.verificationLabels[selectedMarker.verification]}
                    </Badge>
                    <Badge tone="neutral" className="capitalize">
                      {selectedMarker.category}
                    </Badge>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                    {selectedMarker.shortDescription[language]}
                  </p>

                  {selectedMarker.visitingGuidance ? (
                    <p className="mt-3 rounded-xl bg-surface-elevated px-3 py-2 text-xs font-medium text-ink">
                      {selectedMarker.visitingGuidance[language]}
                    </p>
                  ) : null}

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                    <Link
                      to={
                        selectedMarker.category === 'camping'
                          ? `/camping?site=${selectedMarker.slug}`
                          : `/explore?place=${selectedMarker.slug}`
                      }
                      className="inline-flex items-center gap-2 rounded-xl bg-nature px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-nature-dark"
                    >
                      <span>{copy.mapPreview.viewFullDetails}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>

                    <Button variant="ghost" size="sm" onClick={handleClosePreview}>
                      {copy.mapPreview.closePreview}
                    </Button>
                  </div>
                </div>
              </article>
            ) : (
              <div className="flex min-h-[240px] flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface-card p-6 text-center">
                <MapPin className="h-8 w-8 text-nature" aria-hidden="true" />
                <p className="mt-3 text-sm font-medium text-ink">
                  {copy.mapPreview.selectMarkerHint}
                </p>
              </div>
            )}

            {/* Quick-jump location chips + honest Mapbox readiness note */}
            <div className="rounded-2xl border border-border bg-surface-card p-4">
              <div className="flex flex-wrap gap-1.5">
                {visibleMarkers.map((marker) => {
                  const active = selectedMarker?.id === marker.id;
                  return (
                    <button
                      key={marker.id}
                      type="button"
                      onClick={() => setSelectedId(marker.id)}
                      className={cn(
                        'cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium transition-colors',
                        active
                          ? 'bg-forest text-warm-white dark:bg-nature dark:text-white'
                          : 'bg-surface-elevated text-ink-muted hover:text-ink',
                      )}
                    >
                      {marker.name[language]}
                    </button>
                  );
                })}
              </div>
              {!hasMapboxToken ? (
                <p className="mt-3 text-[11px] leading-relaxed text-ink-muted">
                  {copy.mapPreview.fallbackNote}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
