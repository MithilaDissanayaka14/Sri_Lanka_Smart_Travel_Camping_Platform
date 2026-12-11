import { createContext, useContext } from 'react';
import type { SupportedLanguage } from '@sl-travel/shared-types';

export type ThemeMode = 'light' | 'dark';
export type ThemePreference = ThemeMode | 'system';

export interface PreferencesContextValue {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  toggleLanguage: () => void;
  themePreference: ThemePreference;
  resolvedTheme: ThemeMode;
  setThemePreference: (pref: ThemePreference) => void;
  toggleTheme: () => void;
}

export const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error('usePreferences must be used within PreferencesProvider');
  }
  return ctx;
}
