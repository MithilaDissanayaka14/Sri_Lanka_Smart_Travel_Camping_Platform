import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { AiTripPlannerSection } from '@/features/home/components/AiTripPlannerSection';
import { CampingExperiencesSection } from '@/features/home/components/CampingExperiencesSection';
import { ExploreCategoriesSection } from '@/features/home/components/ExploreCategoriesSection';
import { HeroSection } from '@/features/home/components/HeroSection';
import { InteractiveSriLankaMapSection } from '@/features/home/components/InteractiveSriLankaMapSection';
import { PopularDestinationsSection } from '@/features/home/components/PopularDestinationsSection';
import { QuickSearchSection } from '@/features/home/components/QuickSearchSection';
import { ResponsibleTourismSection } from '@/features/home/components/ResponsibleTourismSection';
import { TravelIntelligenceSection } from '@/features/home/components/TravelIntelligenceSection';
import { HOME_COPY } from '@/features/home/data/home.i18n';
import { useHomePageData } from '@/features/home/hooks/useHomeData';
import { useLanguage } from '@/hooks/useLanguage';

export function HomePage() {
  const { language } = useLanguage();
  const copy = HOME_COPY[language];
  const homeQuery = useHomePageData();
  const data = homeQuery.data;

  return (
    <div className="w-full">
      <HeroSection />
      <QuickSearchSection />

      {homeQuery.isError && !data ? (
        <div className="mx-auto mt-8 max-w-6xl px-4 sm:px-6 lg:px-8">
          <Alert tone="error" title={copy.states.errorTitle}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span>{copy.states.errorBody}</span>
              <Button size="sm" variant="secondary" onClick={() => void homeQuery.refetch()}>
                {copy.states.retryButton}
              </Button>
            </div>
          </Alert>
        </div>
      ) : null}

      <InteractiveSriLankaMapSection
        initialData={data?.mapPreview}
        isLoading={homeQuery.isPending}
        isError={homeQuery.isError}
        onRetry={() => void homeQuery.refetch()}
      />
      <ExploreCategoriesSection
        categories={data?.categories ?? []}
        isLoading={homeQuery.isPending}
      />
      <PopularDestinationsSection
        destinations={data?.popularDestinations ?? []}
        isLoading={homeQuery.isPending}
      />
      <CampingExperiencesSection
        initialSites={data?.featuredCampingSites ?? []}
        isLoading={homeQuery.isPending}
      />
      <AiTripPlannerSection defaultDurationDays={data?.plannerConfig.defaultDurationDays} />
      <TravelIntelligenceSection
        intelligence={data?.travelIntelligence}
        isLoading={homeQuery.isPending}
      />
      <ResponsibleTourismSection
        tips={data?.responsibleTourismTips ?? []}
        isLoading={homeQuery.isPending}
      />
    </div>
  );
}
