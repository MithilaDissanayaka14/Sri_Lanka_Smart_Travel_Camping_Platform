import { AiTripPlannerSection } from '@/features/home/components/AiTripPlannerSection';
import { CampingExperiencesSection } from '@/features/home/components/CampingExperiencesSection';
import { ExploreCategoriesSection } from '@/features/home/components/ExploreCategoriesSection';
import { HeroSection } from '@/features/home/components/HeroSection';
import { InteractiveSriLankaMapSection } from '@/features/home/components/InteractiveSriLankaMapSection';
import { PopularDestinationsSection } from '@/features/home/components/PopularDestinationsSection';
import { QuickSearchSection } from '@/features/home/components/QuickSearchSection';
import { ResponsibleTourismSection } from '@/features/home/components/ResponsibleTourismSection';
import { TravelIntelligenceSection } from '@/features/home/components/TravelIntelligenceSection';

export function HomePage() {
  return (
    <div className="w-full">
      <HeroSection />
      <QuickSearchSection />
      <InteractiveSriLankaMapSection />
      <ExploreCategoriesSection />
      <PopularDestinationsSection />
      <CampingExperiencesSection />
      <AiTripPlannerSection />
      <TravelIntelligenceSection />
      <ResponsibleTourismSection />
    </div>
  );
}
