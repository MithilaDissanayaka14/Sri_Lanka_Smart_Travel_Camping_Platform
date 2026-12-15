import { Link, useLocation, useParams } from 'react-router';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useLanguage } from '@/hooks/useLanguage';
import { ApiClientError } from '@/lib/api-client';
import { VerificationBadge } from '@/features/home/components/VerificationBadge';
import { DestinationGallery } from './components/DestinationGallery';
import { DestinationQuickActions } from './components/DestinationQuickActions';
import { InformationTrustPanel } from './components/InformationTrustPanel';
import { DETAILS_COPY } from './details.i18n';
import { useDestination } from './hooks/useDestination';

export function DestinationDetailsPage() {
  const { slug = '' } = useParams();
  const { language } = useLanguage(),
    copy = DETAILS_COPY[language];
  const query = useDestination(slug);
  const location = useLocation();
  const rawReturn = (location.state as { returnTo?: unknown } | null)?.returnTo;
  const returnTo =
    typeof rawReturn === 'string' && /^\/destinations(?:\?|$)/.test(rawReturn)
      ? rawReturn
      : '/destinations';
  const destination = query.data;
  const unavailable =
    !slug ||
    (query.error instanceof ApiClientError && [400, 403, 404].includes(query.error.statusCode));
  return (
    <div className="min-w-0 space-y-6 motion-reduce:[&_*]:transition-none motion-reduce:[&_*]:transform-none">
      <nav aria-label={copy.breadcrumb}>
        <ol className="flex flex-wrap gap-2 text-sm text-ink-muted">
          <li>
            <Link to="/" className="rounded underline-offset-4 hover:underline">
              {copy.home}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link to={returnTo} className="rounded underline-offset-4 hover:underline">
              {copy.destinations}
            </Link>
          </li>
          {destination ? (
            <>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="break-words">
                {destination.name}
              </li>
            </>
          ) : null}
        </ol>
      </nav>
      {unavailable || query.isError ? (
        <Card className="py-12 text-center">
          <h1 className="text-2xl font-bold">{unavailable ? copy.unavailable : copy.error}</h1>
          <p className="mt-2 text-ink-muted">
            {unavailable ? copy.unavailableDescription : copy.errorDescription}
          </p>
          {!unavailable ? (
            <Button className="mt-4 min-h-11" onClick={() => void query.refetch()}>
              {copy.retry}
            </Button>
          ) : null}
          <Link
            to={returnTo}
            className="mx-3 mt-4 inline-flex min-h-11 items-center rounded-xl px-3 font-semibold underline"
          >
            {copy.back}
          </Link>
        </Card>
      ) : query.isPending ? (
        <div role="status" aria-label={copy.loading} className="space-y-6">
          <div
            aria-hidden="true"
            className="aspect-[16/9] max-h-[420px] rounded-2xl bg-surface-muted motion-safe:animate-pulse"
          />
          <div
            aria-hidden="true"
            className="h-12 max-w-lg rounded-xl bg-surface-muted motion-safe:animate-pulse"
          />
          <div aria-hidden="true" className="grid gap-6 md:grid-cols-2">
            <div className="h-48 rounded-2xl bg-surface-muted motion-safe:animate-pulse" />
            <div className="h-48 rounded-2xl bg-surface-muted motion-safe:animate-pulse" />
          </div>
        </div>
      ) : destination ? (
        <>
          <DestinationGallery
            key={`${slug}-${language}`}
            name={destination.name}
            images={
              destination.gallery.length
                ? destination.gallery
                : destination.primaryImage
                  ? [destination.primaryImage]
                  : []
            }
          />
          <header>
            <div className="mb-3 flex flex-wrap gap-2">
              <VerificationBadge status={destination.verificationStatus} />
              {destination.categoryName ? <Badge>{destination.categoryName}</Badge> : null}
            </div>
            <h1 className="text-3xl leading-snug font-bold break-words sm:text-4xl">
              {destination.name}
            </h1>
            <p className="mt-2 text-ink-muted">
              {[destination.district, destination.province].filter(Boolean).join(', ')}
            </p>
          </header>
          <DestinationQuickActions key={slug} slug={destination.slug} name={destination.name} />
          <div className="grid items-start gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            {destination.shortDescription ? (
              <section aria-labelledby="detail-overview">
                <h2 id="detail-overview" className="mb-3 text-xl font-bold">
                  {copy.overview}
                </h2>
                <p className="max-w-prose text-base leading-relaxed whitespace-pre-line text-ink-muted">
                  {destination.shortDescription}
                </p>
              </section>
            ) : null}
            {destination.district || destination.province ? (
              <section aria-labelledby="detail-facts">
                <Card>
                  <h2 id="detail-facts" className="mb-3 text-xl font-bold">
                    {copy.facts}
                  </h2>
                  <dl className="space-y-3 text-sm">
                    {destination.district ? (
                      <div>
                        <dt className="font-semibold">{copy.district}</dt>
                        <dd className="mt-1 text-ink-muted">{destination.district}</dd>
                      </div>
                    ) : null}
                    {destination.province ? (
                      <div>
                        <dt className="font-semibold">{copy.province}</dt>
                        <dd className="mt-1 text-ink-muted">{destination.province}</dd>
                      </div>
                    ) : null}
                  </dl>
                </Card>
              </section>
            ) : null}
          </div>
          <section aria-labelledby="detail-practical">
            <Card>
              <h2 id="detail-practical" className="mb-3 text-xl font-bold">
                {copy.practical}
              </h2>
              <ul className="space-y-2 text-sm text-ink-muted">
                <li>{copy.feeUnknown}</li>
                <li>{copy.hoursUnknown}</li>
                <li>{copy.permitUnknown}</li>
              </ul>
              {destination.visitingGuidance ? (
                <div className="mt-5 border-t border-border pt-4">
                  <h3 className="font-semibold">{copy.guidance}</h3>
                  <p className="mt-2 max-w-prose text-sm leading-relaxed text-ink-muted">
                    {destination.visitingGuidance}
                  </p>
                </div>
              ) : null}
            </Card>
          </section>
          <section aria-labelledby="detail-location">
            <h2 id="detail-location" className="mb-3 text-xl font-bold">
              {copy.location}
            </h2>
            <p className="text-ink-muted">
              {[destination.district, destination.province].filter(Boolean).join(', ')}
            </p>
            <p className="mt-2 max-w-prose text-sm leading-relaxed text-ink-muted">
              {copy.mapUnavailable}
            </p>
          </section>
          <section aria-labelledby="detail-context">
            <h2 id="detail-context" className="mb-3 text-xl font-bold">
              {copy.context}
            </h2>
            <p className="max-w-prose text-sm leading-relaxed text-ink-muted">
              {copy.contextUnavailable}
            </p>
          </section>
          <div className="grid gap-6 md:grid-cols-2">
            <section aria-labelledby="detail-reviews">
              <h2 id="detail-reviews" className="mb-3 text-xl font-bold">
                {copy.reviews}
              </h2>
              <p className="text-sm text-ink-muted">{copy.reviewsUnavailable}</p>
            </section>
            <section aria-labelledby="detail-reports">
              <h2 id="detail-reports" className="mb-3 text-xl font-bold">
                {copy.reports}
              </h2>
              <p className="text-sm text-ink-muted">{copy.reportsUnavailable}</p>
            </section>
          </div>
          <InformationTrustPanel destination={destination} />
        </>
      ) : null}
    </div>
  );
}
