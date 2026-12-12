import {
  AlertTriangle,
  ArrowRight,
  CloudSun,
  Route,
  ShieldAlert,
  Signal,
  Users,
} from 'lucide-react';
import { Link } from 'react-router';
import type {
  TravelIntelligenceModuleDto,
  TravelIntelligenceSummaryDto,
} from '@sl-travel/shared-types';
import { LoadingState } from '@/components/common/LoadingState';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { HOME_COPY } from '@/features/home/data/home.i18n';
import { useLanguage } from '@/hooks/useLanguage';

function IntelligenceIcon({ type }: { type: TravelIntelligenceModuleDto['type'] }) {
  const cls = 'h-5 w-5 text-nature dark:text-gold';
  switch (type) {
    case 'ROAD_CONDITION':
      return <AlertTriangle className={cls} aria-hidden="true" />;
    case 'WEATHER':
      return <CloudSun className={cls} aria-hidden="true" />;
    case 'NETWORK_COVERAGE':
      return <Signal className={cls} aria-hidden="true" />;
    case 'CROWD_LEVEL':
      return <Users className={cls} aria-hidden="true" />;
    case 'SAFETY_ALERT':
      return <ShieldAlert className={cls} aria-hidden="true" />;
    default:
      return <Route className={cls} aria-hidden="true" />;
  }
}

interface TravelIntelligenceSectionProps {
  intelligence?: TravelIntelligenceSummaryDto;
  isLoading: boolean;
}

export function TravelIntelligenceSection({
  intelligence,
  isLoading,
}: TravelIntelligenceSectionProps) {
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

          {isLoading ? (
            <div className="mt-8 rounded-2xl border border-border bg-surface-card p-8">
              <LoadingState label={copy.states.loadingData} />
            </div>
          ) : intelligence ? (
            <>
              <Alert tone="info" className="mt-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span>{intelligence.notice}</span>
                  <Badge tone={intelligence.status === 'available' ? 'sage' : 'neutral'}>
                    {intelligence.status.toUpperCase()}
                  </Badge>
                </div>
              </Alert>

              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {intelligence.items.map((item) => (
                  <Link
                    key={item.id}
                    to={item.targetRoute}
                    className="group flex flex-col justify-between rounded-2xl border border-border bg-surface-card p-5 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-nature/50 hover:shadow-md"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sage/65 dark:bg-forest">
                          <IntelligenceIcon type={item.type} />
                        </span>
                        <Badge tone={item.status === 'available' ? 'sage' : 'neutral'}>
                          {item.statusLabel}
                        </Badge>
                      </div>

                      <h3 className="mt-4 font-heading text-lg font-bold text-ink">{item.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                        {item.summary}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-2 border-t border-border pt-3 text-xs">
                      <span className="text-ink-muted">
                        {item.sourceName
                          ? `${copy.travelIntelligence.sourcePrefix} ${item.sourceName}`
                          : copy.travelIntelligence.unavailableLabel}
                      </span>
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
            </>
          ) : null}
        </Reveal>
      </div>
    </section>
  );
}
