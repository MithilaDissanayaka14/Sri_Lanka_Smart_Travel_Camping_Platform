import campForestWaterfallImg from '@/assets/images/camp-forest-waterfall.jpg';
import destCoastalFortImg from '@/assets/images/dest-coastal-fort.jpg';
import destHighlandViaductImg from '@/assets/images/dest-highland-viaduct.jpg';
import destRockCitadelImg from '@/assets/images/dest-rock-citadel.jpg';
import heroSriLankaMistImg from '@/assets/images/hero-sri-lanka-mist.jpg';
import type {
  CampingCategoryInfo,
  ExploreCategoryItem,
  FeaturedCampsite,
  FeaturedDestination,
  HeroChapter,
  IntelligenceModuleItem,
  MapLocationMarker,
  ResponsibleTipItem,
} from '@/features/home/types/home.types';

export const HERO_FALLBACK_IMAGE = heroSriLankaMistImg;

export const HERO_CHAPTERS: HeroChapter[] = [
  {
    id: 'overview',
    order: 1,
    title: { en: 'Sri Lanka Overview', si: 'ශ්‍රී ලංකා දසුන' },
    region: { en: 'Indian Ocean Island', si: 'ඉන්දියන් සාගරයේ දිවයින' },
    caption: {
      en: 'Golden light rising over misty emerald ridges and coastline.',
      si: 'මීදුමෙන් වැසුණු කඳු වැටි සහ වෙරළ තීරය මත රන්වන් හිරු එළිය.',
    },
  },
  {
    id: 'sigiriya',
    order: 2,
    title: { en: 'Sigiriya Citadel', si: 'සීගිරිය පර්වත බලකොටුව' },
    region: { en: 'Matale • Cultural Triangle', si: 'මාතලේ • සංස්කෘතික ත්‍රිකෝණය' },
    caption: {
      en: 'Ancient basalt monolith ascending above dense forest canopy.',
      si: 'ඝන වනාන්තරය මතින් ඉහළට නැඟෙන පෞරාණික සීගිරි පර්වතය.',
    },
  },
  {
    id: 'ella',
    order: 3,
    title: { en: 'Ella & Nine Arch Bridge', si: 'ඇල්ල සහ ආරුක්කු නවයේ පාලම' },
    region: { en: 'Badulla • Hill Country', si: 'බදුල්ල • කඳුකරය' },
    caption: {
      en: 'Iconic stone viaduct winding through highland tea valleys.',
      si: 'තේ වතු සහ කඳුකර මීදුම අතරින් දිවෙන ඓතිහාසික ගල් පාලම.',
    },
  },
  {
    id: 'horton-plains',
    order: 4,
    title: { en: 'Horton Plains', si: 'හෝටන් තැන්න' },
    region: { en: 'Nuwara Eliya • Montane Plateau', si: 'නුවරඑළිය • කඳුකර තැනිතලාව' },
    caption: {
      en: 'Cloud-forest grasslands meeting the dramatic World’s End drop.',
      si: 'වලාකුළු වනාන්තර හා ලෝකාන්තය හමුවන ඉහළ තැනිතලාව.',
    },
  },
  {
    id: 'forest-camp',
    order: 5,
    title: { en: 'Highland Forest & Camp', si: 'වනාන්තර සහ කඳවුරු නැවතුම' },
    region: { en: 'Cascading Falls & Eco Camps', si: 'දියඇලි සහ පරිසර හිතකාමී කඳවුරු' },
    caption: {
      en: 'Gentle highland streams, lantern glow, and leave-no-trace camping.',
      si: 'සිසිල් දියඇලි අසල පරිසර හිතකාමී රාත්‍රී කඳවුරු අත්දැකීම.',
    },
  },
];

export const FEATURED_MAP_MARKERS: MapLocationMarker[] = [
  {
    id: 'sigiriya',
    slug: 'sigiriya',
    name: { en: 'Sigiriya', si: 'සීගිරිය' },
    district: { en: 'Matale', si: 'මාතලේ' },
    category: 'attraction',
    latitude: 7.957,
    longitude: 80.7603,
    shortDescription: {
      en: '5th-century rock citadel surrounded by water gardens and forest.',
      si: 'ජල උද්‍යාන සහ වනාන්තරයෙන් වට වූ 5 වන සියවසේ පර්වත බලකොටුව.',
    },
    visitingGuidance: {
      en: 'Suggested visit: Early morning for cooler ascent.',
      si: 'සුදුසු වේලාව: සිසිල් කාලගුණය සඳහා උදෑසන.',
    },
    verification: 'curated_preview',
    image: destRockCitadelImg,
    imageAlt: {
      en: 'Granite rock citadel rising above forest canopy at sunrise',
      si: 'වනාන්තරය මතින් නැඟෙන පර්වත බලකොටුව',
    },
  },
  {
    id: 'ella',
    slug: 'ella',
    name: { en: 'Ella', si: 'ඇල්ල' },
    district: { en: 'Badulla', si: 'බදුල්ල' },
    category: 'destination',
    latitude: 6.8667,
    longitude: 81.0466,
    shortDescription: {
      en: 'Hill-country town known for ridge hikes, waterfalls, and scenic rail access.',
      si: 'කඳු නැගීම්, දියඇලි සහ දුම්රිය ගමන් සඳහා ප්‍රසිද්ධ කඳුකර නගරය.',
    },
    visitingGuidance: {
      en: 'Suggested stay: 2–3 days for ridge trails and nearby cascades.',
      si: 'සුදුසු කාලය: කඳු මංපෙත් සඳහා දින 2–3ක්.',
    },
    verification: 'curated_preview',
    image: destHighlandViaductImg,
    imageAlt: {
      en: 'Sri Lankan hill country landscape with viaduct and misty forest ridges',
      si: 'ඇල්ල කඳුකර වනාන්තර දසුන',
    },
  },
  {
    id: 'nine-arch-bridge',
    slug: 'nine-arch-bridge',
    name: { en: 'Nine Arch Bridge', si: 'ආරුක්කු නවයේ පාලම' },
    district: { en: 'Badulla', si: 'බදුල්ල' },
    category: 'attraction',
    latitude: 6.8768,
    longitude: 81.0608,
    shortDescription: {
      en: 'Historic stone railway viaduct set inside lush jungle slopes near Ella.',
      si: 'ඇල්ල ආසන්නයේ හරිත වනාන්තර මැද පිහිටි ඓතිහාසික ගල් දුම්රිය පාලම.',
    },
    verification: 'curated_preview',
    image: destHighlandViaductImg,
    imageAlt: {
      en: 'Stone nine-arch railway bridge framed by hill-country jungle',
      si: 'ආරුක්කු නවයේ ගල් දුම්රිය පාලම',
    },
  },
  {
    id: 'mirissa',
    slug: 'mirissa',
    name: { en: 'Mirissa', si: 'මිරිස්ස' },
    district: { en: 'Matara', si: 'මාතර' },
    category: 'destination',
    latitude: 5.9483,
    longitude: 80.4716,
    shortDescription: {
      en: 'Southern crescent bay with palm headlands and coastal viewpoints.',
      si: 'තල් ගස් සහ වෙරළ දර්ශන සහිත දකුණු වෙරළ තීරය.',
    },
    verification: 'curated_preview',
    image: destCoastalFortImg,
    imageAlt: {
      en: 'Southern Sri Lankan coastline at golden hour',
      si: 'දකුණු වෙරළ තීරයේ සැන්දෑ දසුන',
    },
  },
  {
    id: 'galle-fort',
    slug: 'galle-fort',
    name: { en: 'Galle Fort', si: 'ගාල්ල කොටුව' },
    district: { en: 'Galle', si: 'ගාල්ල' },
    category: 'attraction',
    latitude: 6.0269,
    longitude: 80.217,
    shortDescription: {
      en: 'Fortified coastal heritage quarter overlooking the Indian Ocean.',
      si: 'ඉන්දියන් සාගරයට මුහුණලා පිහිටි ඓතිහාසික වෙරළ කොටුව.',
    },
    visitingGuidance: {
      en: 'Suggested visit: Late afternoon along the western ramparts.',
      si: 'සුදුසු වේලාව: සවස් යාමයේ කොටු පවුර මත ඇවිදීම.',
    },
    verification: 'curated_preview',
    image: destCoastalFortImg,
    imageAlt: {
      en: 'Coastal stone fort ramparts overlooking ocean waves at sunset',
      si: 'ගාල්ල කොටු පවුර සහ මුහුදු වෙරළ',
    },
  },
  {
    id: 'horton-plains',
    slug: 'horton-plains',
    name: { en: 'Horton Plains', si: 'හෝටන් තැන්න' },
    district: { en: 'Nuwara Eliya', si: 'නුවරඑළිය' },
    category: 'camping',
    latitude: 6.8096,
    longitude: 80.8023,
    shortDescription: {
      en: 'Montane plateau and national park; designated campsites require DWC permits.',
      si: 'ජාතික වනෝද්‍යාන තැනිතලාව; නිල කඳවුරු සඳහා වනජීවී දෙපාර්තමේන්තු බලපත්‍ර අවශ්‍ය වේ.',
    },
    visitingGuidance: {
      en: 'Suggested start: Dawn entry before plateau mist thickens.',
      si: 'සුදුසු වේලාව: මීදුම වැඩිවීමට පෙර අලුයම.',
    },
    verification: 'permission_required',
    image: heroSriLankaMistImg,
    imageAlt: {
      en: 'Misty central Sri Lankan highland plateau at dawn',
      si: 'අලුයම මීදුමෙන් වැසුණු හෝටන් තැන්න කඳුකරය',
    },
  },
  {
    id: 'adams-peak',
    slug: 'adams-peak',
    name: { en: "Adam's Peak (Sri Pada)", si: 'ශ්‍රී පාදය' },
    district: { en: 'Ratnapura', si: 'රත්නපුර' },
    category: 'attraction',
    latitude: 6.8096,
    longitude: 80.4994,
    shortDescription: {
      en: 'Sacred mountain summit trail with seasonal pilgrimage ascent routes.',
      si: 'වන්දනා සමයේදී නැගිය හැකි පූජනීය කඳු මුදුන.',
    },
    verification: 'curated_preview',
    image: heroSriLankaMistImg,
    imageAlt: {
      en: 'Mountain ridge above misty tropical forest',
      si: 'මීදුමට ඉහළින් පිහිටි කඳු මුදුන',
    },
  },
  {
    id: 'yala-national-park',
    slug: 'yala-national-park',
    name: { en: 'Yala National Park', si: 'යාල ජාතික වනෝද්‍යානය' },
    district: { en: 'Hambantota', si: 'හම්බන්තොට' },
    category: 'camping',
    latitude: 6.3728,
    longitude: 81.5169,
    shortDescription: {
      en: 'Dry-zone wildlife reserve with permit-controlled park bungalows and camp zones.',
      si: 'නිල බලපත්‍ර සහිත කඳවුරු කලාප ඇති වියළි කලාපීය වනජීවී රක්ෂිතය.',
    },
    verification: 'permission_required',
    image: campForestWaterfallImg,
    imageAlt: {
      en: 'Eco-friendly nature campsite preview',
      si: 'පරිසර හිතකාමී කඳවුරු භූමියක්',
    },
  },
  {
    id: 'trincomalee',
    slug: 'trincomalee',
    name: { en: 'Trincomalee', si: 'ත්‍රිකුණාමලය' },
    district: { en: 'Trincomalee', si: 'ත්‍රිකුණාමලය' },
    category: 'destination',
    latitude: 8.5874,
    longitude: 81.2152,
    shortDescription: {
      en: 'Natural deep-water harbour and calm eastern sandy bays.',
      si: 'ස්වභාවික වරාය සහ සන්සුන් නැගෙනහිර වෙරළ තීරය.',
    },
    verification: 'curated_preview',
    image: destCoastalFortImg,
    imageAlt: {
      en: 'Tropical turquoise bay and coastal headland',
      si: 'නැගෙනහිර වෙරළ තීරය',
    },
  },
  {
    id: 'arugam-bay',
    slug: 'arugam-bay',
    name: { en: 'Arugam Bay', si: 'ආරුගම්බේ' },
    district: { en: 'Ampara', si: 'අම්පාර' },
    category: 'destination',
    latitude: 6.8402,
    longitude: 81.8368,
    shortDescription: {
      en: 'East-coast surf point and lagoon gateway with seasonal coastal conditions.',
      si: 'නැගෙනහිර වෙරළේ සර්ෆින් සහ කලපු පරිසරය.',
    },
    verification: 'curated_preview',
    image: destCoastalFortImg,
    imageAlt: {
      en: 'Eastern coastline waves and palm-lined shore',
      si: 'ආරුගම්බේ වෙරළ තීරය',
    },
  },
  {
    id: 'nuwara-eliya',
    slug: 'nuwara-eliya',
    name: { en: 'Nuwara Eliya', si: 'නුවරඑළිය' },
    district: { en: 'Nuwara Eliya', si: 'නුවරඑළිය' },
    category: 'destination',
    latitude: 6.9497,
    longitude: 80.7891,
    shortDescription: {
      en: 'Cool highland basin surrounded by tea estates and mountain waterfalls.',
      si: 'තේ වතු සහ කඳුකර දියඇලි වලින් වට වූ සිසිල් නගරය.',
    },
    verification: 'curated_preview',
    image: heroSriLankaMistImg,
    imageAlt: {
      en: 'Misty highland tea ridges around Nuwara Eliya',
      si: 'නුවරඑළිය කඳුකර දසුන',
    },
  },
  {
    id: 'knuckles',
    slug: 'knuckles',
    name: { en: 'Knuckles Range', si: 'නකල්ස් කඳුවැටිය' },
    district: { en: 'Matale / Kandy', si: 'මාතලේ / මහනුවර' },
    category: 'camping',
    latitude: 7.4525,
    longitude: 80.7805,
    shortDescription: {
      en: 'UNESCO conservation forest; overnight camping requires Forest Department clearance.',
      si: 'යුනෙස්කෝ සංරක්ෂිත වනාන්තරය; රාත්‍රී කඳවුරු සඳහා වන සංරක්ෂණ අනුමැතිය අවශ්‍යයි.',
    },
    verification: 'permission_required',
    image: campForestWaterfallImg,
    imageAlt: {
      en: 'Montane forest clearing beside a mountain stream',
      si: 'නකල්ස් කඳුකර වනාන්තර කඳවුර',
    },
  },
  {
    id: 'hiriketiya',
    slug: 'hiriketiya',
    name: { en: 'Hiriketiya', si: 'හිරිකැටිය' },
    district: { en: 'Matara', si: 'මාතර' },
    category: 'destination',
    latitude: 5.9636,
    longitude: 80.7069,
    shortDescription: {
      en: 'Sheltered horseshoe cove favoured for gentle swell and coastal cafes.',
      si: 'වක්‍රාකාර බොක්ක සහ සන්සුන් මුහුදු රළ සහිත වෙරළ තීරය.',
    },
    verification: 'curated_preview',
    image: destCoastalFortImg,
    imageAlt: {
      en: 'Sheltered southern Sri Lankan coastal bay',
      si: 'හිරිකැටිය වෙරළ තීරය',
    },
  },
  {
    id: 'unawatuna',
    slug: 'unawatuna',
    name: { en: 'Unawatuna', si: 'උණවටුන' },
    district: { en: 'Galle', si: 'ගාල්ල' },
    category: 'destination',
    latitude: 6.0099,
    longitude: 80.2496,
    shortDescription: {
      en: 'Reef-protected southern beach minutes from historic Galle Fort.',
      si: 'ගාල්ල කොටුවට ආසන්න කොරල්පරයෙන් ආරක්ෂිත වෙරළ තීරය.',
    },
    verification: 'curated_preview',
    image: destCoastalFortImg,
    imageAlt: {
      en: 'Turquoise water along the southern coast',
      si: 'උණවටුන වෙරළ දසුන',
    },
  },
  {
    id: 'ambuluwawa',
    slug: 'ambuluwawa',
    name: { en: 'Ambuluwawa', si: 'අම්බුළුවාව' },
    district: { en: 'Gampola (Kandy)', si: 'ගම්පොළ (මහනුවර)' },
    category: 'attraction',
    latitude: 7.1636,
    longitude: 80.5469,
    shortDescription: {
      en: 'Biodiversity hill complex and panoramic spiral tower overlooking central valleys.',
      si: 'මධ්‍යම නිම්න දැකගත හැකි ජෛව විවිධත්ව කඳු මුදුන සහ කුළුණ.',
    },
    verification: 'community_reported',
    image: heroSriLankaMistImg,
    imageAlt: {
      en: 'Panoramic central Sri Lankan hills in morning mist',
      si: 'මධ්‍යම කඳුකරයේ පුළුල් දසුන',
    },
  },
];

export const EXPLORE_CATEGORIES: ExploreCategoryItem[] = [
  {
    id: 'destinations',
    title: { en: 'Destinations', si: 'ගමනාන්ත' },
    description: {
      en: 'Regions, hill towns, and coastal bases across the island.',
      si: 'දිවයින පුරා නගර, කඳුකර හා වෙරළ ගමනාන්ත.',
    },
    to: '/explore',
    iconName: 'compass',
  },
  {
    id: 'camping',
    title: { en: 'Camping Sites', si: 'කඳවුරු ස්ථාන' },
    description: {
      en: 'Permit rules, site types, and safety-aware camp zones.',
      si: 'අවසර නීති, කඳවුරු වර්ග සහ ආරක්ෂිත කලාප.',
    },
    to: '/camping',
    iconName: 'tent',
  },
  {
    id: 'attractions',
    title: { en: 'Tourist Attractions', si: 'සංචාරක ආකර්ෂණ' },
    description: {
      en: 'Heritage citadels, viewpoints, waterfalls, and landmarks.',
      si: 'ඓතිහාසික ස්ථාන, දර්ශන ස්ථාන සහ දියඇලි.',
    },
    to: '/explore?category=attraction',
    iconName: 'landmark',
  },
  {
    id: 'scenic-routes',
    title: { en: 'Scenic Routes', si: 'සුන්දර මාර්ග' },
    description: {
      en: 'Highland drives, coastal loops, and vehicle suitability.',
      si: 'කඳුකර සහ වෙරළබඩ සුන්දර ගමන් මාර්ග.',
    },
    to: '/routes',
    iconName: 'route',
  },
  {
    id: 'public-transport',
    title: { en: 'Public Transport', si: 'පොදු ප්‍රවාහනය' },
    description: {
      en: 'Rail corridors and intercity bus journey context.',
      si: 'දුම්රිය සහ අන්තර් නගර බස් ගමන් තොරතුරු.',
    },
    to: '/transport',
    iconName: 'train',
  },
  {
    id: 'essential-services',
    title: { en: 'Essential Services', si: 'අත්‍යවශ්‍ය සේවා' },
    description: {
      en: 'Fuel stops, hospitals, and roadside support on the map.',
      si: 'ඉන්ධන පිරවුම්හල්, රෝහල් සහ මාර්ග සහාය ස්ථාන.',
    },
    to: '/map?filter=services',
    iconName: 'wrench',
  },
];

export const FEATURED_DESTINATIONS: FeaturedDestination[] = [
  {
    id: 'dest-sigiriya',
    slug: 'sigiriya',
    name: { en: 'Sigiriya Rock Fortress', si: 'සීගිරිය පර්වත බලකොටුව' },
    district: { en: 'Matale District', si: 'මාතලේ දිස්ත්‍රික්කය' },
    summary: {
      en: 'Ancient royal rock citadel rising above forested plains with landscaped water gardens.',
      si: 'ජල උද්‍යාන සහ වනාන්තර මැද ඉහළට නැඟෙන පෞරාණික රාජකීය පර්වත බලකොටුව.',
    },
    verification: 'curated_preview',
    image: destRockCitadelImg,
    imageAlt: {
      en: 'Sigiriya-inspired basalt monolith rising out of tropical jungle at golden hour',
      si: 'සීගිරිය පර්වත බලකොටුව සහ හරිත වනාන්තරය',
    },
    to: '/explore?place=sigiriya',
  },
  {
    id: 'dest-ella',
    slug: 'ella',
    name: { en: 'Ella & Nine Arch Bridge', si: 'ඇල්ල සහ ආරුක්කු නවයේ පාලම' },
    district: { en: 'Badulla District', si: 'බදුල්ල දිස්ත්‍රික්කය' },
    summary: {
      en: 'Tea-covered valleys, hill-crest viewpoints, and the iconic stone railway viaduct.',
      si: 'තේ වතු, කඳු මුදුන් සහ ඓතිහාසික ගල් දුම්රිය පාලම පිහිටි ප්‍රදේශය.',
    },
    verification: 'curated_preview',
    image: destHighlandViaductImg,
    imageAlt: {
      en: 'Stone nine-arch railway viaduct framed by Sri Lankan hill-country forest',
      si: 'ඇල්ල ආරුක්කු නවයේ පාලම සහ මීදුම',
    },
    to: '/explore?place=ella',
  },
  {
    id: 'dest-horton',
    slug: 'horton-plains',
    name: { en: 'Horton Plains National Park', si: 'හෝටන් තැන්න ජාතික වනෝද්‍යානය' },
    district: { en: 'Nuwara Eliya District', si: 'නුවරඑළිය දිස්ත්‍රික්කය' },
    summary: {
      en: 'Cloud-forest plateau trails leading to World’s End and Baker’s Falls.',
      si: 'ලෝකාන්තය සහ බේකර්ස් ඇල්ල වෙත දිවෙන කඳුකර වනාන්තර මංපෙත්.',
    },
    verification: 'permission_required',
    image: heroSriLankaMistImg,
    imageAlt: {
      en: 'Golden morning mist drifting across Sri Lankan central highland ridges',
      si: 'මීදුමෙන් වැසුණු හෝටන් තැන්න කඳුකරය',
    },
    to: '/explore?place=horton-plains',
  },
  {
    id: 'dest-galle',
    slug: 'galle-fort',
    name: { en: 'Galle Fort & South Coast', si: 'ගාල්ල කොටුව සහ දකුණු වෙරළ' },
    district: { en: 'Galle District', si: 'ගාල්ල දිස්ත්‍රික්කය' },
    summary: {
      en: 'Walkable historic ramparts, lighthouse lanes, and nearby southern surf coves.',
      si: 'ඓතිහාසික කොටු පවුර, ප්‍රදීපාගාරය සහ දකුණු වෙරළ තීරය.',
    },
    verification: 'curated_preview',
    image: destCoastalFortImg,
    imageAlt: {
      en: 'Coastal stone fort ramparts and lighthouse overlooking the Indian Ocean',
      si: 'ගාල්ල කොටු පවුර සහ මුහුදු වෙරළ',
    },
    to: '/explore?place=galle-fort',
  },
];

export const CAMPING_CATEGORIES: CampingCategoryInfo[] = [
  {
    id: 'free',
    title: { en: 'Free Camping', si: 'නොමිලේ කඳවුරු' },
    constraintNote: {
      en: 'Only listed where legal permission is verified. Unverified sites are never marked free.',
      si: 'නීතිමය අවසරය තහවුරු කළ ස්ථාන පමණක්. සත්‍යාපනය නොකළ ස්ථාන මෙසේ නොදැක්වේ.',
    },
  },
  {
    id: 'paid',
    title: { en: 'Paid Camping', si: 'ගෙවීම් සහිත කඳවුරු' },
    constraintNote: {
      en: 'Commercial grounds showing verified tariffs or clearly flagged unverified pricing.',
      si: 'තහවුරු කළ ගාස්තු හෝ සත්‍යාපනය අවශ්‍ය ගාස්තු සමඟ දැක්වේ.',
    },
  },
  {
    id: 'government',
    title: { en: 'Government / National Park', si: 'රජයේ / ජාතික වනෝද්‍යාන' },
    constraintNote: {
      en: 'Managed by DWC or Forest Department; advance permits and park rules apply.',
      si: 'වනජීවී හෝ වන සංරක්ෂණ දෙපාර්තමේන්තු බලපත්‍ර සහ නීති අදාළ වේ.',
    },
  },
  {
    id: 'private',
    title: { en: 'Private Camping', si: 'පෞද්ගලික ඉඩම් කඳවුරු' },
    constraintNote: {
      en: 'Authorized private estates and eco-properties; owner permission required.',
      si: 'ඉඩම් හිමි අවසරය මත ක්‍රියාත්මක පෞද්ගලික පරිසර කඳවුරු.',
    },
  },
];

export const FEATURED_CAMPSITES: FeaturedCampsite[] = [
  {
    id: 'camp-horton',
    slug: 'horton-plains-campsite',
    name: { en: 'Horton Plains Park Campsites', si: 'හෝටන් තැන්න වනෝද්‍යාන කඳවුරු' },
    areaAndDistrict: {
      en: 'Ohiya / Nuwara Eliya District',
      si: 'ඔහිය / නුවරඑළිය දිස්ත්‍රික්කය',
    },
    category: 'government',
    feeLabel: {
      en: 'Price not verified (DWC permit tariff applies)',
      si: 'මිල සත්‍යාපනය කර නැත (DWC බලපත්‍ර ගාස්තු අදාළ වේ)',
    },
    status: 'permission_required',
    facilities: [
      { en: 'Official permit zone', si: 'නිල බලපත්‍ර කලාපය' },
      { en: 'Cold-weather gear needed', si: 'ශීත කාලගුණ උපකරණ අවශ්‍යයි' },
    ],
    image: heroSriLankaMistImg,
    imageAlt: {
      en: 'Misty montane grassland ridges around Horton Plains',
      si: 'හෝටන් තැන්න කඳුකර තැනිතලාව',
    },
    to: '/camping?site=horton-plains-campsite',
  },
  {
    id: 'camp-knuckles',
    slug: 'knuckles-ridge-camp',
    name: { en: 'Knuckles Conservation Zone', si: 'නකල්ස් සංරක්ෂණ කඳවුරු කලාපය' },
    areaAndDistrict: {
      en: 'Riverston / Matale District',
      si: 'රිවර්ස්ටන් / මාතලේ දිස්ත්‍රික්කය',
    },
    category: 'government',
    feeLabel: {
      en: 'Price not verified (Forest Dept. permit required)',
      si: 'මිල සත්‍යාපනය කර නැත (වන සංරක්ෂණ බලපත්‍ර අවශ්‍යයි)',
    },
    status: 'permission_required',
    facilities: [
      { en: 'Guide recommended', si: 'මඟපෙන්වන්නෙකු නිර්දේශිතයි' },
      { en: 'Strict fire ban', si: 'ගිනි දැල්වීම තහනම්' },
    ],
    image: campForestWaterfallImg,
    imageAlt: {
      en: 'Lantern-lit eco dome tent beside a misty highland waterfall',
      si: 'වනාන්තර දියඇල්ල අසල පරිසර හිතකාමී කඳවුරක්',
    },
    to: '/camping?site=knuckles-ridge-camp',
  },
  {
    id: 'camp-ella-estate',
    slug: 'ella-highland-private-camp',
    name: { en: 'Ella Ridge Private Eco Site', si: 'ඇල්ල පෞද්ගලික පරිසර කඳවුර' },
    areaAndDistrict: { en: 'Ella / Badulla District', si: 'ඇල්ල / බදුල්ල දිස්ත්‍රික්කය' },
    category: 'private',
    feeLabel: { en: 'Price not verified', si: 'මිල සත්‍යාපනය කර නැත' },
    status: 'community_reported',
    facilities: [
      { en: 'Owner permission', si: 'හිමිකරුගේ අවසරයෙන්' },
      { en: 'Water access (reported)', si: 'ජල පහසුකම් (වාර්තාගත)' },
    ],
    image: destHighlandViaductImg,
    imageAlt: {
      en: 'Highland valley scenery near Ella',
      si: 'ඇල්ල කඳුකර නිම්න දසුන',
    },
    to: '/camping?site=ella-highland-private-camp',
  },
  {
    id: 'camp-kalpitiya',
    slug: 'kalpitiya-lagoon-camp',
    name: { en: 'Kalpitiya Coastal Campgrounds', si: 'කල්පිටිය වෙරළ කඳවුරු භූමි' },
    areaAndDistrict: {
      en: 'Kalpitiya / Puttalam District',
      si: 'කල්පිටිය / පුත්තලම දිස්ත්‍රික්කය',
    },
    category: 'paid',
    feeLabel: { en: 'Price not verified', si: 'මිල සත්‍යාපනය කර නැත' },
    status: 'verification_pending',
    facilities: [
      { en: 'Breezy coastal belt', si: 'සුළං සහිත වෙරළ තීරය' },
      { en: 'Confirm availability', si: 'ලබාගැනීමේ හැකියාව තහවුරු කරන්න' },
    ],
    image: destCoastalFortImg,
    imageAlt: {
      en: 'Golden hour coastal shoreline in Sri Lanka',
      si: 'ශ්‍රී ලංකා වෙරළ තීරයේ සැන්දෑ දසුන',
    },
    to: '/camping?site=kalpitiya-lagoon-camp',
  },
];

export const TRAVEL_INTELLIGENCE_ITEMS: IntelligenceModuleItem[] = [
  {
    id: 'intelligent-routes',
    title: { en: 'Intelligent Routes', si: 'බුද්ධිමත් මාර්ග' },
    summary: {
      en: 'Compare shortest, fastest, scenic, and vehicle-suitable routes across terrain.',
      si: 'කෙටිම, වේගවත්ම, සුන්දර සහ වාහනයට ගැළපෙන මාර්ග සසඳන්න.',
    },
    statusLabel: { en: 'Route Planner Ready', si: 'මාර්ග සැලසුම්කරු සූදානම්' },
    sourceLabel: { en: 'Mapbox Boundary', si: 'සිතියම් සේවා සීමාව' },
    to: '/routes',
    iconName: 'route',
  },
  {
    id: 'public-transport',
    title: { en: 'Public Transport', si: 'පොදු ප්‍රවාහනය' },
    summary: {
      en: 'Hill-country rail corridors and intercity bus connection planning.',
      si: 'දුම්රිය සහ අන්තර් නගර බස් සම්බන්ධතා තොරතුරු.',
    },
    statusLabel: { en: 'Schedules Pending API', si: 'කාලසටහන් API අපේක්ෂිතයි' },
    sourceLabel: { en: 'Official Feed Pending', si: 'නිල දත්ත අපේක්ෂිතයි' },
    to: '/transport',
    iconName: 'bus',
  },
  {
    id: 'road-conditions',
    title: { en: 'Road Conditions', si: 'මාර්ග තත්ත්වය' },
    summary: {
      en: 'Landslide advisories, steep pass alerts, and source-labelled community updates.',
      si: 'නායයෑම් අනතුරු ඇඟවීම් සහ ප්‍රභව සටහන් සහිත ප්‍රජා වාර්තා.',
    },
    statusLabel: { en: 'Live Feed Unavailable', si: 'සජීවී දත්ත නොමැත' },
    sourceLabel: { en: 'Source Verification Planned', si: 'ප්‍රභව සත්‍යාපනය සැලසුම්ගතයි' },
    to: '/routes',
    iconName: 'alert',
  },
  {
    id: 'weather-safety',
    title: { en: 'Weather & Safety', si: 'කාලගුණය සහ ආරක්ෂාව' },
    summary: {
      en: 'Monsoon seasonality context, highland mist advisories, and camp safety readiness.',
      si: 'මෝසම් කාලගුණ සන්දර්භය සහ කඳුකර කඳවුරු ආරක්ෂක සූදානම.',
    },
    statusLabel: { en: 'Weather API Pending', si: 'කාලගුණ API අපේක්ෂිතයි' },
    sourceLabel: { en: 'Provider Adapter Ready', si: 'සැපයුම්කරු සීමාව සූදානම්' },
    to: '/explore',
    iconName: 'cloud',
  },
  {
    id: 'network-coverage',
    title: { en: 'Network Coverage', si: 'ජාල ආවරණය' },
    summary: {
      en: 'Approximate mobile signal notes for remote trails and mountain campsites.',
      si: 'දුරස්ථ කඳු මංපෙත් සහ කඳවුරු සඳහා දළ ජංගම සංඥා තොරතුරු.',
    },
    statusLabel: { en: 'Coverage Layer Planned', si: 'ආවරණ ස්ථරය සැලසුම්ගතයි' },
    sourceLabel: { en: 'Estimated / Community', si: 'ඇස්තමේන්තු / ප්‍රජා' },
    to: '/map',
    iconName: 'signal',
  },
  {
    id: 'crowd-intelligence',
    title: { en: 'Crowd Intelligence', si: 'සංචාරක තදබද තොරතුරු' },
    summary: {
      en: 'Seasonal visiting patterns displayed only where verified or reliable trends exist.',
      si: 'විශ්වාසදායක දත්ත ඇති විට පමණක් පෙන්වන සෘතුමය සංචාරක ප්‍රවණතා.',
    },
    statusLabel: { en: 'No Live Crowd Feed', si: 'සජීවී තදබද දත්ත නැත' },
    sourceLabel: { en: 'Model Pending Data', si: 'දත්ත අපේක්ෂිතයි' },
    to: '/explore',
    iconName: 'users',
  },
];

export const RESPONSIBLE_TOURISM_TIPS: ResponsibleTipItem[] = [
  {
    id: 'wildlife-protection',
    title: { en: 'Wildlife Protection', si: 'වනජීවී ආරක්ෂාව' },
    summary: {
      en: 'Keep safe distances from elephants, leopards, and birds; never feed or block wildlife.',
      si: 'අලි ඇතුන් ඇතුළු වන සතුන්ගෙන් ආරක්ෂිත දුරක් තබා ගන්න; ආහාර නොදෙන්න.',
    },
    iconName: 'paw',
    to: '/responsible-tourism#wildlife',
  },
  {
    id: 'waste-management',
    title: { en: 'Waste Management', si: 'අපද්‍රව්‍ය කළමනාකරණය' },
    summary: {
      en: 'Carry out all plastics, wrappers, and food waste—especially in highland parks and beaches.',
      si: 'ප්ලාස්ටික් සහ ආහාර අපද්‍රව්‍ය සියල්ල ඔබ සමඟ ආපසු රැගෙන යන්න.',
    },
    iconName: 'recycle',
    to: '/responsible-tourism#waste',
  },
  {
    id: 'campfire-safety',
    title: { en: 'Campfire Safety', si: 'ගිනි ආරක්ෂාව' },
    summary: {
      en: 'Follow strict site fire bans; use portable camp stoves where permitted and avoid open flames.',
      si: 'වනාන්තරවල ගිනි තහනම් නීති පිළිපදින්න; අවසර ඇති තැන පමණක් කඳවුරු උඳුන් භාවිතා කරන්න.',
    },
    iconName: 'flame',
    to: '/responsible-tourism#campfire',
  },
  {
    id: 'leave-no-trace',
    title: { en: 'Leave No Trace', si: 'සලකුණක් නොතබන්න' },
    summary: {
      en: 'Stick to marked trails, respect protected habitats, and leave campsites cleaner than found.',
      si: 'සලකුණු කළ මංපෙත්වල පමණක් ගමන් කර සංවේදී පරිසර පද්ධති ආරක්ෂා කරන්න.',
    },
    iconName: 'footprints',
    to: '/responsible-tourism#leave-no-trace',
  },
];
