import { useCallback, useState } from 'react';
import { SUPPORTED_LANGUAGES, type SupportedLanguage } from '@sl-travel/shared-types';

const STORAGE_KEY = 'sl_travel_language';

function readInitialLanguage(): SupportedLanguage {
  if (typeof window === 'undefined') {
    return SUPPORTED_LANGUAGES.EN;
  }
  const stored = window.localStorage.getItem(STORAGE_KEY);
  return stored === SUPPORTED_LANGUAGES.SI ? SUPPORTED_LANGUAGES.SI : SUPPORTED_LANGUAGES.EN;
}

export function useLanguage() {
  const [language, setLanguageState] = useState<SupportedLanguage>(readInitialLanguage);

  const setLanguage = useCallback((next: SupportedLanguage) => {
    setLanguageState(next);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, next);
    }
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguage(
      language === SUPPORTED_LANGUAGES.EN ? SUPPORTED_LANGUAGES.SI : SUPPORTED_LANGUAGES.EN,
    );
  }, [language, setLanguage]);

  return { language, setLanguage, toggleLanguage };
}
