import { usePreferences } from '@/app/providers/preferences-context';

export function useLanguage() {
  const { language, setLanguage, toggleLanguage } = usePreferences();
  return { language, setLanguage, toggleLanguage };
}
