import type { DestinationDetailsDto } from '@sl-travel/shared-types';
import { Card } from '@/components/ui/Card';
import { VerificationBadge } from '@/features/home/components/VerificationBadge';
import { useLanguage } from '@/hooks/useLanguage';
import { DETAILS_COPY } from '../details.i18n';

export function InformationTrustPanel({ destination }: { destination: DestinationDetailsDto }) {
  const { language } = useLanguage(),
    copy = DETAILS_COPY[language];
  const dates = [
    { label: copy.verified, value: destination.lastVerifiedAt },
    { label: copy.updated, value: destination.updatedAt },
  ];
  return (
    <section aria-labelledby="detail-sources">
      <Card>
        <h2 id="detail-sources" className="mb-3 text-xl font-bold">
          {copy.sources}
        </h2>
        <p className="mb-2 text-sm font-semibold">{copy.recordTrust}</p>
        <VerificationBadge status={destination.verificationStatus} />
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">{copy.trustNote}</p>
        {destination.sourceName ? (
          <p className="mt-4 text-sm break-words">
            {copy.source}:{' '}
            {destination.sourceUrl ? (
              <a
                href={destination.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded underline underline-offset-4"
              >
                {destination.sourceName}
              </a>
            ) : (
              destination.sourceName
            )}
          </p>
        ) : null}
        {dates.map(({ label, value }) =>
          value && !Number.isNaN(new Date(value).getTime()) ? (
            <p key={label} className="mt-2 text-sm text-ink-muted">
              {label}:{' '}
              <time dateTime={value}>
                {new Date(value).toLocaleDateString(language === 'si' ? 'si-LK' : 'en-GB', {
                  timeZone: 'Asia/Colombo',
                })}
              </time>
            </p>
          ) : null,
        )}
      </Card>
    </section>
  );
}
