import type {
  CreatePackingChecklistInput,
  GearSuggestionGroup,
  PackingChecklist,
  PackingChecklistSummary,
  PackingItemInput,
  PackingStarterInput,
  UpdatePackingItemInput,
} from '@sl-travel/shared-types';
import { apiClient, unwrapApiResponse } from '@/lib/api-client';

const root = '/packing-checklists';

export const packingApi = {
  list: (signal: AbortSignal) =>
    unwrapApiResponse<PackingChecklistSummary[]>(apiClient.get(root, { signal })),
  get: (id: string, signal: AbortSignal) =>
    unwrapApiResponse<PackingChecklist>(
      apiClient.get(root + '/' + encodeURIComponent(id), { signal }),
    ),
  templates: (signal: AbortSignal) =>
    unwrapApiResponse<GearSuggestionGroup[]>(apiClient.get('/packing-gear/templates', { signal })),
  create: (input: CreatePackingChecklistInput) =>
    unwrapApiResponse<PackingChecklist>(apiClient.post(root, input)),
  rename: (id: string, name: string) =>
    unwrapApiResponse<PackingChecklist>(apiClient.patch(root + '/' + id, { name })),
  deleteList: (id: string) => unwrapApiResponse<{ id: string }>(apiClient.delete(root + '/' + id)),
  add: (id: string, input: PackingItemInput) =>
    unwrapApiResponse<PackingChecklist>(apiClient.post(root + '/' + id + '/items', input)),
  update: (id: string, itemId: string, input: UpdatePackingItemInput) =>
    unwrapApiResponse<PackingChecklist>(
      apiClient.patch(root + '/' + id + '/items/' + itemId, input),
    ),
  deleteItem: (id: string, itemId: string) =>
    unwrapApiResponse<PackingChecklist>(apiClient.delete(root + '/' + id + '/items/' + itemId)),
  starter: (id: string, input: PackingStarterInput) =>
    unwrapApiResponse<PackingChecklist>(apiClient.post(root + '/' + id + '/starter-items', input)),
  reset: (id: string) =>
    unwrapApiResponse<PackingChecklist>(apiClient.post(root + '/' + id + '/reset')),
};
