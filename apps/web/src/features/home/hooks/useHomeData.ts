import { useQuery } from '@tanstack/react-query';
import type { CampingCategoryType } from '@sl-travel/shared-types';
import {
  fetchFeaturedCampingSites,
  fetchHomePagePayload,
  fetchMapPreview,
  fetchSearchSuggestions,
} from '@/features/home/services/home.service';
import type { MapMarkerCategory } from '@/features/home/types/home.types';
import { useLanguage } from '@/hooks/useLanguage';

export function useHomePageData() {
  const { language } = useLanguage();

  return useQuery({
    queryKey: ['home', language],
    queryFn: () => fetchHomePagePayload(language),
    staleTime: 60_000,
  });
}

export function useSearchSuggestions(
  q: string,
  type: 'all' | 'destination' | 'camping_site' | 'attraction',
) {
  const { language } = useLanguage();
  const trimmed = q.trim();

  return useQuery({
    queryKey: ['search', 'suggestions', language, type, trimmed],
    queryFn: () => fetchSearchSuggestions({ q: trimmed, type, lang: language, limit: 8 }),
    enabled: trimmed.length >= 2,
    staleTime: 30_000,
  });
}

export function useMapPreview(category: MapMarkerCategory) {
  const { language } = useLanguage();

  return useQuery({
    queryKey: ['map', 'preview', language, category],
    queryFn: () => fetchMapPreview({ lang: language, category, limit: 15 }),
    enabled: category !== 'all',
    staleTime: 60_000,
  });
}

export function useFeaturedCamping(category: CampingCategoryType | 'all') {
  const { language } = useLanguage();

  return useQuery({
    queryKey: ['camping-sites', 'featured', language, category],
    queryFn: () =>
      fetchFeaturedCampingSites({
        lang: language,
        category: category === 'all' ? undefined : category,
        limit: 4,
      }),
    enabled: category !== 'all',
    staleTime: 60_000,
  });
}

