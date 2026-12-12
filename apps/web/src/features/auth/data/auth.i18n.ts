import type { SupportedLanguage } from '@sl-travel/shared-types';

export interface AuthCopy {
  brandPanel: {
    eyebrow: string;
    heading: string;
    description: string;
    highlights: string[];
    backToHome: string;
  };
  login: {
    title: string;
    subtitle: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    submit: string;
    submitting: string;
    newUserPrompt: string;
    createAccountLink: string;
    invalidCredentials: string;
    rateLimited: string;
    networkError: string;
    alreadySignedIn: string;
    continueLink: string;
  };
  register: {
    title: string;
    subtitle: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    passwordGuidance: string;
    confirmPasswordLabel: string;
    confirmPasswordPlaceholder: string;
    submit: string;
    submitting: string;
    existingUserPrompt: string;
    loginLink: string;
    termsNotePrefix: string;
    termsLink: string;
    andText: string;
    privacyLink: string;
    duplicateEmail: string;
    rateLimited: string;
    networkError: string;
    successTitle: string;
    successBody: string;
    continueButton: string;
  };
  passwordField: {
    show: string;
    hide: string;
  };
  validation: {
    fullNameMin: string;
    fullNameMax: string;
    emailInvalid: string;
    passwordRequired: string;
    passwordPolicy: string;
    confirmMismatch: string;
  };
  account: {
    profileTitle: string;
    profileSubtitle: string;
    roleLabel: string;
    languageLabel: string;
    statusLabel: string;
    activeText: string;
    memberSinceLabel: string;
    logoutButton: string;
    adminLink: string;
    adminTitle: string;
    adminSubtitle: string;
    accessDeniedTitle: string;
    accessDeniedBody: string;
    retryButton: string;
  };
}

export const AUTH_COPY: Record<SupportedLanguage, AuthCopy> = {
  en: {
    brandPanel: {
      eyebrow: 'Sri Lanka Smart Travel & Camping',
      heading: 'Explore Sri Lanka. Travel Smarter.',
      description:
        'Sign in to save destinations, manage camping plans, receive safety alerts, and build personalized journeys across the island.',
      highlights: [
        'Verified destination & camping site guidance',
        'Protected personal trip plans & saved places',
        'Role-aware travel intelligence & notifications',
      ],
      backToHome: 'Back to Home',
    },
    login: {
      title: 'Welcome back',
      subtitle: 'Sign in with your email and password to continue your journey.',
      emailLabel: 'Email address',
      emailPlaceholder: 'kasun@example.lk',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Enter your password',
      submit: 'Log In',
      submitting: 'Signing in...',
      newUserPrompt: 'New to Sri Lanka Smart Travel?',
      createAccountLink: 'Create an account',
      invalidCredentials: 'Invalid email or password. Please check your details and try again.',
      rateLimited: 'Too many login attempts. Please wait a moment before trying again.',
      networkError: 'Unable to reach the server right now. Check your connection and try again.',
      alreadySignedIn: 'You are already signed in.',
      continueLink: 'Continue to destination',
    },
    register: {
      title: 'Create your account',
      subtitle: 'Join to organize Sri Lankan travel routes, camping permits, and saved spots.',
      fullNameLabel: 'Full name',
      fullNamePlaceholder: 'Kasun Perera',
      emailLabel: 'Email address',
      emailPlaceholder: 'kasun@example.lk',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Create a strong password',
      passwordGuidance: '8–128 characters, including at least one letter and one number.',
      confirmPasswordLabel: 'Confirm password',
      confirmPasswordPlaceholder: 'Re-enter your password',
      submit: 'Create Account',
      submitting: 'Creating account...',
      existingUserPrompt: 'Already have an account?',
      loginLink: 'Log in',
      termsNotePrefix: 'By creating an account, you can review our',
      termsLink: 'Terms & Conditions',
      andText: 'and',
      privacyLink: 'Privacy Policy',
      duplicateEmail:
        'An account with this email already exists. Try logging in or using another email.',
      rateLimited: 'Too many registration attempts. Please wait a moment and try again.',
      networkError: 'Unable to create your account right now. Please check your connection.',
      successTitle: 'Account created',
      successBody:
        'Your account is ready and you are now signed in. You can proceed to your destination.',
      continueButton: 'Continue',
    },
    passwordField: {
      show: 'Show password',
      hide: 'Hide password',
    },
    validation: {
      fullNameMin: 'Full name must be at least 2 characters.',
      fullNameMax: 'Full name cannot exceed 120 characters.',
      emailInvalid: 'Please enter a valid email address.',
      passwordRequired: 'Password is required.',
      passwordPolicy: 'Password must be 8–128 characters with at least one letter and one number.',
      confirmMismatch: 'Passwords do not match.',
    },
    account: {
      profileTitle: 'My Account',
      profileSubtitle: 'Your verified Sri Lanka Smart Travel session and profile details.',
      roleLabel: 'Account Role',
      languageLabel: 'Preferred Language',
      statusLabel: 'Status',
      activeText: 'Active',
      memberSinceLabel: 'Member Since',
      logoutButton: 'Log Out',
      adminLink: 'Open Admin Console',
      adminTitle: 'Admin User Directory',
      adminSubtitle: 'Protected by both frontend route guards and backend ADMIN role verification.',
      accessDeniedTitle: 'Administrator Access Required',
      accessDeniedBody: 'Your current account does not have permission to view this page.',
      retryButton: 'Retry',
    },
  },
  si: {
    brandPanel: {
      eyebrow: 'ශ්‍රී ලංකා ස්මාර්ට් ට්‍රැවල් සහ කඳවුරු',
      heading: 'ශ්‍රී ලංකාව ගවේෂණය කරන්න. බුද්ධිමත්ව ගමන් කරන්න.',
      description: 'ගමනාන්ත සුරැකීමට, කඳවුරු සැලසුම් කළමනාකරණය කිරීමට සහ ඔබේ චාරිකා පුද්ගලීකරණය කිරීමට පිවිසෙන්න.',
      highlights: [
        'සත්‍යාපිත ගමනාන්ත සහ කඳවුරු මගපෙන්වීම්',
        'ආරක්ෂිත පුද්ගලික චාරිකා සැලසුම්',
        'භූමිකාව අනුව දැනුම්දීම් සහ සංචාරක තොරතුරු',
      ],
      backToHome: 'මුල් පිටුවට',
    },
    login: {
      title: 'නැවත සාදරයෙන් පිළිගනිමු',
      subtitle: 'ඔබේ චාරිකාව ඉදිරියට ගෙන යාමට විද්‍යුත් තැපෑල සහ මුරපදය ඇතුළත් කරන්න.',
      emailLabel: 'විද්‍යුත් තැපැල් ලිපිනය',
      emailPlaceholder: 'kasun@example.lk',
      passwordLabel: 'මුරපදය',
      passwordPlaceholder: 'ඔබේ මුරපදය ඇතුළත් කරන්න',
      submit: 'පිවිසෙන්න',
      submitting: 'පිවිසෙමින් පවතී...',
      newUserPrompt: 'ශ්‍රී ලංකා ස්මාර්ට් ට්‍රැවල් වෙත අලුත්ද?',
      createAccountLink: 'ගිණුමක් සාදන්න',
      invalidCredentials: 'විද්‍යුත් තැපෑල හෝ මුරපදය වැරදියි. කරුණාකර නැවත පරීක්ෂා කරන්න.',
      rateLimited: 'පිවිසීමේ උත්සාහයන් වැඩියි. කරුණාකර මොහොතක් රැඳී නැවත උත්සාහ කරන්න.',
      networkError: 'සේවාදායකය වෙත සම්බන්ධ විය නොහැක. ඔබේ අන්තර්ජාල සබඳතාව පරීක්ෂා කරන්න.',
      alreadySignedIn: 'ඔබ දැනටමත් පිවිසී ඇත.',
      continueLink: 'ඉදිරියට යන්න',
    },
    register: {
      title: 'ඔබේ ගිණුම සාදන්න',
      subtitle: 'ශ්‍රී ලංකා ගමන් මාර්ග, කඳවුරු බලපත්‍ර සහ ප්‍රියතම ස්ථාන සංවිධානය කිරීමට එක්වන්න.',
      fullNameLabel: 'සම්පූර්ණ නම',
      fullNamePlaceholder: 'කසුන් පෙරේරා',
      emailLabel: 'විද්‍යුත් තැපැල් ලිපිනය',
      emailPlaceholder: 'kasun@example.lk',
      passwordLabel: 'මුරපදය',
      passwordPlaceholder: 'ශක්තිමත් මුරපදයක් සාදන්න',
      passwordGuidance: 'අක්ෂර 8–128 අතර, අවම වශයෙන් එක් ඉංග්‍රීසි අකුරක් සහ එක් ඉලක්කමක් ඇතුළත් විය යුතුය.',
      confirmPasswordLabel: 'මුරපදය තහවුරු කරන්න',
      confirmPasswordPlaceholder: 'මුරපදය නැවත ඇතුළත් කරන්න',
      submit: 'ගිණුම සාදන්න',
      submitting: 'ගිණුම සකසමින් පවතී...',
      existingUserPrompt: 'දැනටමත් ගිණුමක් තිබේද?',
      loginLink: 'පිවිසෙන්න',
      termsNotePrefix: 'ගිණුමක් සෑදීමේදී අපගේ',
      termsLink: 'නියමයන් සහ කොන්දේසි',
      andText: 'සහ',
      privacyLink: 'පෞද්ගලිකත්ව ප්‍රතිපත්තිය',
      duplicateEmail: 'මෙම විද්‍යුත් තැපැල් ලිපිනය සඳහා දැනටමත් ගිණුමක් පවතී. පිවිසීමට උත්සාහ කරන්න.',
      rateLimited: 'ලියාපදිංචි උත්සාහයන් වැඩියි. මොහොතකින් නැවත උත්සාහ කරන්න.',
      networkError: 'දැනට ගිණුම සෑදිය නොහැක. කරුණාකර ඔබේ සබඳතාව පරීක්ෂා කරන්න.',
      successTitle: 'ගිණුම සාදන ලදී',
      successBody: 'ඔබේ ගිණුම සූදානම් වී ඇති අතර ඔබ දැන් පිවිසී ඇත.',
      continueButton: 'ඉදිරියට යන්න',
    },
    passwordField: {
      show: 'මුරපදය පෙන්වන්න',
      hide: 'මුරපදය සඟවන්න',
    },
    validation: {
      fullNameMin: 'සම්පූර්ණ නම අවම වශයෙන් අක්ෂර 2ක් විය යුතුය.',
      fullNameMax: 'සම්පූර්ණ නම අක්ෂර 120 නොඉක්මවිය යුතුය.',
      emailInvalid: 'වලංගු විද්‍යුත් තැපැල් ලිපිනයක් ඇතුළත් කරන්න.',
      passwordRequired: 'මුරපදය අවශ්‍ය වේ.',
      passwordPolicy: 'මුරපදය අක්ෂර 8–128 අතර වී අකුරක් හා ඉලක්කමක් අඩංගු විය යුතුය.',
      confirmMismatch: 'මුරපද දෙක නොගැළපේ.',
    },
    account: {
      profileTitle: 'මගේ ගිණුම',
      profileSubtitle: 'ඔබේ සත්‍යාපිත ගිණුම් තොරතුරු සහ සැසිය.',
      roleLabel: 'ගිණුම් භූමිකාව',
      languageLabel: 'කැමති භාෂාව',
      statusLabel: 'තත්ත්වය',
      activeText: 'සක්‍රියයි',
      memberSinceLabel: 'සාමාජිකත්වය ලබාගත් දිනය',
      logoutButton: 'පිටවන්න',
      adminLink: 'පරිපාලක පුවරුව විවෘත කරන්න',
      adminTitle: 'පරිපාලක පරිශීලක ලැයිස්තුව',
      adminSubtitle: 'පෙරමුණු සහ පසුබිම් ADMIN අවසර මගින් ආරක්ෂිතයි.',
      accessDeniedTitle: 'පරිපාලක අවසරය අවශ්‍යයි',
      accessDeniedBody: 'මෙම පිටුව බැලීමට ඔබේ ගිණුමට අවසර නොමැත.',
      retryButton: 'නැවත උත්සාහ කරන්න',
    },
  },
};
