import type { ApiSuccessResponse, HealthCheckStatus } from '@sl-travel/shared-types';
import { apiClient, unwrapApiResponse } from '@/lib/api-client';

export async function fetchApiHealth(): Promise<HealthCheckStatus> {
  return unwrapApiResponse(apiClient.get<ApiSuccessResponse<HealthCheckStatus>>('/health'));
}
