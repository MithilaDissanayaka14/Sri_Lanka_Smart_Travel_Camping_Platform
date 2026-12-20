import { useEffect, useMemo, useState } from 'react';
import { Layers, Map as MapIcon } from 'lucide-react';
import { useSearchParams } from 'react-router';
import type {
  GeoPoint,
  MapLocationItemDto,
  MapMarkerType,
  NearbyServiceCategory,
  NearbyServiceItemDto,
  TravelMode,
  VerificationStatus,
} from '@sl-travel/shared-types';
import { LocationPreviewCard } from '@/features/map/components/LocationPreviewCard';
import { MapCanvas } from '@/features/map/components/MapCanvas';
import { MapResultsList } from '@/features/map/components/MapResultsList';
import { MapSearchPanel } from '@/features/map/components/MapSearchPanel';
import { NearbyServicesPanel } from '@/features/map/components/NearbyServicesPanel';
import { RouteSummaryPanel } from '@/features/map/components/RouteSummaryPanel';
import { SRI_LANKA_HUBS } from '@/features/map/data/map.constants';
import { MAP_SCREEN_COPY } from '@/features/map/data/map.i18n';
import {
  useAlongRouteServicesQuery,
  useMapDirectionsQuery,
  useMapLocationsQuery,
  useNearbyServicesQuery,
} from '@/features/map/hooks/useMapScreenQueries';
import { useLanguage } from '@/hooks/useLanguage';
import { cn } from '@/utils/cn';

export function InteractiveMapPage() {
  const { language } = useLanguage();
  const copy = MAP_SCREEN_COPY[language];
  const [searchParams] = useSearchParams();

  const initialQuery = searchParams.get('q') ?? '';
  const initialPlaceSlug = searchParams.get('place') ?? '';

  const [searchInput, setSearchInput] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [selectedType, setSelectedType] = useState<'all' | MapMarkerType>('all');
  const [district, setDistrict] = useState('');
  const [province, setProvince] = useState('');
  const [categorySlug, setCategorySlug] = useState('');
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus | ''>('');
  const [facility, setFacility] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [selectedLocationId, setSelectedLocationId] = useState<string | null>(null);
  const [selectionDismissed, setSelectionDismissed] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);
  const [mobilePane, setMobilePane] = useState<'map' | 'explore'>('map');

  // Directions state
  const [directionsOpen, setDirectionsOpen] = useState(false);
  const [routeTarget, setRouteTarget] = useState<{ name: string; point: GeoPoint } | null>(null);
  const [selectedOriginId, setSelectedOriginId] = useState<string>('colombo');
  const [travelMode, setTravelMode] = useState<TravelMode>('driving');
  const [routeRequested, setRouteRequested] = useState(false);

  // Nearby services state
  const [nearbyOpen, setNearbyOpen] = useState(false);
  const [nearbyCategories, setNearbyCategories] = useState<NearbyServiceCategory[]>([]);
  const [radiusMeters, setRadiusMeters] = useState<number>(10000);
  const [sourceFilter, setSourceFilter] = useState<'all' | 'curated' | 'external'>('all');
  const [nearbyScope, setNearbyScope] = useState<'near_destination' | 'along_route'>(
    'near_destination',
  );

  // Geolocation (strictly user-initiated)
  const [userCoords, setUserCoords] = useState<GeoPoint | null>(null);
  const [geoMessage, setGeoMessage] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(searchInput.trim());
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const locationsQuery = useMapLocationsQuery({
    lang: language,
    q: debouncedQuery || undefined,
    type: selectedType,
    categorySlug: categorySlug || undefined,
    district: district || undefined,
    province: province || undefined,
    verificationStatus,
    facility: facility || undefined,
    limit: 80,
  });

  const locations = useMemo(() => locationsQuery.data?.items ?? [], [locationsQuery.data?.items]);

  const effectiveSelectedLocationId = useMemo(() => {
    if (selectedLocationId) return selectedLocationId;
    if (!selectionDismissed && initialPlaceSlug) {
      return locations.find((l) => l.slug === initialPlaceSlug)?.id ?? null;
    }
    return null;
  }, [initialPlaceSlug, locations, selectedLocationId, selectionDismissed]);

  const selectedLocation = useMemo(
    () => locations.find((l) => l.id === effectiveSelectedLocationId) ?? null,
    [locations, effectiveSelectedLocationId],
  );

  const originPoint: GeoPoint = useMemo(() => {
    if (selectedOriginId === 'my-location' && userCoords) {
      return userCoords;
    }
    const hub = SRI_LANKA_HUBS.find((h) => h.id === selectedOriginId) ?? SRI_LANKA_HUBS[0]!;
    return hub.coordinates;
  }, [selectedOriginId, userCoords]);

  const activeDestinationTarget = useMemo(() => {
    if (routeTarget) return routeTarget;
    if (selectedLocation) {
      return {
        name: selectedLocation.name,
        point: {
          latitude: selectedLocation.latitude,
          longitude: selectedLocation.longitude,
        },
      };
    }
    return null;
  }, [routeTarget, selectedLocation]);

  const directionsQuery = useMapDirectionsQuery(
    activeDestinationTarget
      ? {
          origin: originPoint,
          destination: activeDestinationTarget.point,
          mode: travelMode,
        }
      : null,
    Boolean(routeRequested && activeDestinationTarget),
  );

  const nearbyNearDestinationQuery = useNearbyServicesQuery(
    selectedLocation
      ? {
          lang: language,
          ...(selectedLocation.type === 'camping_site'
            ? { lat: selectedLocation.latitude, lng: selectedLocation.longitude }
            : { destinationId: selectedLocation.id }),
          radiusMeters,
          categories: nearbyCategories,
          source: sourceFilter,
        }
      : null,
    Boolean(nearbyOpen && selectedLocation && nearbyScope === 'near_destination'),
  );

  const alongRouteQuery = useAlongRouteServicesQuery(
    directionsQuery.data
      ? {
          lang: language,
          coordinates: directionsQuery.data.geometry.coordinates,
          bufferMeters: Math.min(15000, radiusMeters),
          categories: nearbyCategories,
          source: sourceFilter,
        }
      : null,
    Boolean(nearbyOpen && directionsQuery.data && nearbyScope === 'along_route'),
  );

  const activeNearbyData =
    nearbyScope === 'along_route' && directionsQuery.data
      ? alongRouteQuery.data
      : nearbyNearDestinationQuery.data;

  const activeFilterCount = [district, province, categorySlug, verificationStatus, facility].filter(
    Boolean,
  ).length;

  const handleClearFilters = () => {
    setSearchInput('');
    setDebouncedQuery('');
    setSelectedType('all');
    setDistrict('');
    setProvince('');
    setCategorySlug('');
    setVerificationStatus('');
    setFacility('');
  };

  const handleSelectLocation = (item: MapLocationItemDto) => {
    setSelectionDismissed(false);
    setSelectedLocationId(item.id);
    setSelectedServiceId(null);
    setRouteTarget(null);
    setRouteRequested(false);
    setNearbyScope('near_destination');
    setMobilePane('explore');
  };

  const handleRequestMyLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoMessage(copy.controls.locationDenied);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const pt = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
        setUserCoords(pt);
        setSelectedOriginId('my-location');
        setGeoMessage(copy.controls.locationCentered);
      },
      () => {
        setGeoMessage(copy.controls.locationDenied);
      },
      { timeout: 6000 },
    );
  };

  const handleToggleCategory = (cat: NearbyServiceCategory) => {
    setNearbyCategories((prev) =>
      prev.includes(cat) ? prev.filter((item) => item !== cat) : [...prev, cat],
    );
  };

  const handleRouteToService = (service: NearbyServiceItemDto) => {
    setSelectedServiceId(service.id);
    setRouteTarget({
      name: service.name,
      point: { latitude: service.latitude, longitude: service.longitude },
    });
    setDirectionsOpen(true);
    setRouteRequested(true);
  };

  return (
    <div className="flex h-[calc(100dvh-4rem)] flex-col overflow-hidden bg-surface text-ink">
      {/* Compact screen bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-card px-4 py-2.5 sm:px-6">
        <div className="min-w-0">
          <h1 className="truncate font-heading text-base font-bold text-ink sm:text-lg">
            {copy.pageTitle}
          </h1>
          <p className="hidden truncate text-xs text-ink-muted sm:block">{copy.pageSubtitle}</p>
        </div>

        {/* Mobile Map / Explore switcher */}
        <div
          role="tablist"
          aria-label="Mobile map workspace view"
          className="inline-flex rounded-xl border border-border bg-surface p-0.5 lg:hidden"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mobilePane === 'map'}
            onClick={() => setMobilePane('map')}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold',
              mobilePane === 'map' ? 'bg-forest text-warm-white dark:bg-nature' : 'text-ink-muted',
            )}
          >
            <MapIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.mobileMapTab}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobilePane === 'explore'}
            onClick={() => setMobilePane('explore')}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold',
              mobilePane === 'explore'
                ? 'bg-forest text-warm-white dark:bg-nature'
                : 'text-ink-muted',
            )}
          >
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.mobileExploreTab}</span>
          </button>
        </div>
      </div>

      {/* Main Split Workspace (32% Sidebar / 68% Map on Desktop) */}
      <div className="relative flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* Left Sidebar / Mobile Explore Sheet */}
        <aside
          aria-label="Map search, filters, and nearby traveller services"
          className={cn(
            'flex min-h-0 w-full flex-col border-r border-border bg-surface-card lg:flex lg:w-[400px] xl:w-[440px] lg:shrink-0',
            mobilePane === 'explore' ? 'flex flex-1' : 'hidden',
          )}
        >
          <MapSearchPanel
            copy={copy}
            searchText={searchInput}
            onSearchTextChange={setSearchInput}
            selectedType={selectedType}
            onTypeChange={setSelectedType}
            district={district}
            onDistrictChange={setDistrict}
            province={province}
            onProvinceChange={setProvince}
            categorySlug={categorySlug}
            onCategorySlugChange={setCategorySlug}
            verificationStatus={verificationStatus}
            onVerificationChange={setVerificationStatus}
            facility={facility}
            onFacilityChange={setFacility}
            filtersOpen={filtersOpen}
            onToggleFilters={() => setFiltersOpen((prev) => !prev)}
            onClearFilters={handleClearFilters}
            filterOptions={{
              districts: locationsQuery.data?.districts ?? [],
              provinces: locationsQuery.data?.provinces ?? [],
              categories: locationsQuery.data?.categories ?? [],
              facilities: locationsQuery.data?.facilities ?? [],
            }}
            activeFilterCount={activeFilterCount}
          />

          <div className="min-h-0 flex-1 overflow-y-auto pb-[env(safe-area-inset-bottom)]">
            {selectedLocation ? (
              <div className="space-y-3 border-b border-border p-4">
                <LocationPreviewCard
                  copy={copy}
                  item={selectedLocation}
                  onClose={() => {
                    setSelectionDismissed(true);
                    setSelectedLocationId(null);
                    setDirectionsOpen(false);
                    setNearbyOpen(false);
                    setRouteRequested(false);
                  }}
                  onOpenDirections={() => {
                    setRouteTarget(null);
                    setDirectionsOpen(true);
                  }}
                  onOpenNearby={() => {
                    setNearbyOpen(true);
                    setNearbyScope('near_destination');
                  }}
                />

                {directionsOpen && activeDestinationTarget ? (
                  <RouteSummaryPanel
                    copy={copy}
                    destinationName={activeDestinationTarget.name}
                    destinationPoint={activeDestinationTarget.point}
                    selectedOriginId={selectedOriginId}
                    onSelectOriginId={setSelectedOriginId}
                    userCoords={userCoords}
                    onRequestMyLocation={handleRequestMyLocation}
                    travelMode={travelMode}
                    onTravelModeChange={(m) => {
                      setTravelMode(m);
                      if (routeRequested) setRouteRequested(true);
                    }}
                    routeData={directionsQuery.data}
                    isLoading={directionsQuery.isFetching}
                    isError={directionsQuery.isError}
                    errorMessage={(directionsQuery.error as Error | undefined)?.message}
                    onCalculateRoute={() => setRouteRequested(true)}
                    onClearRoute={() => {
                      setRouteRequested(false);
                      setNearbyScope('near_destination');
                    }}
                    onFindServicesAlongRoute={() => {
                      setNearbyOpen(true);
                      setNearbyScope('along_route');
                    }}
                  />
                ) : null}

                {nearbyOpen ? (
                  <NearbyServicesPanel
                    copy={copy}
                    data={activeNearbyData}
                    isLoading={
                      nearbyScope === 'along_route'
                        ? alongRouteQuery.isPending
                        : nearbyNearDestinationQuery.isPending
                    }
                    isError={
                      nearbyScope === 'along_route'
                        ? alongRouteQuery.isError
                        : nearbyNearDestinationQuery.isError
                    }
                    errorMessage={
                      (nearbyScope === 'along_route'
                        ? (alongRouteQuery.error as Error | undefined)
                        : (nearbyNearDestinationQuery.error as Error | undefined)
                      )?.message
                    }
                    selectedCategories={nearbyCategories}
                    onToggleCategory={handleToggleCategory}
                    radiusMeters={radiusMeters}
                    onRadiusChange={setRadiusMeters}
                    sourceFilter={sourceFilter}
                    onSourceFilterChange={setSourceFilter}
                    scope={nearbyScope}
                    onScopeChange={setNearbyScope}
                    hasRoute={Boolean(directionsQuery.data)}
                    selectedServiceId={selectedServiceId}
                    onSelectService={(s) => setSelectedServiceId(s.id)}
                    onRouteToService={handleRouteToService}
                  />
                ) : null}
              </div>
            ) : (
              <div className="border-b border-border bg-surface-elevated/40 px-4 py-3 text-xs text-ink-muted">
                {copy.preview.selectPrompt}
              </div>
            )}

            <MapResultsList
              copy={copy}
              items={locations}
              selectedId={effectiveSelectedLocationId}
              onSelect={handleSelectLocation}
              isLoading={locationsQuery.isPending}
              isError={locationsQuery.isError}
              errorMessage={(locationsQuery.error as Error | undefined)?.message}
              onRetry={() => void locationsQuery.refetch()}
              onClearFilters={handleClearFilters}
            />
          </div>
        </aside>

        {/* Right Interactive Map Canvas */}
        <section
          aria-label="Interactive map canvas"
          className={cn(
            'relative min-h-0 flex-1',
            mobilePane === 'map' ? 'flex flex-1' : 'hidden lg:flex',
          )}
        >
          <MapCanvas
            copy={copy}
            locations={locations}
            nearbyServices={nearbyOpen ? (activeNearbyData?.items ?? []) : []}
            selectedLocationId={effectiveSelectedLocationId}
            selectedServiceId={selectedServiceId}
            onSelectLocation={handleSelectLocation}
            onSelectService={(s) => {
              setSelectedServiceId(s.id);
              setMobilePane('explore');
            }}
            routeData={routeRequested ? directionsQuery.data : undefined}
            userCoords={userCoords}
            geoMessage={geoMessage}
            onRequestMyLocation={handleRequestMyLocation}
          />
        </section>
      </div>
    </div>
  );
}
