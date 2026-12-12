import { useState } from 'react';
import { ArrowRight, MapPin, ShieldAlert, Tent } from 'lucide-react';
import { Link } from 'react-router';
import type { CampingCategoryType, CampingSiteCardDto } from '@sl-travel/shared-types';
import { LoadingState } from '@/components/common/LoadingState';
import { MediaPlaceholder } from '@/components/common/MediaPlaceholder';
import { Badge } from '@/components/ui/Badge';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { VerificationBadge } from '@/features/home/components/VerificationBadge';
import { CAMPING_CATEGORY_DEFINITIONS } from '@/features/home/data/home.data';
import { HOME_COPY } from '@/features/home/data/home.i18n';
import { useFeaturedCamping } from '@/features/home/hooks/useHomeData';
import { useLanguage } from '@/hooks/useLanguage';
import { cn } from '@/utils/cn';

interface CampingExperiencesSectionProps {
  initialSites: CampingSiteCardDto[];
  isLoading: boolean;
}

export function CampingExperiencesSection({
  initialSites,
  isLoading,
}: CampingExperiencesSectionProps) {
  const { language } = useLanguage();
  const copy = HOME_COPY[language];
  const [selectedCategory, setSelectedCategory] = useState<CampingCategoryType | 'all'>('all');

  const categoryTitles = Object.fromEntries(
    CAMPING_CATEGORY_DEFINITIONS.map((c) => [c.id, c.title[language]]),
  ) as Record<CampingCategoryType, string>;

  const filteredQuery = useFeaturedCamping(selectedCategory);
  const visibleCampsites = selectedCategory === 'all' ? initialSites : (filteredQuery.data ?? []);
  const sectionLoading = isLoading || (selectedCategory !== 'all' && filteredQuery.isPending);

  return (
    <section
      aria-labelledby="camping-experiences-heading"
      className="border-y border-border bg-surface-elevated/70 py-14 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div id="camping-experiences-heading">
            <SectionHeader
              eyebrow={copy.camping.eyebrow}
              title={copy.camping.title}
              description={copy.camping.description}
              action={
                <Link
                  to="/camping"
                  className="group inline-flex items-center gap-2 rounded-xl bg-forest px-4 py-2.5 text-sm font-semibold text-warm-white transition-colors hover:bg-nature dark:bg-nature dark:hover:bg-nature-dark"
                >
                  <Tent className="h-4 w-4 text-gold" aria-hidden="true" />
                  <span>{copy.camping.viewAll}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              }
            />
          </div>

          <div className="mt-8 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {CAMPING_CATEGORY_DEFINITIONS.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(active ? 'all' : cat.id)}
                  aria-pressed={active}
                  className={cn(
                    'flex cursor-pointer flex-col items-start rounded-2xl border p-4 text-left transition-all',
                    active
                      ? 'border-nature bg-sage/55 shadow-sm dark:bg-nature/25'
                      : 'border-border bg-surface-card hover:border-nature/40',
                  )}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="font-heading text-sm font-bold text-ink">
                      {cat.title[language]}
                    </span>
                    <Tent className="h-4 w-4 text-nature dark:text-gold" aria-hidden="true" />
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                    {cat.constraintNote[language]}
                  </p>
                </button>
              );
            })}
          </div>

          {sectionLoading ? (
            <div className="mt-8 rounded-2xl border border-border bg-surface-card p-8">
              <LoadingState label={copy.states.loadingData} />
            </div>
          ) : visibleCampsites.length > 0 ? (
            <div className="mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-3 sm:grid sm:grid-cols-2 sm:overflow-visible sm:pb-0 lg:grid-cols-4">
              {visibleCampsites.map((site) => (
                <article
                  key={site.id}
                  className="group flex min-w-[270px] snap-start flex-col overflow-hidden rounded-2xl border border-border bg-surface-card shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-nature/45 hover:shadow-lg sm:min-w-0"
                >
                  <Link
                    to={site.detailRoute}
                    className="relative aspect-[4/3] overflow-hidden bg-surface-muted"
                  >
                    {site.primaryImage ? (
                      <img
                        src={site.primaryImage.url}
                        alt={site.primaryImage.altText}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <MediaPlaceholder title={site.name} />
                    )}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest-deep/75 via-transparent to-transparent"
                    />
                    <div className="absolute top-3 left-3">
                      <Badge tone="forest">{categoryTitles[site.campingCategory]}</Badge>
                    </div>
                  </Link>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <VerificationBadge status={site.verificationStatus} />
                        {site.permitRequired ? (
                          <Badge tone="warning">
                            {language === 'si' ? 'බලපත්‍ර අවශ්‍යයි' : 'Permit Required'}
                          </Badge>
                        ) : null}
                      </div>

                      <h3 className="mt-2.5 font-heading text-base font-bold text-ink">
                        <Link
                          to={site.detailRoute}
                          className="hover:text-nature dark:hover:text-gold"
                        >
                          {site.name}
                        </Link>
                      </h3>

                      <p className="mt-1 flex items-center gap-1 text-xs text-ink-muted">
                        <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          {site.area} • {site.district}
                        </span>
                      </p>

                      {site.authorityName ? (
                        <p className="mt-1.5 text-[11px] font-medium text-nature dark:text-sage">
                          {site.authorityName}
                        </p>
                      ) : null}

                      <p className="mt-3 rounded-lg bg-surface-elevated px-2.5 py-1.5 text-xs font-medium text-ink">
                        {site.priceDisplay}
                      </p>

                      {site.facilities.length > 0 ? (
                        <ul className="mt-3 flex flex-wrap gap-1.5">
                          {site.facilities.map((fac) => (
                            <li
                              key={fac}
                              className="rounded-md border border-border px-2 py-0.5 text-[11px] text-ink-muted"
                            >
                              {fac}
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </div>

                    <Link
                      to={site.detailRoute}
                      className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-nature dark:text-gold"
                    >
                      <span>{copy.camping.viewDetails}</span>
                      <ArrowRight
                        className="h-4 w-4 transition-transform group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-dashed border-border bg-surface-card p-6 text-center text-sm text-ink-muted">
              {copy.camping.emptyState}{' '}
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className="cursor-pointer font-semibold text-nature underline"
              >
                {copy.camping.showAllButton}
              </button>
            </div>
          )}

          <p className="mt-5 flex items-start gap-2 text-xs text-ink-muted">
            <ShieldAlert
              className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-gold"
              aria-hidden="true"
            />
            <span>{copy.camping.legalNotice}</span>
          </p>
        </Reveal>
      </div>
    </section>
  );
}
