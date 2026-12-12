import type { SupportedLanguage } from '@sl-travel/shared-types';
import type { VerificationKind } from '@/features/home/types/home.types';

export interface HomeCopy {
  brandName: string;
  brandTagline: string;
  nav: {
    home: string;
    explore: string;
    camping: string;
    routes: string;
    aiPlanner: string;
    map: string;
    searchAria: string;
    languageAria: string;
    themeAriaLight: string;
    themeAriaDark: string;
    notifications: string;
    login: string;
    register: string;
    myAccount: string;
    adminDashboard: string;
    logout: string;
    menuOpen: string;
    menuClose: string;
  };
  hero: {
    eyebrow: string;
    heading: string;
    description: string;
    primaryCta: string;
    secondaryCta: string;
    scrollHint: string;
    interactiveLabel: string;
    staticNotice: string;
  };
  quickSearch: {
    label: string;
    placeholder: string;
    nearMe: string;
    nearMeActive: string;
    nearMeUnavailable: string;
    searchButton: string;
    categories: {
      all: string;
      destination: string;
      camping: string;
      attraction: string;
      service: string;
    };
    noSuggestions: string;
  };
  mapPreview: {
    eyebrow: string;
    title: string;
    description: string;
    openFullMap: string;
    filters: {
      all: string;
      destination: string;
      camping: string;
      attraction: string;
    };
    zoomIn: string;
    zoomOut: string;
    resetView: string;
    currentLocation: string;
    mapMode: string;
    listMode: string;
    viewFullDetails: string;
    closePreview: string;
    selectMarkerHint: string;
    fallbackBadge: string;
    fallbackNote: string;
    locationDenied: string;
    locationCentered: string;
  };
  exploreCategories: {
    eyebrow: string;
    title: string;
    description: string;
  };
  popularDestinations: {
    eyebrow: string;
    title: string;
    description: string;
    viewAll: string;
    viewDetails: string;
    demoNote: string;
  };
  camping: {
    eyebrow: string;
    title: string;
    description: string;
    viewAll: string;
    viewDetails: string;
    legalNotice: string;
  };
  aiPlanner: {
    eyebrow: string;
    title: string;
    description: string;
    startingLocation: string;
    startingLocationPlaceholder: string;
    destinationOrInterest: string;
    destinationPlaceholder: string;
    durationDays: string;
    budgetLkr: string;
    budgetPlaceholder: string;
    budgetHint: string;
    cta: string;
    previewNote: string;
  };
  travelIntelligence: {
    eyebrow: string;
    title: string;
    description: string;
    openTool: string;
    disclaimer: string;
  };
  responsibleTourism: {
    eyebrow: string;
    title: string;
    description: string;
    learnMore: string;
    primaryCta: string;
  };
  footer: {
    description: string;
    groups: {
      platform: string;
      resources: string;
      support: string;
      legal: string;
    };
    links: {
      about: string;
      explore: string;
      camping: string;
      aiPlanner: string;
      routes: string;
      map: string;
      publicTransport: string;
      responsibleTravel: string;
      help: string;
      contact: string;
      faq: string;
      privacy: string;
      terms: string;
    };
    copyright: string;
  };
  verificationLabels: Record<VerificationKind, string>;
}

export const HOME_COPY: Record<SupportedLanguage, HomeCopy> = {
  en: {
    brandName: 'Sri Lanka Smart Travel',
    brandTagline: 'Travel & Camping Intelligence',
    nav: {
      home: 'Home',
      explore: 'Explore',
      camping: 'Camping',
      routes: 'Routes',
      aiPlanner: 'AI Planner',
      map: 'Map',
      searchAria: 'Jump to quick search',
      languageAria: 'Switch language',
      themeAriaLight: 'Switch to dark theme',
      themeAriaDark: 'Switch to light theme',
      notifications: 'Notifications',
      login: 'Login',
      register: 'Register',
      myAccount: 'My Account',
      adminDashboard: 'Admin Dashboard',
      logout: 'Log Out',
      menuOpen: 'Open navigation menu',
      menuClose: 'Close navigation menu',
    },
    hero: {
      eyebrow: 'Sri Lanka Travel & Camping Intelligence',
      heading: 'Explore Sri Lanka. Travel Smarter.',
      description:
        'Discover destinations, explore verified camping guidance, plan intelligent routes and create journeys across Sri Lanka.',
      primaryCta: 'Explore Destinations',
      secondaryCta: 'Plan Your Trip',
      scrollHint: 'Scroll to travel across the island',
      interactiveLabel: '3D Journey',
      staticNotice: 'Static scenic view active for reduced motion or lightweight mode.',
    },
    quickSearch: {
      label: 'Search destinations, camping sites, or attractions',
      placeholder: 'Try Ella, Sigiriya, Horton Plains, Knuckles...',
      nearMe: 'Near Me',
      nearMeActive: 'Location ready',
      nearMeUnavailable: 'Location unavailable',
      searchButton: 'Search',
      categories: {
        all: 'All Places',
        destination: 'Destinations',
        camping: 'Camping Sites',
        attraction: 'Attractions',
        service: 'Services',
      },
      noSuggestions: 'No matching demo places found — search anyway to open Explorer.',
    },
    mapPreview: {
      eyebrow: 'Interactive Island Preview',
      title: 'Explore Sri Lanka on the Map',
      description: 'Discover popular destinations across the island.',
      openFullMap: 'Open Full Map',
      filters: {
        all: 'All (15)',
        destination: 'Destinations',
        camping: 'Camping',
        attraction: 'Attractions',
      },
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      resetView: 'Reset map view',
      currentLocation: 'Use my location',
      mapMode: 'Map',
      listMode: 'List',
      viewFullDetails: 'View Full Details',
      closePreview: 'Close preview',
      selectMarkerHint: 'Select any marker on the map to inspect a location preview.',
      fallbackBadge: 'Interactive Topographic Preview',
      fallbackNote:
        'Vector map tiles activate once VITE_MAPBOX_PUBLIC_TOKEN is configured. Approximate validated coordinates shown.',
      locationDenied: 'Location permission was not granted.',
      locationCentered: 'Browser location available for nearby filtering.',
    },
    exploreCategories: {
      eyebrow: 'Quick Discovery',
      title: 'Explore by Category',
      description: 'Jump straight into the part of your Sri Lankan journey you want to plan first.',
    },
    popularDestinations: {
      eyebrow: 'Curated Island Highlights',
      title: 'Popular Destinations',
      description:
        'Featured places across Sri Lanka’s cultural triangle, central highlands, and coastline.',
      viewAll: 'View All',
      viewDetails: 'View Details',
      demoNote: 'Curated preview — live ratings and crowd figures require backend data.',
    },
    camping: {
      eyebrow: 'Camping Intelligence',
      title: 'Camping Experiences',
      description:
        'Explore camping types across Sri Lanka with clear permission, permit, and verification transparency.',
      viewAll: 'View All Camping Sites',
      viewDetails: 'View Details',
      legalNotice:
        'Always confirm authority permits and private land permissions before pitching camp.',
    },
    aiPlanner: {
      eyebrow: 'Smart Itinerary Assistant',
      title: 'AI Smart Trip Planner',
      description:
        'Start with a few quick preferences and continue into the full planner for dates, vehicle options, and camp stops.',
      startingLocation: 'Starting Location (optional)',
      startingLocationPlaceholder: 'e.g. Colombo, Kandy, Galle',
      destinationOrInterest: 'Destination or Travel Interests',
      destinationPlaceholder: 'e.g. Ella, hill-country camping, waterfalls',
      durationDays: 'Travel Duration (days)',
      budgetLkr: 'Estimated Budget (LKR, optional)',
      budgetPlaceholder: 'e.g. 65000',
      budgetHint: 'Used only as a rough planning guide in the full planner.',
      cta: 'Generate My Trip',
      previewNote: 'Full itineraries and saved plans open on the dedicated Trip Planner page.',
    },
    travelIntelligence: {
      eyebrow: 'Platform Capabilities',
      title: 'Travel Intelligence',
      description:
        'Built to bring routes, public transport, road awareness, weather context, signal coverage, and visitor trends together.',
      openTool: 'Open tool',
      disclaimer:
        'Live feeds await backend integration; unavailable states are always shown explicitly.',
    },
    responsibleTourism: {
      eyebrow: 'Protect Sri Lanka',
      title: 'Responsible Tourism',
      description:
        'Practical field habits to safeguard Sri Lanka’s wildlife corridors, national parks, forests, and rural communities.',
      learnMore: 'Learn More',
      primaryCta: 'Learn Responsible Travel',
    },
    footer: {
      description:
        'Nature-inspired travel and camping intelligence built for safer, smarter, and more responsible journeys across Sri Lanka.',
      groups: {
        platform: 'Platform',
        resources: 'Travel Resources',
        support: 'Support',
        legal: 'Legal',
      },
      links: {
        about: 'About Us',
        explore: 'Explore',
        camping: 'Camping',
        aiPlanner: 'AI Planner',
        routes: 'Routes',
        map: 'Interactive Map',
        publicTransport: 'Public Transport',
        responsibleTravel: 'Responsible Tourism',
        help: 'Help & Support',
        contact: 'Contact Us',
        faq: 'FAQ',
        privacy: 'Privacy Policy',
        terms: 'Terms & Conditions',
      },
      copyright: '© 2026 Sri Lanka Smart Travel & Camping Platform. All rights reserved.',
    },
    verificationLabels: {
      curated_preview: 'Curated Preview',
      permission_required: 'Permit / Permission Required',
      community_reported: 'Community Reported',
      verification_pending: 'Verification Pending',
    },
  },
  si: {
    brandName: 'ශ්‍රී ලංකා ස්මාර්ට් ට්‍රැවල්',
    brandTagline: 'සංචාරක සහ කඳවුරු බැඳීමේ තොරතුරු',
    nav: {
      home: 'මුල් පිටුව',
      explore: 'ගවේෂණය',
      camping: 'කඳවුරු බැඳීම',
      routes: 'මාර්ග',
      aiPlanner: 'AI සැලසුම්කරු',
      map: 'සිතියම',
      searchAria: 'ඉක්මන් සෙවුමට යන්න',
      languageAria: 'භාෂාව මාරු කරන්න',
      themeAriaLight: 'අඳුරු තේමාවට මාරු වන්න',
      themeAriaDark: 'ආලෝක තේමාවට මාරු වන්න',
      notifications: 'දැනුම්දීම්',
      login: 'පිවිසෙන්න',
      register: 'ලියාපදිංචි වන්න',
      myAccount: 'මගේ ගිණුම',
      adminDashboard: 'පරිපාලක පුවරුව',
      logout: 'පිටවන්න',
      menuOpen: 'මෙනුව විවෘත කරන්න',
      menuClose: 'මෙනුව වසන්න',
    },
    hero: {
      eyebrow: 'ශ්‍රී ලංකා සංචාරක සහ කඳවුරු බැඳීමේ වේදිකාව',
      heading: 'ශ්‍රී ලංකාව ගවේෂණය කරන්න. බුද්ධිමත්ව ගමන් කරන්න.',
      description:
        'ගමනාන්ත සොයා ගන්න, අනුමත කඳවුරු තොරතුරු පරීක්ෂා කරන්න, බුද්ධිමත් මාර්ග සැලසුම් කර ඔබේ ශ්‍රී ලංකා චාරිකාව ගොඩනඟන්න.',
      primaryCta: 'ගමනාන්ත ගවේෂණය',
      secondaryCta: 'චාරිකාව සැලසුම් කරන්න',
      scrollHint: 'දිවයින හරහා ගමන් කිරීමට පහළට යන්න',
      interactiveLabel: '3D චාරිකාව',
      staticNotice: 'අඩු චලන හෝ සැහැල්ලු ප්‍රකාරය සඳහා ස්ථිතික දර්ශනය සක්‍රියයි.',
    },
    quickSearch: {
      label: 'ගමනාන්ත, කඳවුරු ස්ථාන හෝ ආකර්ෂණ සොයන්න',
      placeholder: 'උදා: ඇල්ල, සීගිරිය, හෝටන් තැන්න, නකල්ස්...',
      nearMe: 'මා අසල',
      nearMeActive: 'ස්ථානය සූදානම්',
      nearMeUnavailable: 'ස්ථානය ලබාගත නොහැක',
      searchButton: 'සොයන්න',
      categories: {
        all: 'සියලුම ස්ථාන',
        destination: 'ගමනාන්ත',
        camping: 'කඳවුරු ස්ථාන',
        attraction: 'ආකර්ෂණ',
        service: 'සේවා',
      },
      noSuggestions: 'ගැළපෙන ස්ථාන හමු නොවීය — ගවේෂණ පිටුවේ සොයන්න.',
    },
    mapPreview: {
      eyebrow: 'අන්තර්ක්‍රියාකාරී දිවයින් පෙරදසුන',
      title: 'සිතියමෙන් ශ්‍රී ලංකාව ගවේෂණය කරන්න',
      description: 'දිවයින පුරා ජනප්‍රිය සංචාරක ස්ථාන සොයා ගන්න.',
      openFullMap: 'සම්පූර්ණ සිතියම විවෘත කරන්න',
      filters: {
        all: 'සියල්ල (15)',
        destination: 'ගමනාන්ත',
        camping: 'කඳවුරු',
        attraction: 'ආකර්ෂණ',
      },
      zoomIn: 'විශාලනය කරන්න',
      zoomOut: 'කුඩා කරන්න',
      resetView: 'සිතියම යළි සකසන්න',
      currentLocation: 'මගේ ස්ථානය භාවිතා කරන්න',
      mapMode: 'සිතියම',
      listMode: 'ලැයිස්තුව',
      viewFullDetails: 'සම්පූර්ණ විස්තර බලන්න',
      closePreview: 'පෙරදසුන වසන්න',
      selectMarkerHint: 'ස්ථානයක කෙටි විස්තර බැලීමට සිතියම් සලකුණක් තෝරන්න.',
      fallbackBadge: 'අන්තර්ක්‍රියාකාරී සිතියම් පෙරදසුන',
      fallbackNote:
        'VITE_MAPBOX_PUBLIC_TOKEN එක් කළ පසු Mapbox සිතියම් ස්ථර සක්‍රිය වේ. දැනට පූර්ව පරීක්ෂිත ආසන්න ඛණ්ඩාංක දැක්වේ.',
      locationDenied: 'ස්ථාන අවසරය ලබා දී නොමැත.',
      locationCentered: 'ආසන්න ස්ථාන පෙරීම සඳහා බ්‍රවුසර ස්ථානය සූදානම්.',
    },
    exploreCategories: {
      eyebrow: 'ඉක්මන් ගවේෂණය',
      title: 'ප්‍රවර්ගය අනුව ගවේෂණය කරන්න',
      description: 'ඔබේ ශ්‍රී ලංකා චාරිකාව සැලසුම් කිරීමට අවශ්‍ය අංශය කෙලින්ම තෝරන්න.',
    },
    popularDestinations: {
      eyebrow: 'තෝරාගත් දිවයින් ස්ථාන',
      title: 'ජනප්‍රිය ගමනාන්ත',
      description: 'සංස්කෘතික ත්‍රිකෝණය, මධ්‍යම කඳුකරය සහ වෙරළ තීරයේ විශේෂිත ගමනාන්ත.',
      viewAll: 'සියල්ල බලන්න',
      viewDetails: 'විස්තර බලන්න',
      demoNote: 'පූර්ව දර්ශන දත්ත — සජීවී ඇගයීම් පසුබිම් සේවාව හරහා ලැබේ.',
    },
    camping: {
      eyebrow: 'කඳවුරු බැඳීමේ තොරතුරු',
      title: 'කඳවුරු අත්දැකීම්',
      description: 'නීතිමය අවසර, බලපත්‍ර සහ සත්‍යාපන තත්ත්වය පැහැදිලිව දක්වමින් ශ්‍රී ලංකාවේ කඳවුරු වර්ග හඳුනාගන්න.',
      viewAll: 'සියලු කඳවුරු ස්ථාන බලන්න',
      viewDetails: 'විස්තර බලන්න',
      legalNotice: 'කඳවුරු බැඳීමට පෙර අදාළ ආයතන හෝ ඉඩම් හිමි අවසර තහවුරු කර ගන්න.',
    },
    aiPlanner: {
      eyebrow: 'බුද්ධිමත් චාරිකා සහායක',
      title: 'AI ස්මාර්ට් චාරිකා සැලසුම්කරු',
      description: 'මූලික තොරතුරු කිහිපයක් ලබා දී දින, වාහන වර්ග සහ කඳවුරු නැවතුම් සමඟ සම්පූර්ණ සැලසුම්කරු වෙත පිවිසෙන්න.',
      startingLocation: 'ආරම්භක ස්ථානය (අත්‍යවශ්‍ය නොවේ)',
      startingLocationPlaceholder: 'උදා: කොළඹ, මහනුවර, ගාල්ල',
      destinationOrInterest: 'ගමනාන්තය හෝ රුචිකත්වයන්',
      destinationPlaceholder: 'උදා: ඇල්ල, කඳුකර කඳවුරු, දියඇලි',
      durationDays: 'චාරිකා දින ගණන',
      budgetLkr: 'අපේක්ෂිත අයවැය (රු., විකල්ප)',
      budgetPlaceholder: 'උදා: 65000',
      budgetHint: 'සම්පූර්ණ සැලසුම්කරු තුළ දළ ඇස්තමේන්තුවක් ලෙස භාවිතා වේ.',
      cta: 'මගේ චාරිකාව සාදන්න',
      previewNote: 'සම්පූර්ණ ගමන් විස්තර වෙනම චාරිකා සැලසුම්කරු පිටුවේ විවෘත වේ.',
    },
    travelIntelligence: {
      eyebrow: 'වේදිකා හැකියාවන්',
      title: 'සංචාරක බුද්ධි තොරතුරු',
      description:
        'මාර්ග, පොදු ප්‍රවාහනය, මාර්ග තත්ත්වය, කාලගුණ සන්දර්භය, ජාල ආවරණය සහ සංචාරක තදබදය එක තැනකට ගෙන එයි.',
      openTool: 'මෙවලම විවෘත කරන්න',
      disclaimer: 'සජීවී දත්ත පසුබිම් API සම්බන්ධතාවයෙන් පසුව සක්‍රිය වේ.',
    },
    responsibleTourism: {
      eyebrow: 'ශ්‍රී ලංකාව සුරකිමු',
      title: 'වගකිවයුතු සංචාරක කර්මාන්තය',
      description: 'ශ්‍රී ලංකාවේ වනජීවීන්, ජාතික වනෝද්‍යාන, වනාන්තර සහ ප්‍රජාවන් සුරැකීම සඳහා ප්‍රායෝගික පුරුදු.',
      learnMore: 'තව දැනගන්න',
      primaryCta: 'වගකිවයුතු සංචාරක මගපෙන්වීම',
    },
    footer: {
      description:
        'ශ්‍රී ලංකාව පුරා ආරක්ෂිත, බුද්ධිමත් සහ වගකිවයුතු සංචාර සහ කඳවුරු අත්දැකීම් සඳහා නිර්මාණය කළ වේදිකාව.',
      groups: {
        platform: 'වේදිකාව',
        resources: 'සංචාරක සම්පත්',
        support: 'සහාය',
        legal: 'නීතිමය',
      },
      links: {
        about: 'අප ගැන',
        explore: 'ගවේෂණය',
        camping: 'කඳවුරු බැඳීම',
        aiPlanner: 'AI සැලසුම්කරු',
        routes: 'මාර්ග',
        map: 'අන්තර්ක්‍රියාකාරී සිතියම',
        publicTransport: 'පොදු ප්‍රවාහනය',
        responsibleTravel: 'වගකිවයුතු සංචාරය',
        help: 'උපකාර සහ සහාය',
        contact: 'අප අමතන්න',
        faq: 'නිතර අසන පැන',
        privacy: 'පෞද්ගලිකත්ව ප්‍රතිපත්තිය',
        terms: 'නියමයන් සහ කොන්දේසි',
      },
      copyright: '© 2026 ශ්‍රී ලංකා ස්මාර්ට් ට්‍රැවල් සහ කඳවුරු බැඳීමේ වේදිකාව.',
    },
    verificationLabels: {
      curated_preview: 'තෝරාගත් පෙරදසුන',
      permission_required: 'අවසර / බලපත්‍ර අවශ්‍යයි',
      community_reported: 'ප්‍රජා වාර්තා',
      verification_pending: 'සත්‍යාපනය අපේක්ෂිතයි',
    },
  },
};
