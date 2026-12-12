export interface ResponsibleTipSeedInput {
  slug: string;
  titleEn: string;
  titleSi: string;
  summaryEn: string;
  summarySi: string;
  category: string;
  iconKey: string;
  targetRoute: string;
  displayOrder: number;
  sourceName: string;
  sourceUrl: string;
}

export const RESPONSIBLE_TOURISM_SEEDS: ResponsibleTipSeedInput[] = [
  {
    slug: 'wildlife-protection',
    titleEn: 'Wildlife Protection',
    titleSi: 'වනජීවී ආරක්ෂාව',
    summaryEn:
      'Maintain safe viewing distances, never feed wild animals, and follow DWC safari and park tracker instructions.',
    summarySi: 'වන සතුන්ගෙන් ආරක්ෂිත දුරක් තබා ගන්න, ආහාර නොදෙන්න සහ වනජීවී නිලධාරීන්ගේ උපදෙස් පිළිපදින්න.',
    category: 'wildlife',
    iconKey: 'paw',
    targetRoute: '/responsible-tourism#wildlife',
    displayOrder: 1,
    sourceName: 'Department of Wildlife Conservation (DWC)',
    sourceUrl: 'https://www.dwc.gov.lk',
  },
  {
    slug: 'waste-management',
    titleEn: 'Waste Management',
    titleSi: 'අපද්‍රව්‍ය කළමනාකරණය',
    summaryEn:
      'Pack out all plastics, wrappers, and food waste; observe strict single-use plastic bans enforced at parks such as Horton Plains.',
    summarySi:
      'ප්ලාස්ටික් සහ ආහාර අපද්‍රව්‍ය සියල්ල ආපසු රැගෙන යන්න; හෝටන් තැන්න වැනි උද්‍යානවල ප්ලාස්ටික් තහනමට ගරු කරන්න.',
    category: 'waste',
    iconKey: 'recycle',
    targetRoute: '/responsible-tourism#waste',
    displayOrder: 2,
    sourceName: 'Department of Wildlife Conservation (DWC)',
    sourceUrl: 'https://www.dwc.gov.lk',
  },
  {
    slug: 'campfire-safety',
    titleEn: 'Campfire Safety',
    titleSi: 'ගිනි ආරක්ෂාව',
    summaryEn:
      'Open campfires are restricted or prohibited in forest reserves and national parks; use portable gas stoves only where permitted.',
    summarySi:
      'වන රක්ෂිත සහ ජාතික වනෝද්‍යානවල එළිමහන් ගිනි දැල්වීම තහනම් හෝ සීමා කර ඇත; අවසර ඇති තැන පමණක් ගෑස් උඳුන් භාවිතා කරන්න.',
    category: 'safety',
    iconKey: 'flame',
    targetRoute: '/responsible-tourism#campfire',
    displayOrder: 3,
    sourceName: 'Department of Forest Conservation',
    sourceUrl: 'https://whc.unesco.org/en/list/1203/',
  },
  {
    slug: 'leave-no-trace',
    titleEn: 'Leave No Trace',
    titleSi: 'සලකුණක් නොතබන්න',
    summaryEn:
      'Stay on designated trails, avoid detergents in mountain streams, and leave campsites undisturbed.',
    summarySi: 'නම් කළ මංපෙත්වල පමණක් ගමන් කරන්න; දිය පහරවල්වල සබන් භාවිතයෙන් වළකින්න.',
    category: 'conservation',
    iconKey: 'footprints',
    targetRoute: '/responsible-tourism#leave-no-trace',
    displayOrder: 4,
    sourceName: 'Department of Forest Conservation',
    sourceUrl: 'https://whc.unesco.org/en/list/1203/',
  },
];
