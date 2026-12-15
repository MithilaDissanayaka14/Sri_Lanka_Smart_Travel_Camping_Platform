import type {
  ApiSuccessResponse,
  DestinationDetailsDto,
  SupportedLanguage,
} from '@sl-travel/shared-types';
import { apiClient, unwrapApiResponse } from '@/lib/api-client';
export function fetchDestinationDetails(
  slug: string,
  lang: SupportedLanguage,
  signal?: AbortSignal,
): Promise<DestinationDetailsDto> {
  return unwrapApiResponse(
    apiClient.get<ApiSuccessResponse<DestinationDetailsDto>>(
      '/destinations/' + encodeURIComponent(slug),
      { params: { lang }, signal },
    ),
  );
}
