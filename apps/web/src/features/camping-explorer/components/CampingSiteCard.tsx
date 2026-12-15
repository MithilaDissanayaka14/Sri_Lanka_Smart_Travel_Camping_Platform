import { useState } from 'react';
import { ArrowRight, Camera, MapPin } from 'lucide-react';
import { Link } from 'react-router';
import type { CampingListingItem } from '@sl-travel/shared-types';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { VerificationBadge } from '@/features/home/components/VerificationBadge';
import { useLanguage } from '@/hooks/useLanguage';
import { cn } from '@/utils/cn';
import { CAMPING_COPY } from '../camping.i18n';
type DestinationView = 'grid' | 'list';

function DestinationImage({ destination }: { destination: CampingListingItem }) {
  const { language } = useLanguage();
  const [broken, setBroken] = useState(false);
  const image = destination.primaryImage;
  if (!image || broken)
    return (
      <div
        role="img"
        aria-label={`${destination.name}: ${CAMPING_COPY[language].photoMissing}`}
        className="flex h-full w-full flex-col items-center justify-center gap-2 bg-surface-muted p-4 text-center text-ink-muted"
      >
        <Camera className="h-7 w-7 text-nature dark:text-sage" aria-hidden="true" />
        <span className="text-xs">{CAMPING_COPY[language].photoMissing}</span>
      </div>
    );
  return (
    <img
      src={image.url}
      alt={image.altText || destination.name}
      loading="lazy"
      decoding="async"
      onError={() => setBroken(true)}
      className="h-full w-full object-cover transition-transform duration-300 motion-reduce:transition-none [@media(hover:hover)]:group-hover:scale-105 motion-reduce:group-hover:scale-100"
    />
  );
}

export function CampingSiteCard({
  destination,
  view,
  returnTo,
}: {
  destination: CampingListingItem;
  view: DestinationView;
  returnTo: string;
}) {
  const { language } = useLanguage();
  const copy = CAMPING_COPY[language];
  const timestamp = destination.lastVerifiedAt || destination.updatedAt;
  const date = timestamp ? new Date(timestamp) : null;
  return (
    <article className="min-w-0">
      <Card
        className={cn(
          'group flex h-full min-w-0 overflow-hidden p-0!',
          view === 'list' ? 'flex-col sm:flex-row' : 'flex-col',
        )}
      >
        <div
          className={cn(
            'aspect-[16/10] shrink-0 overflow-hidden',
            view === 'list' && 'sm:w-56 sm:self-start',
          )}
        >
          <DestinationImage
            key={destination.primaryImage?.url ?? 'no-image'}
            destination={destination}
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-col p-4">
          <div className="mb-3">
            <VerificationBadge status={destination.verificationStatus} />
          </div>
          <h2 className="text-lg leading-snug font-bold break-words text-ink">
            {destination.name}
          </h2>
          <p className="mt-1.5 flex items-start gap-1.5 text-xs leading-relaxed text-ink-muted">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{[destination.district, destination.area].filter(Boolean).join(', ')}</span>
          </p>
          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ink-muted">
            {destination.shortDescription}
          </p>
          {copy.types[destination.campingCategory] ? (
            <div className="mt-3">
              <Badge>{copy.types[destination.campingCategory]}</Badge>
            </div>
          ) : null}
          <div className="mt-2 flex flex-wrap gap-1">
            {destination.facilities.slice(0, 3).map((f) => (
              <Badge key={f}>{f}</Badge>
            ))}
          </div>
          {destination.sourceName ? (
            <p className="mt-3 text-xs leading-relaxed break-words text-ink-muted">
              {copy.source}: {destination.sourceName}
            </p>
          ) : null}
          {date && !Number.isNaN(date.getTime()) ? (
            <p className="mt-1 text-xs text-ink-muted">
              {destination.lastVerifiedAt ? copy.verified : copy.updated}:{' '}
              <time dateTime={timestamp}>
                {date.toLocaleDateString(language === 'si' ? 'si-LK' : 'en-GB', {
                  timeZone: 'Asia/Colombo',
                })}
              </time>
            </p>
          ) : null}
          <div className="mt-auto pt-3">
            <Link
              to={destination.detailRoute}
              state={{ returnTo }}
              aria-label={`${copy.details}: ${destination.name}`}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-semibold text-forest underline-offset-4 hover:underline dark:text-sage"
            >
              {copy.details}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </Card>
    </article>
  );
}
