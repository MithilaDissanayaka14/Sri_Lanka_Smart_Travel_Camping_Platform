import { cn } from '@/utils/cn';
import type { DestinationView } from '../types/destination.types';

export function DestinationResultsSkeleton({ view }: { view: DestinationView }) {
  return (
    <div
      aria-hidden="true"
      className={cn('grid gap-4', view === 'grid' && 'sm:grid-cols-2 xl:grid-cols-3')}
    >
      {Array.from({ length: 6 }, (_, index) => (
        <div
          key={index}
          className={cn(
            'overflow-hidden rounded-2xl border border-border bg-surface-card motion-safe:animate-pulse',
            view === 'list' && 'sm:flex',
          )}
        >
          <div
            className={cn('aspect-[16/10] bg-surface-muted', view === 'list' && 'shrink-0 sm:w-56')}
          />
          <div className="flex-1 space-y-4 p-4">
            <div className="h-5 w-28 rounded-full bg-surface-muted" />
            <div className="h-6 w-3/4 rounded bg-surface-muted" />
            <div className="h-4 w-1/2 rounded bg-surface-muted" />
            <div className="h-16 rounded bg-surface-muted" />
            <div className="h-5 w-24 rounded bg-surface-muted" />
            <div className="h-11 w-28 rounded bg-surface-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}
