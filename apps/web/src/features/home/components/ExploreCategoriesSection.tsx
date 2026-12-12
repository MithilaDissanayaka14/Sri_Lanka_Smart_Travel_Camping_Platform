import { ArrowUpRight, Compass, Landmark, Route, Tent, Train, Wrench } from 'lucide-react';
import { Link } from 'react-router';
import type { CategoryItemDto } from '@sl-travel/shared-types';
import { LoadingState } from '@/components/common/LoadingState';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { HOME_COPY } from '@/features/home/data/home.i18n';
import { useLanguage } from '@/hooks/useLanguage';

function CategoryIcon({ iconKey }: { iconKey: string }) {
  const cls = 'h-5 w-5 text-nature dark:text-gold';
  switch (iconKey) {
    case 'tent':
      return <Tent className={cls} aria-hidden="true" />;
    case 'landmark':
      return <Landmark className={cls} aria-hidden="true" />;
    case 'route':
      return <Route className={cls} aria-hidden="true" />;
    case 'train':
      return <Train className={cls} aria-hidden="true" />;
    case 'wrench':
      return <Wrench className={cls} aria-hidden="true" />;
    default:
      return <Compass className={cls} aria-hidden="true" />;
  }
}

interface ExploreCategoriesSectionProps {
  categories: CategoryItemDto[];
  isLoading: boolean;
}

export function ExploreCategoriesSection({ categories, isLoading }: ExploreCategoriesSectionProps) {
  const { language } = useLanguage();
  const copy = HOME_COPY[language];

  return (
    <section
      aria-labelledby="explore-categories-heading"
      className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16"
    >
      <Reveal>
        <div id="explore-categories-heading">
          <SectionHeader
            eyebrow={copy.exploreCategories.eyebrow}
            title={copy.exploreCategories.title}
            description={copy.exploreCategories.description}
          />
        </div>

        {isLoading ? (
          <div className="mt-8 rounded-2xl border border-border bg-surface-card p-6">
            <LoadingState label={copy.states.loadingData} />
          </div>
        ) : categories.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-border bg-surface-card p-6 text-center text-sm text-ink-muted">
            {copy.exploreCategories.emptyState}
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {categories.map((item) => (
              <Link
                key={item.id}
                to={item.targetRoute}
                className="group flex flex-col justify-between rounded-2xl border border-border bg-surface-card p-4 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-nature/50 hover:shadow-md sm:p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sage/60 transition-colors group-hover:bg-sage dark:bg-forest dark:group-hover:bg-nature/30">
                      <CategoryIcon iconKey={item.iconKey} />
                    </span>
                    <ArrowUpRight
                      className="h-4 w-4 text-ink-muted opacity-60 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-nature group-hover:opacity-100"
                      aria-hidden="true"
                    />
                  </div>

                  <h3 className="mt-4 font-heading text-sm font-bold text-ink sm:text-base">
                    {item.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                    {item.description}
                  </p>
                </div>

                {item.itemCount > 0 ? (
                  <p className="mt-3 text-[11px] font-semibold text-nature dark:text-gold">
                    {item.itemCount} {language === 'si' ? 'ස්ථාන' : 'places'}
                  </p>
                ) : null}
              </Link>
            ))}
          </div>
        )}
      </Reveal>
    </section>
  );
}
