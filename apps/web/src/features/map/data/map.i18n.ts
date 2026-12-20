import type {
  NearbyPlaceReportReason,
  NearbyServiceCategory,
  SupportedLanguage,
  TravelMode,
  VerificationStatus,
} from '@sl-travel/shared-types';

export interface MapScreenCopy {
  pageTitle: string;
  pageSubtitle: string;
  mobileMapTab: string;
  mobileExploreTab: string;
  searchPlaceholder: string;
  searchAriaLabel: string;
  filtersButton: string;
  clearFilters: string;
  resultsCount: (count: number) => string;
  types: {
    all: string;
    destination: string;
    attraction: string;
    camping_site: string;
  };
  filterLabels: {
    province: string;
    district: string;
    category: string;
    verification: string;
    facility: string;
    any: string;
  };
  verificationLabels: Record<VerificationStatus, string>;
  legendTitle: string;
  legend: {
    destination: string;
    attraction: string;
    camping_site: string;
    curatedService: string;
    externalService: string;
    routePath: string;
    cluster: string;
  };
  controls: {
    zoomIn: string;
    zoomOut: string;
    resetView: string;
    fitResults: string;
    myLocation: string;
    locationCentered: string;
    locationDenied: string;
    fallbackNotice: string;
  };
  states: {
    loadingMap: string;
    loadingResults: string;
    noResultsTitle: string;
    noResultsBody: string;
    errorTitle: string;
    retry: string;
  };
  preview: {
    selectPrompt: string;
    viewDetails: string;
    getDirections: string;
    nearbyServices: string;
    addToTrip: string;
    approximateCoords: string;
    exactCoords: string;
    sourcePrefix: string;
  };
  directions: {
    title: string;
    originLabel: string;
    useMyLocation: string;
    destinationLabel: string;
    modes: Record<TravelMode, string>;
    calculate: string;
    clearRoute: string;
    distanceLabel: string;
    durationLabel: string;
    routeDistanceTag: string;
    stepsHeading: string;
    showSteps: string;
    hideSteps: string;
    unavailableTitle: string;
    findAlongRoute: string;
    hubOptionsLabel: string;
  };
  nearby: {
    title: string;
    subtitle: string;
    scopeNearDestination: string;
    scopeAlongRoute: string;
    radiusLabel: string;
    sourceLabel: string;
    sources: {
      all: string;
      curated: string;
      external: string;
    };
    categories: Record<NearbyServiceCategory, string>;
    straightLineSuffix: string;
    nearDestinationTag: string;
    alongRouteTag: string;
    curatedBadge: string;
    adminBadge: string;
    externalBadge: string;
    linkedBadge: string;
    directionsAction: string;
    reportAction: string;
    emptyTitle: string;
    emptyBody: string;
    loadingLabel: string;
  };
  reportModal: {
    title: string;
    reasonLabel: string;
    reasons: Record<NearbyPlaceReportReason, string>;
    commentLabel: string;
    commentPlaceholder: string;
    submit: string;
    cancel: string;
    successMessage: string;
  };
}

export const MAP_SCREEN_COPY: Record<SupportedLanguage, MapScreenCopy> = {
  en: {
    pageTitle: 'Interactive Sri Lanka Map',
    pageSubtitle:
      'Explore public destinations, camping grounds, nearby traveller services, and route corridors.',
    mobileMapTab: 'Map View',
    mobileExploreTab: 'Search & Services',
    searchPlaceholder: 'Search destinations, camping sites, towns, districts...',
    searchAriaLabel: 'Search map locations',
    filtersButton: 'Filters',
    clearFilters: 'Clear filters',
    resultsCount: (count) => `${count} public location${count === 1 ? '' : 's'}`,
    types: {
      all: 'All Places',
      destination: 'Destinations',
      attraction: 'Attractions',
      camping_site: 'Camping',
    },
    filterLabels: {
      province: 'Province',
      district: 'District',
      category: 'Category',
      verification: 'Verification',
      facility: 'Camping Facility',
      any: 'Any',
    },
    verificationLabels: {
      OFFICIALLY_VERIFIED: 'Officially Verified',
      COMMUNITY_REPORTED: 'Community Reported',
      ESTIMATED: 'Estimated',
      OUTDATED: 'Outdated',
      UNVERIFIED: 'Unverified',
    },
    legendTitle: 'Map Legend',
    legend: {
      destination: 'Destination',
      attraction: 'Attraction',
      camping_site: 'Camping Site',
      curatedService: 'Platform Service',
      externalService: 'External Listing',
      routePath: 'Route Corridor',
      cluster: 'Cluster (Click to zoom)',
    },
    controls: {
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      resetView: 'Reset Sri Lanka view',
      fitResults: 'Fit results',
      myLocation: 'Use my location',
      locationCentered: 'Your approximate device location is marked on the map.',
      locationDenied:
        'Device location permission was denied or unavailable. You can still search and pick an origin manually.',
      fallbackNotice:
        'Interactive Sri Lanka topographic map active (configure VITE_MAPBOX_PUBLIC_TOKEN for vector tile streaming).',
    },
    states: {
      loadingMap: 'Preparing interactive map...',
      loadingResults: 'Loading Sri Lanka locations...',
      noResultsTitle: 'No matching public places',
      noResultsBody:
        'Try clearing one or more filters or broadening your search term across Sri Lanka.',
      errorTitle: 'Could not load map locations',
      retry: 'Retry',
    },
    preview: {
      selectPrompt:
        'Select any marker or list item to inspect details, nearby services, or directions.',
      viewDetails: 'View Details',
      getDirections: 'Get Directions',
      nearbyServices: 'Nearby Services',
      addToTrip: 'Add to Trip',
      approximateCoords: 'Approximate public area coordinate',
      exactCoords: 'Exact public coordinate',
      sourcePrefix: 'Source',
    },
    directions: {
      title: 'Directions & Route Summary',
      originLabel: 'Starting Point',
      useMyLocation: 'My Location',
      destinationLabel: 'Destination',
      modes: {
        driving: 'Driving',
        walking: 'Walking',
        cycling: 'Cycling',
      },
      calculate: 'Get Route',
      clearRoute: 'Clear Route',
      distanceLabel: 'Route Distance',
      durationLabel: 'Estimated Travel Time',
      routeDistanceTag: 'Provider route',
      stepsHeading: 'Turn-by-turn steps',
      showSteps: 'Show steps',
      hideSteps: 'Hide steps',
      unavailableTitle: 'Directions Unavailable',
      findAlongRoute: 'Services Along Route',
      hubOptionsLabel: 'Or pick a hub',
    },
    nearby: {
      title: 'Nearby Traveller Services',
      subtitle:
        'Combines approved platform-curated records with external OpenStreetMap listings. Sources and verification are always kept distinct.',
      scopeNearDestination: 'Near Destination',
      scopeAlongRoute: 'Along Route',
      radiusLabel: 'Radius',
      sourceLabel: 'Source',
      sources: {
        all: 'All Sources',
        curated: 'Platform Curated',
        external: 'External (OSM)',
      },
      categories: {
        FUEL_STATION: 'Fuel Stations',
        ACCOMMODATION: 'Hotels & Guest Houses',
        VEHICLE_REPAIR: 'Vehicle Repair',
        TYRE_BATTERY: 'Tyre & Battery',
        RESTAURANT_CAFE: 'Restaurants & Cafes',
        HOSPITAL: 'Hospitals',
        PHARMACY: 'Pharmacies',
        ATM: 'ATMs',
        SUPERMARKET: 'Supermarkets',
      },
      straightLineSuffix: 'straight-line',
      nearDestinationTag: 'Near destination',
      alongRouteTag: 'Along route',
      curatedBadge: 'Platform-Curated',
      adminBadge: 'Admin-Submitted',
      externalBadge: 'External Listing · OSM',
      linkedBadge: 'Linked to place',
      directionsAction: 'Route here',
      reportAction: 'Report issue',
      emptyTitle: 'No nearby services found',
      emptyBody:
        'Try expanding the search radius, clearing category filters, or switching between curated and external sources.',
      loadingLabel: 'Searching nearby traveller services...',
    },
    reportModal: {
      title: 'Report Incorrect Information',
      reasonLabel: 'Issue type',
      reasons: {
        WRONG_LOCATION: 'Incorrect map pin / coordinates',
        CLOSED_BUSINESS: 'Business temporarily or permanently closed',
        INCORRECT_DETAILS: 'Incorrect phone, hours, or address',
        DUPLICATE: 'Duplicate listing',
        OTHER: 'Other accuracy issue',
      },
      commentLabel: 'Details for reviewers',
      commentPlaceholder:
        'Describe what changed or what looks inaccurate (minimum 10 characters)...',
      submit: 'Submit Report',
      cancel: 'Cancel',
      successMessage: 'Thank you — your report has been queued for administrator review.',
    },
  },
  si: {
    pageTitle: 'ශ්‍රී ලංකා අන්තර්ක්‍රියාකාරී සිතියම',
    pageSubtitle: 'පොදු ගමනාන්ත, කඳවුරු බිම්, අවට සංචාරක සේවා සහ ගමන් මාර්ග ගවේෂණය කරන්න.',
    mobileMapTab: 'සිතියම',
    mobileExploreTab: 'සෙවුම සහ සේවා',
    searchPlaceholder: 'ගමනාන්ත, කඳවුරු ස්ථාන, නගර හෝ දිස්ත්‍රික්ක සොයන්න...',
    searchAriaLabel: 'සිතියම් ස්ථාන සොයන්න',
    filtersButton: 'පෙරහන්',
    clearFilters: 'පෙරහන් හිස් කරන්න',
    resultsCount: (count) => `පොදු ස්ථාන ${count}ක්`,
    types: {
      all: 'සියල්ල',
      destination: 'ගමනාන්ත',
      attraction: 'ආකර්ෂණ',
      camping_site: 'කඳවුරු බිම්',
    },
    filterLabels: {
      province: 'පළාත',
      district: 'දිස්ත්‍රික්කය',
      category: 'ප්‍රවර්ගය',
      verification: 'තහවුරු තත්ත්වය',
      facility: 'කඳවුරු පහසුකම්',
      any: 'ඕනෑම',
    },
    verificationLabels: {
      OFFICIALLY_VERIFIED: 'නිල වශයෙන් තහවුරු කළ',
      COMMUNITY_REPORTED: 'ප්‍රජාව විසින් වාර්තා කළ',
      ESTIMATED: 'ඇස්තමේන්තුගත',
      OUTDATED: 'යාවත්කාලීන නොවූ',
      UNVERIFIED: 'තහවුරු නොකළ',
    },
    legendTitle: 'සිතියම් සංකේත',
    legend: {
      destination: 'ගමනාන්තය',
      attraction: 'ආකර්ෂණය',
      camping_site: 'කඳවුරු ස්ථානය',
      curatedService: 'වේදිකා සේවාව',
      externalService: 'බාහිර ලැයිස්තුව',
      routePath: 'ගමන් මාර්ගය',
      cluster: 'සමූහය (විශාල කිරීමට ඔබන්න)',
    },
    controls: {
      zoomIn: 'විශාල කරන්න',
      zoomOut: 'කුඩා කරන්න',
      resetView: 'ශ්‍රී ලංකා දසුනට යළි සකසන්න',
      fitResults: 'ප්‍රතිඵල පෙන්වන්න',
      myLocation: 'මගේ ස්ථානය භාවිතා කරන්න',
      locationCentered: 'ඔබගේ ආසන්න උපාංග ස්ථානය සිතියමේ සලකුණු කර ඇත.',
      locationDenied: 'ස්ථාන අවසරය ප්‍රතික්ෂේප විය හෝ ලබාගත නොහැක. ඔබට ආරම්භක ස්ථානයක් අතින් තෝරාගත හැක.',
      fallbackNotice:
        'අන්තර්ක්‍රියාකාරී ශ්‍රී ලංකා භූගෝලීය සිතියම සක්‍රියයි (දෛශික ටයිල් සඳහා VITE_MAPBOX_PUBLIC_TOKEN එක් කරන්න).',
    },
    states: {
      loadingMap: 'සිතියම සූදානම් වෙමින් පවතී...',
      loadingResults: 'ස්ථාන පූරණය වෙමින් පවතී...',
      noResultsTitle: 'ගැලපෙන පොදු ස්ථාන හමු නොවීය',
      noResultsBody: 'පෙරහන් ඉවත් කර හෝ වෙනත් සෙවුම් වචනයක් උත්සාහ කරන්න.',
      errorTitle: 'සිතියම් ස්ථාන ලබාගත නොහැකි විය',
      retry: 'නැවත උත්සාහ කරන්න',
    },
    preview: {
      selectPrompt: 'විස්තර, අවට සේවා හෝ මාර්ග උපදෙස් බැලීමට ස්ථානයක් තෝරන්න.',
      viewDetails: 'විස්තර බලන්න',
      getDirections: 'මාර්ග උපදෙස්',
      nearbyServices: 'අවට සේවා',
      addToTrip: 'චාරිකාවට එක් කරන්න',
      approximateCoords: 'ආසන්න පොදු ප්‍රදේශ ඛණ්ඩාංක',
      exactCoords: 'නිශ්චිත පොදු ඛණ්ඩාංක',
      sourcePrefix: 'මූලාශ්‍රය',
    },
    directions: {
      title: 'මාර්ග උපදෙස් සහ සාරාංශය',
      originLabel: 'ආරම්භක ස්ථානය',
      useMyLocation: 'මගේ ස්ථානය',
      destinationLabel: 'ගමනාන්තය',
      modes: {
        driving: 'රිය පැදවීම',
        walking: 'පයින්',
        cycling: 'බයිසිකල්',
      },
      calculate: 'මාර්ගය සොයන්න',
      clearRoute: 'මාර්ගය ඉවත් කරන්න',
      distanceLabel: 'මාර්ග දුර',
      durationLabel: 'ඇස්තමේන්තුගත කාලය',
      routeDistanceTag: 'සැපයුම්කරු මාර්ගය',
      stepsHeading: 'හැරවුම් උපදෙස්',
      showSteps: 'පියවර පෙන්වන්න',
      hideSteps: 'පියවර සඟවන්න',
      unavailableTitle: 'මාර්ග උපදෙස් ලබාගත නොහැක',
      findAlongRoute: 'මාර්ගය අවට සේවා',
      hubOptionsLabel: 'හෝ නගරයක් තෝරන්න',
    },
    nearby: {
      title: 'අවට සංචාරක සේවා',
      subtitle: 'අනුමත වේදිකා සේවා සහ OpenStreetMap බාහිර දත්ත වෙන්ව පැහැදිලිව දක්වයි.',
      scopeNearDestination: 'ගමනාන්තය අසල',
      scopeAlongRoute: 'මාර්ගය දිගේ',
      radiusLabel: 'අරය',
      sourceLabel: 'මූලාශ්‍රය',
      sources: {
        all: 'සියලු මූලාශ්‍ර',
        curated: 'වේදිකා සේවා',
        external: 'බාහිර (OSM)',
      },
      categories: {
        FUEL_STATION: 'ඉන්ධන හල්',
        ACCOMMODATION: 'හෝටල් සහ නවාතැන්',
        VEHICLE_REPAIR: 'වාහන අලුත්වැඩියා',
        TYRE_BATTERY: 'ටයර් සහ බැටරි',
        RESTAURANT_CAFE: 'ආපනශාලා',
        HOSPITAL: 'රෝහල්',
        PHARMACY: 'ෆාමසි',
        ATM: 'ATM යන්ත්‍ර',
        SUPERMARKET: 'සුපිරි වෙළඳසැල්',
      },
      straightLineSuffix: 'සෘජු දුර',
      nearDestinationTag: 'ගමනාන්තය අසල',
      alongRouteTag: 'මාර්ගය දිගේ',
      curatedBadge: 'වේදිකා සේවාව',
      adminBadge: 'පරිපාලක එක් කළ',
      externalBadge: 'බාහිර ලැයිස්තුව · OSM',
      linkedBadge: 'සම්බන්ධිත ස්ථානය',
      directionsAction: 'මෙහි යන්න',
      reportAction: 'දෝෂ වාර්තා කරන්න',
      emptyTitle: 'අවට සේවා හමු නොවීය',
      emptyBody: 'සෙවුම් අරය වැඩි කර හෝ ප්‍රවර්ග පෙරහන් වෙනස් කර බලන්න.',
      loadingLabel: 'අවට සේවා සොයමින් පවතී...',
    },
    reportModal: {
      title: 'වැරදි තොරතුරු වාර්තා කරන්න',
      reasonLabel: 'ගැටලුවේ වර්ගය',
      reasons: {
        WRONG_LOCATION: 'වැරදි සිතියම් ස්ථානය',
        CLOSED_BUSINESS: 'සේවාව වසා ඇත',
        INCORRECT_DETAILS: 'වැරදි දුරකථන හෝ ලිපිනය',
        DUPLICATE: 'ද්විත්ව ලැයිස්තුවක්',
        OTHER: 'වෙනත් ගැටලුවක්',
      },
      commentLabel: 'විස්තර',
      commentPlaceholder: 'වෙනස් වූ හෝ වැරදි තොරතුරු විස්තර කරන්න...',
      submit: 'වාර්තාව යවන්න',
      cancel: 'අවලංගු කරන්න',
      successMessage: 'ස්තූතියි — ඔබගේ වාර්තාව පරිපාලක සමාලෝචනය සඳහා යොමු කෙරිණි.',
    },
  },
};
