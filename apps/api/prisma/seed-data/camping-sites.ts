import {
  CampingCategory,
  CoordinatePrecision,
  ModerationStatus,
  OperationalStatus,
  VerificationStatus,
  VisibilityStatus,
} from '@prisma/client';

export interface CampingSiteSeedInput {
  slug: string;
  nameEn: string;
  nameSi: string;
  areaEn: string;
  areaSi: string;
  districtEn: string;
  districtSi: string;
  shortDescEn: string;
  shortDescSi: string;
  campingCategory: CampingCategory;
  authorityName: string;
  permitRequired: boolean;
  permitSummaryEn: string;
  permitSummarySi: string;
  priceAmount: number | null;
  priceCurrency: string | null;
  priceNoteEn: string;
  priceNoteSi: string;
  facilities: string[];
  latitude: number | null;
  longitude: number | null;
  suppressExactCoords: boolean;
  coordinatePrecision: CoordinatePrecision;
  moderationStatus: ModerationStatus;
  operationalStatus: OperationalStatus;
  visibility: VisibilityStatus;
  verificationStatus: VerificationStatus;
  sourceName: string;
  sourceUrl: string;
  provenanceNotes: string;
  isFeatured: boolean;
  featuredOrder: number;
  isMapFeatured: boolean;
}

const CHECKED_NOTE =
  'Authority and permit rules verified from DWC / Forest Department references (2026-12-12); exact live tariffs/availability must be checked directly on official portals.';

export const CAMPING_SITE_SEEDS: CampingSiteSeedInput[] = [
  {
    slug: 'horton-plains-park-campsites',
    nameEn: 'Horton Plains Designated Campsites',
    nameSi: 'හෝටන් තැන්න නිල කඳවුරු ස්ථාන',
    areaEn: 'Horton Plains National Park',
    areaSi: 'හෝටන් තැන්න ජාතික වනෝද්‍යානය',
    districtEn: 'Nuwara Eliya',
    districtSi: 'නුවරඑළිය',
    shortDescEn:
      'Official DWC-designated highland campsites inside Horton Plains National Park; advance permit and self-sufficient cold-weather gear required.',
    shortDescSi:
      'හෝටන් තැන්න ජාතික වනෝද්‍යානය තුළ වනජීවී දෙපාර්තමේන්තුව විසින් අනුමත නිල කඳවුරු භූමි; පූර්ව බලපත්‍ර අනිවාර්ය වේ.',
    campingCategory: CampingCategory.GOVERNMENT_NATIONAL_PARK,
    authorityName: 'Department of Wildlife Conservation (DWC)',
    permitRequired: true,
    permitSummaryEn:
      'Advance DWC reservation and park entry permits required via dwc.gov.lk / head office.',
    permitSummarySi: 'dwc.gov.lk හෝ ප්‍රධාන කාර්යාලය හරහා පූර්ව වනජීවී බලපත්‍ර අවශ්‍ය වේ.',
    priceAmount: null,
    priceCurrency: null,
    priceNoteEn: 'Price not verified — check official DWC domestic/foreign tariff.',
    priceNoteSi: 'මිල සත්‍යාපනය කර නැත — නිල DWC ගාස්තු පරීක්ෂා කරන්න.',
    facilities: ['Official DWC zone', 'DWC tracker assigned', 'No electricity'],
    latitude: 6.8096,
    longitude: 80.8023,
    suppressExactCoords: true,
    coordinatePrecision: CoordinatePrecision.APPROXIMATE,
    moderationStatus: ModerationStatus.APPROVED,
    operationalStatus: OperationalStatus.ACTIVE,
    visibility: VisibilityStatus.PUBLIC,
    verificationStatus: VerificationStatus.OFFICIALLY_VERIFIED,
    sourceName: 'Department of Wildlife Conservation (DWC)',
    sourceUrl: 'https://www.dwc.gov.lk',
    provenanceNotes: CHECKED_NOTE,
    isFeatured: true,
    featuredOrder: 1,
    isMapFeatured: true,
  },
  {
    slug: 'yala-kosgasmankada-campsite',
    nameEn: 'Yala Block I — Kosgasmankada Campsite',
    nameSi: 'යාල 1 කලාපය — කොස්ගස්මංකඩ කඳවුරු භූමිය',
    areaEn: 'Yala National Park (Block I)',
    areaSi: 'යාල ජාතික වනෝද්‍යානය (1 කලාපය)',
    districtEn: 'Hambantota',
    districtSi: 'හම්බන්තොට',
    shortDescEn:
      'Official DWC riverine campsite shaded by kumbuk trees near the Menik Ganga; mandatory wildlife tracker and group capacity limits apply.',
    shortDescSi:
      'මැණික් ගඟ අසල වනජීවී දෙපාර්තමේන්තුවේ නිල කඳවුරු භූමිය; වනජීවී මඟපෙන්වන්නෙකු සහ කණ්ඩායම් සීමා අදාළ වේ.',
    campingCategory: CampingCategory.GOVERNMENT_NATIONAL_PARK,
    authorityName: 'Department of Wildlife Conservation (DWC)',
    permitRequired: true,
    permitSummaryEn:
      'DWC campsite booking & park permits required; max occupancy capped per DWC rules.',
    permitSummarySi: 'DWC කඳවුරු වෙන්කිරීම් සහ වනෝද්‍යාන බලපත්‍ර අවශ්‍ය වේ.',
    priceAmount: null,
    priceCurrency: null,
    priceNoteEn: 'Price not verified — check official DWC reservation portal.',
    priceNoteSi: 'මිල සත්‍යාපනය කර නැත — නිල DWC වෙබ් අඩවියෙන් පරීක්ෂා කරන්න.',
    facilities: ['Official DWC campsite', 'DWC wildlife tracker', 'Basic sanitation'],
    latitude: 6.3728,
    longitude: 81.5169,
    suppressExactCoords: true,
    coordinatePrecision: CoordinatePrecision.APPROXIMATE,
    moderationStatus: ModerationStatus.APPROVED,
    operationalStatus: OperationalStatus.ACTIVE,
    visibility: VisibilityStatus.PUBLIC,
    verificationStatus: VerificationStatus.OFFICIALLY_VERIFIED,
    sourceName: 'Department of Wildlife Conservation (DWC)',
    sourceUrl: 'https://www.dwc.gov.lk',
    provenanceNotes: CHECKED_NOTE,
    isFeatured: true,
    featuredOrder: 2,
    isMapFeatured: true,
  },
  {
    slug: 'udawalawe-pransadara-campsite',
    nameEn: 'Udawalawe — Pransadara Campsite',
    nameSi: 'උඩවලව — ප්‍රාන්සදර කඳවුරු භූමිය',
    areaEn: 'Udawalawe National Park',
    areaSi: 'උඩවලව ජාතික වනෝද්‍යානය',
    districtEn: 'Ratnapura / Monaragala',
    districtSi: 'රත්නපුර / මොණරාගල',
    shortDescEn:
      'Official DWC campsite inside Udawalawe National Park; campers must bring self-sufficient tent gear, water, and provisions.',
    shortDescSi: 'උඩවලව ජාතික වනෝද්‍යානය තුළ පිහිටි නිල DWC කඳවුරු භූමිය; කූඩාරම් සහ ආහාර රැගෙන යා යුතුය.',
    campingCategory: CampingCategory.GOVERNMENT_NATIONAL_PARK,
    authorityName: 'Department of Wildlife Conservation (DWC)',
    permitRequired: true,
    permitSummaryEn: 'Advance DWC permit & wildlife tracker accompaniment mandatory.',
    permitSummarySi: 'පූර්ව DWC අවසරය සහ වනජීවී මඟපෙන්වන්නෙකු අනිවාර්ය වේ.',
    priceAmount: null,
    priceCurrency: null,
    priceNoteEn: 'Price not verified — check official DWC reservation portal.',
    priceNoteSi: 'මිල සත්‍යාපනය කර නැත — නිල DWC වෙබ් අඩවියෙන් පරීක්ෂා කරන්න.',
    facilities: ['Official DWC campsite', 'DWC tracker assigned', 'Self-sufficient gear'],
    latitude: 6.4746,
    longitude: 80.8987,
    suppressExactCoords: true,
    coordinatePrecision: CoordinatePrecision.APPROXIMATE,
    moderationStatus: ModerationStatus.APPROVED,
    operationalStatus: OperationalStatus.ACTIVE,
    visibility: VisibilityStatus.PUBLIC,
    verificationStatus: VerificationStatus.OFFICIALLY_VERIFIED,
    sourceName: 'Department of Wildlife Conservation (DWC)',
    sourceUrl: 'https://www.dwc.gov.lk',
    provenanceNotes: CHECKED_NOTE,
    isFeatured: true,
    featuredOrder: 3,
    isMapFeatured: true,
  },
  {
    slug: 'knuckles-conservation-camping-zones',
    nameEn: 'Knuckles Conservation Designated Zones',
    nameSi: 'නකල්ස් සංරක්ෂිත වනාන්තර කඳවුරු කලාප',
    areaEn: 'Knuckles Conservation Forest',
    areaSi: 'නකල්ස් සංරක්ෂිත වනාන්තරය',
    districtEn: 'Matale / Kandy',
    districtSi: 'මාතලේ / මහනුවර',
    shortDescEn:
      'Regulated UNESCO forest reserve where overnight camping is restricted to designated zones with Forest Department permits and a registered guide.',
    shortDescSi:
      'වන සංරක්ෂණ බලපත්‍ර සහ ලියාපදිංචි මඟපෙන්වන්නෙකු සමඟ නම් කළ කලාපවල පමණක් කඳවුරු බැඳිය හැකි සංරක්ෂිත වනාන්තරය.',
    campingCategory: CampingCategory.GOVERNMENT_NATIONAL_PARK,
    authorityName: 'Department of Forest Conservation',
    permitRequired: true,
    permitSummaryEn:
      'Written Forest Department permit (Deanston / regional office) and certified local guide mandatory; open fires banned.',
    permitSummarySi: 'වන සංරක්ෂණ දෙපාර්තමේන්තු ලිඛිත අවසරය සහ ලියාපදිංචි මඟපෙන්වන්නෙකු අනිවාර්ය වේ.',
    priceAmount: null,
    priceCurrency: null,
    priceNoteEn: 'Price not verified — check directly with Department of Forest Conservation.',
    priceNoteSi: 'මිල සත්‍යාපනය කර නැත — වන සංරක්ෂණ දෙපාර්තමේන්තුවෙන් විමසන්න.',
    facilities: ['Forest Dept. permit zone', 'Mandatory local guide', 'Open fires prohibited'],
    latitude: 7.4525,
    longitude: 80.7805,
    suppressExactCoords: true,
    coordinatePrecision: CoordinatePrecision.APPROXIMATE,
    moderationStatus: ModerationStatus.APPROVED,
    operationalStatus: OperationalStatus.ACTIVE,
    visibility: VisibilityStatus.PUBLIC,
    verificationStatus: VerificationStatus.OFFICIALLY_VERIFIED,
    sourceName: 'Department of Forest Conservation',
    sourceUrl: 'https://whc.unesco.org/en/list/1203/',
    provenanceNotes: CHECKED_NOTE,
    isFeatured: true,
    featuredOrder: 4,
    isMapFeatured: true,
  },
  {
    slug: 'wilpattu-park-campsites',
    nameEn: 'Wilpattu National Park Campsites',
    nameSi: 'විල්පත්තු ජාතික වනෝද්‍යාන කඳවුරු',
    areaEn: 'Wilpattu National Park',
    areaSi: 'විල්පත්තු ජාතික වනෝද්‍යානය',
    districtEn: 'Anuradhapura / Puttalam',
    districtSi: 'අනුරාධපුර / පුත්තලම',
    shortDescEn:
      'Designated DWC wilderness campsites within Sri Lanka’s largest national park; advance reservations via DWC eServices required.',
    shortDescSi: 'ශ්‍රී ලංකාවේ විශාලතම ජාතික වනෝද්‍යානය තුළ වනජීවී දෙපාර්තමේන්තුව විසින් අනුමත කඳවුරු ස්ථාන.',
    campingCategory: CampingCategory.GOVERNMENT_NATIONAL_PARK,
    authorityName: 'Department of Wildlife Conservation (DWC)',
    permitRequired: true,
    permitSummaryEn: 'Advance reservation via dwc.lankagate.gov.lk / DWC Head Office required.',
    permitSummarySi: 'dwc.lankagate.gov.lk හෝ DWC කාර්යාලය හරහා පූර්ව වෙන්කිරීම අවශ්‍ය වේ.',
    priceAmount: null,
    priceCurrency: null,
    priceNoteEn: 'Price not verified — check official DWC reservation portal.',
    priceNoteSi: 'මිල සත්‍යාපනය කර නැත — නිල DWC වෙබ් අඩවියෙන් පරීක්ෂා කරන්න.',
    facilities: ['Official DWC campsite', 'DWC tracker required', 'Max 3 consecutive nights'],
    latitude: 8.459,
    longitude: 80.025,
    suppressExactCoords: true,
    coordinatePrecision: CoordinatePrecision.APPROXIMATE,
    moderationStatus: ModerationStatus.APPROVED,
    operationalStatus: OperationalStatus.ACTIVE,
    visibility: VisibilityStatus.PUBLIC,
    verificationStatus: VerificationStatus.OFFICIALLY_VERIFIED,
    sourceName: 'Department of Wildlife Conservation (DWC)',
    sourceUrl: 'https://dwc.lankagate.gov.lk',
    provenanceNotes: CHECKED_NOTE,
    isFeatured: false,
    featuredOrder: 5,
    isMapFeatured: true,
  },
  {
    slug: 'kumana-park-campsites',
    nameEn: 'Kumana National Park Campsites',
    nameSi: 'කුමන ජාතික වනෝද්‍යාන කඳවුරු',
    areaEn: 'Kumana (Yala East) National Park',
    areaSi: 'කුමන ජාතික වනෝද්‍යානය',
    districtEn: 'Ampara',
    districtSi: 'අම්පාර',
    shortDescEn:
      'Designated DWC coastal wetland & mangrove park campsites managed under strict Wildlife Department entry and tracker rules.',
    shortDescSi: 'නැගෙනහිර වෙරළබඩ තෙත්බිම් කලාපයේ වනජීවී දෙපාර්තමේන්තු නීති යටතේ ක්‍රියාත්මක නිල කඳවුරු භූමි.',
    campingCategory: CampingCategory.GOVERNMENT_NATIONAL_PARK,
    authorityName: 'Department of Wildlife Conservation (DWC)',
    permitRequired: true,
    permitSummaryEn: 'Advance DWC permit & wildlife tracker accompaniment required.',
    permitSummarySi: 'පූර්ව DWC බලපත්‍ර සහ වනජීවී මඟපෙන්වන්නෙකු අවශ්‍ය වේ.',
    priceAmount: null,
    priceCurrency: null,
    priceNoteEn: 'Price not verified — check official DWC portal.',
    priceNoteSi: 'මිල සත්‍යාපනය කර නැත — නිල DWC වෙබ් අඩවියෙන් පරීක්ෂා කරන්න.',
    facilities: ['Official DWC campsite', 'Wetland bird sanctuary', 'Self-sufficient supplies'],
    latitude: 6.572,
    longitude: 81.701,
    suppressExactCoords: true,
    coordinatePrecision: CoordinatePrecision.APPROXIMATE,
    moderationStatus: ModerationStatus.APPROVED,
    operationalStatus: OperationalStatus.ACTIVE,
    visibility: VisibilityStatus.PUBLIC,
    verificationStatus: VerificationStatus.OFFICIALLY_VERIFIED,
    sourceName: 'Department of Wildlife Conservation (DWC)',
    sourceUrl: 'https://www.dwc.gov.lk',
    provenanceNotes: CHECKED_NOTE,
    isFeatured: false,
    featuredOrder: 6,
    isMapFeatured: false,
  },
];
