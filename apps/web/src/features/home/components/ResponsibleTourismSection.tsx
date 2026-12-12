import { ArrowRight, Flame, Footprints, PawPrint, Recycle } from 'lucide-react';
import { Link } from 'react-router';
import type { ResponsibleTourismTipDto } from '@sl-travel/shared-types';
import { LoadingState } from '@/components/common/LoadingState';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { HOME_COPY } from '@/features/home/data/home.i18n';
import { useLanguage } from '@/hooks/useLanguage';

function EcoIcon({ iconKey }: { iconKey: string }) {
  const cls = 'h-5 w-5 text-forest dark:text-gold';
  switch (iconKey) {
    case 'paw':
      return <PawPrint className={cls} aria-hidden="true" />;
    case 'recycle':
      return <Recycle className={cls} aria-hidden="true" />;
    case 'flame':
      return <Flame className={cls} aria-hidden="true" />;
    default:
      return <Footprints className={cls} aria-hidden="true" />;
  }
}

interface ResponsibleTourismSectionProps {
  tips: ResponsibleTourismTipDto[];
  isLoading: boolean;
}

export function ResponsibleTourismSection({ tips, isLoading }: ResponsibleTourismSectionProps) {
  const { language } = useLanguage();
  const copy = HOME_COPY[language];

  return (
    <section
      aria-labelledby="responsible-tourism-heading"
      className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
    >
      <Reveal>
        <div id="responsible-tourism-heading">
          <SectionHeader
            eyebrow={copy.responsibleTourism.eyebrow}
            title={copy.responsibleTourism.title}
            description={copy.responsibleTourism.description}
            action={
              <Link
                to="/responsible-tourism"
                className="group inline-flex items-center gap-2 rounded-xl border border-nature/35 bg-sage/55 px-4 py-2.5 text-sm font-semibold text-forest transition-colors hover:bg-sage dark:border-nature/45 dark:bg-nature/20 dark:text-sage dark:hover:bg-nature/30"
              >
                <span>{copy.responsibleTourism.primaryCta}</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            }
          />
        </div>

        {isLoading ? (
          <div className="mt-8 rounded-2xl border border-border bg-surface-card p-8">
            <LoadingState label={copy.states.loadingData} />
          </div>
        ) : tips.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-border bg-surface-card p-8 text-center text-sm text-ink-muted">
            {copy.responsibleTourism.emptyState}
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {tips.map((tip) => (
              <Link
                key={tip.id}
                to={tip.targetRoute}
                className="group flex flex-col justify-between rounded-2xl border border-nature/20 bg-sage/35 p-5 transition-all duration-200 hover:-translate-y-1 hover:border-nature/50 hover:bg-sage/55 hover:shadow-md dark:border-border dark:bg-surface-card dark:hover:border-gold/45"
              >
                <div>
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white shadow-xs ring-1 ring-nature/15 dark:bg-forest">
                    <EcoIcon iconKey={tip.iconKey} />
                  </span>
                  <h3 className="mt-4 font-heading text-base font-bold text-ink">{tip.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">{tip.summary}</p>
                </div>

                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-nature dark:text-gold">
                  <span>{copy.responsibleTourism.learnMore}</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            ))}
          </div>
        )}
      </Reveal>
    </section>
  );
}
