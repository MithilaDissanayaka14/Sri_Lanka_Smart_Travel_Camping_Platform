import type {
  ApiSuccessResponse,
  CampingCategoryType,
  CampingSiteCardDto,
  HomePagePayloadDto,
  MapMarkerDto,
  SearchSuggestionDto,
  SupportedLanguage,
} from '@sl-travel/shared-types';
import { apiClient, unwrapApiResponse } from '@/lib/api-client';
import type { MapMarkerCategory } from '@/features/home/types/home.types';

export async function fetchHomePagePayload(lang: SupportedLanguage): Promise<HomePagePayloadDto> {
  return unwrapApiResponse(
    apiClient.get<ApiSuccessResponse<HomePagePayloadDto>>('/home', {
      params: { lang },
    }),
  );
}

export async function fetchSearchSuggestions(params: {
  q: string;
  type: 'all' | 'destination' | 'camping_site' | 'attraction';
  lang: SupportedLanguage;
  limit?: number;
}): Promise<SearchSuggestionDto[]> {
  return unwrapApiResponse(
    apiClient.get<ApiSuccessResponse<SearchSuggestionDto[]>>('/search/suggestions', {
      params,
    }),
  );
}

export async function fetchMapPreview(params: {
  lang: SupportedLanguage;
  category: MapMarkerCategory;
  limit?: number;
}): Promise<{
  markers: MapMarkerDto[];
  totalReturned: number;
  mapboxConfigured: boolean;
}> {
  return unwrapApiResponse(
    apiClient.get<
      ApiSuccessResponse<{
        markers: MapMarkerDto[];
        totalReturned: number;
        mapboxConfigured: boolean;
      }>
    >('/map/preview', { params }),
  );
}

export async function fetchFeaturedCampingSites(params: {
  lang: SupportedLanguage;
  category?: CampingCategoryType;
  limit?: number;
}): Promise<CampingSiteCardDto[]> {
  return unwrapApiResponse(
    apiClient.get<ApiSuccessResponse<CampingSiteCardDto[]>>('/camping-sites/featured', {
      params,
    }),
  );
}

