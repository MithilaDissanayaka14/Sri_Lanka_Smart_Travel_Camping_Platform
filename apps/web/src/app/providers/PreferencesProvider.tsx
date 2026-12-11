import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { SUPPORTED_LANGUAGES, type SupportedLanguage } from '@sl-travel/shared-types';
import {
  PreferencesContext,
  type ThemeMode,
  type ThemePreference,
} from '@/app/providers/preferences-context';

const LANG_STORAGE_KEY = 'sl_travel_language';
const THEME_STORAGE_KEY = 'sl_travel_theme';

function readInitialLanguage(): SupportedLanguage {
  if (typeof window === 'undefined') {
    return SUPPORTED_LANGUAGES.EN;
  }
  const stored = window.localStorage.getItem(LANG_STORAGE_KEY);
  return stored === SUPPORTED_LANGUAGES.SI ? SUPPORTED_LANGUAGES.SI : SUPPORTED_LANGUAGES.EN;
}

function readInitialThemePreference(): ThemePreference {
  if (typeof window === 'undefined') {
    return 'system';
  }
  const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (stored === 'light' || stored === 'dark') {
    return stored;
  }
  return 'system';
}

function readSystemTheme(): ThemeMode {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return 'light';
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<SupportedLanguage>(readInitialLanguage);
  const [themePreference, setThemePreferenceState] = useState<ThemePreference>(
    readInitialThemePreference,
  );
  const [systemTheme, setSystemTheme] = useState<ThemeMode>(readSystemTheme);

  const resolvedTheme: ThemeMode = themePreference === 'system' ? systemTheme : themePreference;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return;
    }
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (event: MediaQueryListEvent) => {
      setSystemTheme(event.matches ? 'dark' : 'light');
    };
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') {
      return;
    }
    const isDark = resolvedTheme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
  }, [resolvedTheme]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
  }, [language]);

  const setLanguage = useCallback((next: SupportedLanguage) => {
    setLanguageState(next);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LANG_STORAGE_KEY, next);
    }
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguage(
      language === SUPPORTED_LANGUAGES.EN ? SUPPORTED_LANGUAGES.SI : SUPPORTED_LANGUAGES.EN,
    );
  }, [language, setLanguage]);

  const setThemePreference = useCallback((pref: ThemePreference) => {
    setThemePreferenceState(pref);
    if (typeof window !== 'undefined') {
      if (pref === 'system') {
        window.localStorage.removeItem(THEME_STORAGE_KEY);
      } else {
        window.localStorage.setItem(THEME_STORAGE_KEY, pref);
      }
    }
  }, []);

  const toggleTheme = useCallback(() => {
    const next: ThemeMode = resolvedTheme === 'dark' ? 'light' : 'dark';
    setThemePreference(next);
  }, [resolvedTheme, setThemePreference]);

  return (
    <PreferencesContext.Provider
      value={{
        language,
        setLanguage,
        toggleLanguage,
        themePreference,
        resolvedTheme,
        setThemePreference,
        toggleTheme,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}
