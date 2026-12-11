import { AlertTriangle, ArrowRight, Bus, CloudSun, Route, Signal, Users } from 'lucide-react';
import { Link } from 'react-router';
import { Badge } from '@/components/ui/Badge';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { TRAVEL_INTELLIGENCE_ITEMS } from '@/features/home/data/home.data';
import { HOME_COPY } from '@/features/home/data/home.i18n';
import type { IntelligenceModuleItem } from '@/features/home/types/home.types';
import { useLanguage } from '@/hooks/useLanguage';

function IntelligenceIcon({ name }: { name: IntelligenceModuleItem['iconName'] }) {
  const cls = 'h-5 w-5 text-nature dark:text-gold';
  switch (name) {
    case 'bus':
      return <Bus className={cls} aria-hidden="true" />;
    case 'alert':
      return <AlertTriangle className={cls} aria-hidden="true" />;
    case 'cloud':
      return <CloudSun className={cls} aria-hidden="true" />;
    case 'signal':
      return <Signal className={cls} aria-hidden="true" />;
    case 'users':
      return <Users className={cls} aria-hidden="true" />;
    default:
      return <Route className={cls} aria-hidden="true" />;
  }
}

export function TravelIntelligenceSection() {
  const { language } = useLanguage();
  const copy = HOME_COPY[language];

  return (
    <section
      aria-labelledby="travel-intelligence-heading"
      className="border-y border-border bg-sage/30 py-14 lg:py-20 dark:bg-forest-deep/55"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div id="travel-intelligence-heading">
            <SectionHeader
              eyebrow={copy.travelIntelligence.eyebrow}
              title={copy.travelIntelligence.title}
              description={copy.travelIntelligence.description}
            />
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TRAVEL_INTELLIGENCE_ITEMS.map((item) => (
              <Link
                key={item.id}
                to={item.to}
                className="group flex flex-col justify-between rounded-2xl border border-border bg-surface-card p-5 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-nature/50 hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sage/65 dark:bg-forest">
                      <IntelligenceIcon name={item.iconName} />
                    </span>
                    <Badge tone="neutral">{item.statusLabel[language]}</Badge>
                  </div>

                  <h3 className="mt-4 font-heading text-lg font-bold text-ink">
                    {item.title[language]}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                    {item.summary[language]}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between gap-2 border-t border-border pt-3 text-xs">
                  <span className="text-ink-muted">{item.sourceLabel[language]}</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-nature dark:text-gold">
                    <span>{copy.travelIntelligence.openTool}</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <p className="mt-5 text-xs text-ink-muted">{copy.travelIntelligence.disclaimer}</p>
        </Reveal>
      </div>
    </section>
  );
}
