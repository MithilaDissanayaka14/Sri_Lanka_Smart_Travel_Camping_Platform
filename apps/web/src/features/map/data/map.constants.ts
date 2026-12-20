import type { GeoPoint } from '@sl-travel/shared-types';

export interface SriLankaHubOption {
  id: string;
  label: string;
  coordinates: GeoPoint;
}

export const SRI_LANKA_HUBS: SriLankaHubOption[] = [
  { id: 'colombo', label: 'Colombo Fort', coordinates: { latitude: 6.9344, longitude: 79.8428 } },
  { id: 'kandy', label: 'Kandy City', coordinates: { latitude: 7.2906, longitude: 80.6337 } },
  { id: 'galle', label: 'Galle Town', coordinates: { latitude: 6.0535, longitude: 80.221 } },
  { id: 'ella', label: 'Ella Station', coordinates: { latitude: 6.8667, longitude: 81.0466 } },
  {
    id: 'anuradhapura',
    label: 'Anuradhapura',
    coordinates: { latitude: 8.3114, longitude: 80.4037 },
  },
];
