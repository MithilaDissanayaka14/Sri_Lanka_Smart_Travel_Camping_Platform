import type { MapScreenCopy } from '@/features/map/data/map.i18n';

interface MapLegendProps {
  copy: MapScreenCopy;
}

export function MapLegend({ copy }: MapLegendProps) {
  return (
    <div
      aria-label={copy.legendTitle}
      className="pointer-events-auto rounded-2xl border border-border/80 bg-surface-card/92 px-3.5 py-2.5 text-xs shadow-md backdrop-blur-md"
    >
      <p className="mb-1.5 text-[11px] font-bold tracking-wide text-ink-muted uppercase">
        {copy.legendTitle}
      </p>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] font-medium text-ink">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-nature ring-2 ring-white/70" />
          {copy.legend.destination}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-600 ring-2 ring-white/70" />
          {copy.legend.attraction}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-forest ring-2 ring-white/70" />
          {copy.legend.camping_site}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-emerald-600 ring-1 ring-white/70" />
          {copy.legend.curatedService}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-sky-600 ring-1 ring-white/70" />
          {copy.legend.externalService}
        </span>
      </div>
    </div>
  );
}
