import type { CampingFilterCatalogue } from '@sl-travel/shared-types';
import { HOME_COPY } from '@/features/home/data/home.i18n';
import { CAMPING_COPY } from './camping.i18n';
export function filterGroups(options: CampingFilterCatalogue, lang: 'en' | 'si') {
  const c = CAMPING_COPY[lang];
  return [
    { key: 'district' as const, label: c.district, options: options.districts },
    {
      key: 'type' as const,
      label: c.type,
      options: options.types.map((value) => ({ value, label: c.types[value] })),
    },
    {
      key: 'facility' as const,
      label: c.facility,
      options: options.facilities.map((value) => ({ value, label: value })),
    },
    {
      key: 'status' as const,
      label: c.status,
      options: options.statuses.map((value) => ({
        value,
        label: HOME_COPY[lang].verificationLabels[value],
      })),
    },
  ];
}
