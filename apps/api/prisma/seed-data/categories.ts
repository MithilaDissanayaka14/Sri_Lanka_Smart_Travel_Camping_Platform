export interface CategorySeedInput {
  slug: string;
  nameEn: string;
  nameSi: string;
  descriptionEn: string;
  descriptionSi: string;
  iconKey: string;
  targetRoute: string;
  displayOrder: number;
}

export const CATEGORY_SEEDS: CategorySeedInput[] = [
  {
    slug: 'destinations',
    nameEn: 'Destinations',
    nameSi: 'ගමනාන්ත',
    descriptionEn: 'Regions, hill towns, and coastal bases across the island.',
    descriptionSi: 'දිවයින පුරා නගර, කඳුකර හා වෙරළ ගමනාන්ත.',
    iconKey: 'compass',
    targetRoute: '/explore',
    displayOrder: 1,
  },
  {
    slug: 'camping',
    nameEn: 'Camping Sites',
    nameSi: 'කඳවුරු ස්ථාන',
    descriptionEn: 'Permit rules, authority-managed parks, and verified camp zones.',
    descriptionSi: 'අවසර නීති, රජයේ වනෝද්‍යාන සහ සත්‍යාපිත කඳවුරු කලාප.',
    iconKey: 'tent',
    targetRoute: '/camping',
    displayOrder: 2,
  },
  {
    slug: 'attractions',
    nameEn: 'Tourist Attractions',
    nameSi: 'සංචාරක ආකර්ෂණ',
    descriptionEn: 'Heritage citadels, temples, viewpoints, and landmarks.',
    descriptionSi: 'ඓතිහාසික ස්ථාන, විහාරස්ථාන සහ දර්ශන ස්ථාන.',
    iconKey: 'landmark',
    targetRoute: '/explore?category=attraction',
    displayOrder: 3,
  },
  {
    slug: 'scenic-routes',
    nameEn: 'Scenic Routes',
    nameSi: 'සුන්දර මාර්ග',
    descriptionEn: 'Highland drives, coastal corridors, and terrain guidance.',
    descriptionSi: 'කඳුකර සහ වෙරළබඩ සුන්දර ගමන් මාර්ග.',
    iconKey: 'route',
    targetRoute: '/routes',
    displayOrder: 4,
  },
  {
    slug: 'public-transport',
    nameEn: 'Public Transport',
    nameSi: 'පොදු ප්‍රවාහනය',
    descriptionEn: 'Rail corridors and intercity bus journey planning.',
    descriptionSi: 'දුම්රිය සහ අන්තර් නගර බස් ගමන් තොරතුරු.',
    iconKey: 'train',
    targetRoute: '/transport',
    displayOrder: 5,
  },
  {
    slug: 'essential-services',
    nameEn: 'Essential Services',
    nameSi: 'අත්‍යවශ්‍ය සේවා',
    descriptionEn: 'Fuel stops, hospitals, and roadside support on the map.',
    descriptionSi: 'ඉන්ධන පිරවුම්හල්, රෝහල් සහ මාර්ග සහාය ස්ථාන.',
    iconKey: 'wrench',
    targetRoute: '/map?filter=services',
    displayOrder: 6,
  },
];

