import heroSriLankaMistImg from '@/assets/images/hero-sri-lanka-mist.jpg';
import type { CampingCategoryDefinition, HeroChapter } from '@/features/home/types/home.types';

export const HERO_PUBLIC_IMAGE = '/hero%20section.png';
export const INTRO_VIDEO_SRC = '/videos/sri-lanka-intro.mp4';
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

export const CAMPING_CATEGORY_DEFINITIONS: CampingCategoryDefinition[] = [
  {
    id: 'FREE',
    title: { en: 'Free Camping', si: 'නොමිලේ කඳවුරු' },
    constraintNote: {
      en: 'Only listed where legal permission is verified. Unverified sites are never marked free.',
      si: 'නීතිමය අවසරය තහවුරු කළ ස්ථාන පමණක්. සත්‍යාපනය නොකළ ස්ථාන මෙසේ නොදැක්වේ.',
    },
  },
  {
    id: 'PAID',
    title: { en: 'Paid Camping', si: 'ගෙවීම් සහිත කඳවුරු' },
    constraintNote: {
      en: 'Commercial grounds showing verified tariffs or clearly flagged unverified pricing.',
      si: 'තහවුරු කළ ගාස්තු හෝ සත්‍යාපනය අවශ්‍ය ගාස්තු සමඟ දැක්වේ.',
    },
  },
  {
    id: 'GOVERNMENT_NATIONAL_PARK',
    title: { en: 'Government / National Park', si: 'රජයේ / ජාතික වනෝද්‍යාන' },
    constraintNote: {
      en: 'Managed by DWC or Forest Department; advance permits and park rules apply.',
      si: 'වනජීවී හෝ වන සංරක්ෂණ දෙපාර්තමේන්තු බලපත්‍ර සහ නීති අදාළ වේ.',
    },
  },
  {
    id: 'PRIVATE',
    title: { en: 'Private Camping', si: 'පෞද්ගලික ඉඩම් කඳවුරු' },
    constraintNote: {
      en: 'Authorized private estates and eco-properties; owner permission required.',
      si: 'ඉඩම් හිමි අවසරය මත ක්‍රියාත්මක පෞද්ගලික පරිසර කඳවුරු.',
    },
  },
];
