import type { DestinationCardDto, VerificationStatus } from '@sl-travel/shared-types';
import { HOME_COPY } from '@/features/home/data/home.i18n';
import records from './destinations.fixture.json';
import { validateDestinationFilters } from '../hooks/destination-search-state';
import type { DestinationDataSource, DestinationFilterOptions } from '../types/destination.types';

const PROVINCES_SI: Record<string, string> = {
  'Central Province': 'මධ්‍යම පළාත',
  'Uva Province': 'ඌව පළාත',
  'Southern Province': 'දකුණු පළාත',
  'Sabaragamuwa Province': 'සබරගමුව පළාත',
  'North Central Province': 'උතුරු මැද පළාත',
};
const PAGE_SIZE = 6;

export const fixtureDataSource: DestinationDataSource = {
  mode: 'development',
  async getFilterOptions(language, signal): Promise<DestinationFilterOptions> {
    signal?.throwIfAborted();
    return {
      provinces: [...new Set(records.map((record) => record.provinceEn))].map((value) => ({
        value,
        label: language === 'si' ? (PROVINCES_SI[value] ?? value) : value,
      })),
      districts: [...new Map(records.map((record) => [record.districtEn, record])).values()].map(
        (record) => ({
          value: record.districtEn,
          province: record.provinceEn,
          label: language === 'si' ? record.districtSi : record.districtEn,
        }),
      ),
      categories: [
        { value: 'destinations', label: language === 'si' ? 'ගමනාන්ත' : 'Destinations' },
        { value: 'attractions', label: language === 'si' ? 'සංචාරක ආකර්ෂණ' : 'Tourist Attractions' },
      ],
      statuses: Object.keys(HOME_COPY[language].verificationLabels) as VerificationStatus[],
    };
  },
  async list(state, language, signal) {
    signal?.throwIfAborted();
    const options = await fixtureDataSource.getFilterOptions(language, signal);
    const filters = validateDestinationFilters(state, options);
    const query = state.q.toLocaleLowerCase(language).normalize('NFC');
    const filtered = records.filter((record) => {
      const searchable = [
        record.nameEn,
        record.nameSi,
        record.shortDescEn,
        record.shortDescSi,
        record.districtEn,
        record.districtSi,
        record.provinceEn,
      ]
        .join(' ')
        .toLocaleLowerCase(language)
        .normalize('NFC');
      return (
        (!query || searchable.includes(query)) &&
        (!filters.provinces.length || filters.provinces.includes(record.provinceEn)) &&
        (!filters.districts.length || filters.districts.includes(record.districtEn)) &&
        (!filters.categories.length || filters.categories.includes(record.categorySlug)) &&
        (!filters.statuses.length ||
          filters.statuses.includes(record.verificationStatus as VerificationStatus))
      );
    });
    if (state.sort !== 'default') {
      const field = language === 'si' ? 'nameSi' : 'nameEn';
      filtered.sort(
        (a, b) =>
          (a[field].localeCompare(b[field], language) || a.slug.localeCompare(b.slug)) *
          (state.sort === 'name-desc' ? -1 : 1),
      );
    }
    const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
    const page = Math.min(Math.max(1, state.page), Math.max(1, totalPages));
    const items: DestinationCardDto[] = filtered
      .slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
      .map((record) => ({
        id: `development-${record.slug}`,
        slug: record.slug,
        name: language === 'si' ? record.nameSi : record.nameEn,
        district: language === 'si' ? record.districtSi : record.districtEn,
        province:
          options.provinces.find((option) => option.value === record.provinceEn)?.label ?? null,
        shortDescription: language === 'si' ? record.shortDescSi : record.shortDescEn,
        kind: record.kind as DestinationCardDto['kind'],
        categorySlug: record.categorySlug,
        categoryName:
          options.categories.find((option) => option.value === record.categorySlug)?.label ?? null,
        verificationStatus: record.verificationStatus as VerificationStatus,
        sourceName: record.sourceName,
        // The seed snapshot has neither licensed images nor an actual lastVerifiedAt.
        lastVerifiedAt: null,
        visitingGuidance: null,
        primaryImage: null,
        detailRoute: `/explore?place=${encodeURIComponent(record.slug)}`,
      }));
    return {
      items,
      pagination: { page, limit: PAGE_SIZE, totalItems: filtered.length, totalPages },
    };
  },
};
