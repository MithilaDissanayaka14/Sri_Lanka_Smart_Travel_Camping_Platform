import { ArrowRight, MapPin } from 'lucide-react';
import { Link } from 'react-router';
import { Badge } from '@/components/ui/Badge';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { FEATURED_DESTINATIONS } from '@/features/home/data/home.data';
import { HOME_COPY } from '@/features/home/data/home.i18n';
import { useLanguage } from '@/hooks/useLanguage';

export function PopularDestinationsSection() {
  const { language } = useLanguage();
  const copy = HOME_COPY[language];

  return (
    <section
      aria-labelledby="popular-destinations-heading"
      className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
    >
      <Reveal>
        <div id="popular-destinations-heading">
          <SectionHeader
            eyebrow={copy.popularDestinations.eyebrow}
            title={copy.popularDestinations.title}
            description={copy.popularDestinations.description}
            action={
              <Link
                to="/explore"
                className="group inline-flex items-center gap-2 rounded-xl border border-border bg-surface-card px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-nature/50 hover:bg-surface-elevated"
              >
                <span>{copy.popularDestinations.viewAll}</span>
                <ArrowRight
                  className="h-4 w-4 text-nature transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            }
          />
        </div>

        <div className="mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-3 sm:grid sm:grid-cols-2 sm:overflow-visible sm:pb-0 lg:grid-cols-4">
          {FEATURED_DESTINATIONS.map((dest) => (
            <Link
              key={dest.id}
              to={dest.to}
              className="group relative flex min-w-[270px] snap-start flex-col overflow-hidden rounded-2xl border border-border bg-surface-card shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-nature/45 hover:shadow-xl sm:min-w-0"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-surface-muted">
                <img
                  src={dest.image}
                  alt={dest.imageAlt[language]}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-forest-deep/90 via-forest-deep/25 to-transparent"
                />
                <div className="absolute top-3 left-3">
                  <Badge
                    tone={dest.verification === 'permission_required' ? 'warning' : 'sage'}
                    className="backdrop-blur-xs"
                  >
                    {copy.verificationLabels[dest.verification]}
                  </Badge>
                </div>
                <div className="absolute right-4 bottom-3 left-4">
                  <p className="flex items-center gap-1 text-xs font-medium text-gold">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{dest.district[language]}</span>
                  </p>
                  <h3 className="mt-0.5 font-heading text-lg font-bold text-white">
                    {dest.name[language]}
                  </h3>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-4">
                <p className="text-sm leading-relaxed text-ink-muted">{dest.summary[language]}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-nature dark:text-gold">
                  <span>{copy.popularDestinations.viewDetails}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </Link>
          ))}
        </div>

        <p className="mt-4 text-xs text-ink-muted">{copy.popularDestinations.demoNote}</p>
      </Reveal>
    </section>
  );
}
