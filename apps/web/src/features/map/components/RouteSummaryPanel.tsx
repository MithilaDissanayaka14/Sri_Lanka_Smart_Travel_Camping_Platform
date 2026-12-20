import { useState } from 'react';
import {
  Bike,
  Car,
  ChevronDown,
  ChevronUp,
  Footprints,
  LocateFixed,
  Navigation,
  Route,
  X,
} from 'lucide-react';
import type { GeoPoint, MapRouteResponseDto, TravelMode } from '@sl-travel/shared-types';
import { LoadingState } from '@/components/common/LoadingState';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import type { MapScreenCopy } from '@/features/map/data/map.i18n';
import { SRI_LANKA_HUBS } from '@/features/map/data/map.constants';
import { cn } from '@/utils/cn';

function formatDistance(meters: number): string {
  if (meters < 1000) return `${meters} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

function formatDuration(seconds: number): string {
  const mins = Math.round(seconds / 60);
  if (mins < 60) return `${mins} min`;
  const hours = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem > 0 ? `${hours} hr ${rem} min` : `${hours} hr`;
}

interface RouteSummaryPanelProps {
  copy: MapScreenCopy;
  destinationName: string;
  destinationPoint: GeoPoint;
  selectedOriginId: string;
  onSelectOriginId: (id: string) => void;
  userCoords: GeoPoint | null;
  onRequestMyLocation: () => void;
  travelMode: TravelMode;
  onTravelModeChange: (mode: TravelMode) => void;
  routeData?: MapRouteResponseDto;
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
  onCalculateRoute: () => void;
  onClearRoute: () => void;
  onFindServicesAlongRoute: () => void;
}

export function RouteSummaryPanel({
  copy,
  destinationName,
  selectedOriginId,
  onSelectOriginId,
  userCoords,
  onRequestMyLocation,
  travelMode,
  onTravelModeChange,
  routeData,
  isLoading,
  isError,
  errorMessage,
  onCalculateRoute,
  onClearRoute,
  onFindServicesAlongRoute,
}: RouteSummaryPanelProps) {
  const [stepsExpanded, setStepsExpanded] = useState(false);

  const modes: Array<{ id: TravelMode; icon: typeof Car; label: string }> = [
    { id: 'driving', icon: Car, label: copy.directions.modes.driving },
    { id: 'walking', icon: Footprints, label: copy.directions.modes.walking },
    { id: 'cycling', icon: Bike, label: copy.directions.modes.cycling },
  ];

  return (
    <div className="space-y-3 rounded-2xl border border-border bg-surface p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Navigation className="h-4 w-4 text-nature" aria-hidden="true" />
          <h3 className="font-heading text-sm font-bold text-ink">{copy.directions.title}</h3>
        </div>
        {routeData ? (
          <button
            type="button"
            onClick={onClearRoute}
            className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-ink-muted hover:text-ink"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            {copy.directions.clearRoute}
          </button>
        ) : null}
      </div>

      <div className="space-y-2.5 text-xs">
        <div>
          <label htmlFor="route-origin-select" className="block font-semibold text-ink-muted">
            {copy.directions.originLabel}
          </label>
          <div className="mt-1 flex gap-2">
            <select
              id="route-origin-select"
              value={selectedOriginId}
              onChange={(e) => onSelectOriginId(e.target.value)}
              className="h-9 flex-1 rounded-xl border border-border bg-surface-card px-2.5 text-xs text-ink"
            >
              {userCoords ? (
                <option value="my-location">{copy.directions.useMyLocation}</option>
              ) : null}
              {SRI_LANKA_HUBS.map((hub) => (
                <option key={hub.id} value={hub.id}>
                  {hub.label}
                </option>
              ))}
            </select>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={onRequestMyLocation}
              className="h-9 shrink-0"
              title={copy.controls.myLocation}
            >
              <LocateFixed className="mr-1 h-3.5 w-3.5 text-nature" aria-hidden="true" />
              {copy.directions.useMyLocation}
            </Button>
          </div>
        </div>

        <div className="rounded-xl border border-border/70 bg-surface-elevated/40 px-3 py-2">
          <span className="text-[11px] font-semibold text-ink-muted">
            {copy.directions.destinationLabel}:{' '}
          </span>
          <span className="font-semibold text-ink">{destinationName}</span>
        </div>

        <div role="group" aria-label="Travel mode" className="grid grid-cols-3 gap-1.5">
          {modes.map((m) => {
            const Icon = m.icon;
            const active = travelMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                aria-pressed={active}
                onClick={() => onTravelModeChange(m.id)}
                className={cn(
                  'inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-xs font-semibold transition-colors',
                  active
                    ? 'border-forest bg-forest text-warm-white dark:border-nature dark:bg-nature'
                    : 'border-border bg-surface-card text-ink-muted hover:text-ink',
                )}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>

        <Button
          type="button"
          size="sm"
          onClick={onCalculateRoute}
          disabled={isLoading}
          className="w-full"
        >
          <Route className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
          {copy.directions.calculate}
        </Button>
      </div>

      {isLoading ? <LoadingState label="Calculating route..." /> : null}

      {isError ? (
        <Alert tone="info" title={copy.directions.unavailableTitle}>
          <p className="text-xs">
            {errorMessage ||
              'Routing provider could not calculate a route right now. Try selecting a closer hub or try again later.'}
          </p>
        </Alert>
      ) : null}

      {routeData ? (
        <div className="space-y-3 rounded-xl border border-nature/35 bg-sage/15 p-3 dark:bg-forest/30">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <p className="text-[11px] font-medium text-ink-muted">
                {copy.directions.distanceLabel}
              </p>
              <p className="font-heading text-base font-bold text-ink">
                {formatDistance(routeData.distanceMeters)}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-ink-muted">
                {copy.directions.durationLabel}
              </p>
              <p className="font-heading text-base font-bold text-ink">
                {formatDuration(routeData.durationSeconds)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge tone="neutral" className="text-[10px]">
              {routeData.providerName} · {copy.directions.routeDistanceTag}
            </Badge>
            <span className="text-[10px] text-ink-muted">{routeData.attribution}</span>
          </div>

          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={onFindServicesAlongRoute}
            className="w-full"
          >
            {copy.directions.findAlongRoute}
          </Button>

          {routeData.steps.length > 0 ? (
            <div>
              <button
                type="button"
                onClick={() => setStepsExpanded((prev) => !prev)}
                className="flex w-full cursor-pointer items-center justify-between text-xs font-semibold text-nature"
              >
                <span>
                  {stepsExpanded ? copy.directions.hideSteps : copy.directions.showSteps} (
                  {routeData.steps.length})
                </span>
                {stepsExpanded ? (
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                )}
              </button>

              {stepsExpanded ? (
                <ol className="mt-2 max-h-44 space-y-1.5 overflow-y-auto pr-1 text-[11px] text-ink-muted">
                  {routeData.steps.map((step, idx) => (
                    <li key={idx} className="rounded-lg bg-surface px-2.5 py-1.5 text-ink">
                      <span className="font-semibold">{idx + 1}.</span> {step.instruction}{' '}
                      <span className="text-ink-muted">
                        ({formatDistance(step.distanceMeters)})
                      </span>
                    </li>
                  ))}
                </ol>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
