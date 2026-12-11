import { usePreferences } from '@/app/providers/preferences-context';

export function useTheme() {
  const { themePreference, resolvedTheme, setThemePreference, toggleTheme } = usePreferences();
  return { themePreference, resolvedTheme, setThemePreference, toggleTheme };
}
