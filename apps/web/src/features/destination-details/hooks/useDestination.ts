import { useQuery } from '@tanstack/react-query';
import { useLanguage } from '@/hooks/useLanguage';
import { ApiClientError } from '@/lib/api-client';
import { fetchDestinationDetails } from '../services/destination-details.service';
export function useDestination(slug: string) {
  const { language } = useLanguage();
  return useQuery({
    queryKey: ['destination-details', slug, language],
    queryFn: ({ signal }) => fetchDestinationDetails(slug, language, signal),
    enabled: !!slug,
    retry: (count, error) =>
      !(error instanceof ApiClientError && [400, 403, 404].includes(error.statusCode)) && count < 1,
  });
}
