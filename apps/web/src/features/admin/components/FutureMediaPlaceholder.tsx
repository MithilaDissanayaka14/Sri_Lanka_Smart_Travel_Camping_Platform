import { Camera, Lock } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';

interface FutureMediaPlaceholderProps {
  entitySlug?: string;
  mediaCount?: number;
  hasPrimaryMedia?: boolean;
}

/**
 * Intentionally non-interactive placeholder preserving the Photos section for
 * the dedicated future Cloudinary browser uploader phase. Never fabricates URLs.
 */
export function FutureMediaPlaceholder({
  entitySlug,
  mediaCount = 0,
  hasPrimaryMedia = false,
}: FutureMediaPlaceholderProps) {
  return (
    <section
      aria-labelledby="future-media-heading"
      className="rounded-2xl border border-dashed border-border bg-surface-elevated/60 p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest/10 text-forest dark:bg-sage/15 dark:text-sage">
            <Camera className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h3 id="future-media-heading" className="font-heading text-sm font-bold text-ink">
              Photos &amp; Media Gallery (Future Cloudinary Phase)
            </h3>
            <p className="text-xs text-ink-muted">
              Browser upload UI is scheduled for the dedicated Cloudinary integration phase.
            </p>
          </div>
        </div>

        <Badge tone={hasPrimaryMedia ? 'forest' : 'neutral'}>
          {mediaCount === 0
            ? 'No associated photos yet'
            : `${mediaCount} asset(s) linked${hasPrimaryMedia ? ' (Primary set)' : ''}`}
        </Badge>
      </div>

      <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-border/80 bg-surface px-4 py-6 text-center">
        <Lock className="h-5 w-5 text-ink-muted" aria-hidden="true" />
        <p className="mt-2 text-xs font-medium text-ink">
          Upload dropzone disabled in Admin Governance Phase
        </p>
        <p className="mt-1 max-w-lg text-xs text-ink-muted">
          No simulated uploads or placeholder Cloudinary URLs are generated here. Existing
          `MediaAsset` associations remain intact
          {entitySlug ? ` for record "${entitySlug}"` : ''}.
        </p>
      </div>
    </section>
  );
}
