import type { ReactNode } from 'react';
import { ArrowLeft, Compass, Globe, Moon, Sun } from 'lucide-react';
import { Link } from 'react-router';
import { AuthBrandPanel } from '@/features/auth/components/AuthBrandPanel';
import { AUTH_COPY } from '@/features/auth/data/auth.i18n';
import { HOME_COPY } from '@/features/home/data/home.i18n';
import { useLanguage } from '@/hooks/useLanguage';
import { useTheme } from '@/hooks/useTheme';

interface AuthLayoutProps {
  children: ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
  const { language, toggleLanguage } = useLanguage();
  const { resolvedTheme, toggleTheme } = useTheme();
  const copy = AUTH_COPY[language];
  const homeCopy = HOME_COPY[language];

  return (
    <div className="flex min-h-screen flex-col bg-surface text-ink">
      <header className="border-b border-border bg-surface-card/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-forest transition-colors hover:text-nature dark:text-sage dark:hover:text-gold"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{copy.brandPanel.backToHome}</span>
          </Link>

          <Link to="/" className="hidden items-center gap-2 text-ink sm:inline-flex">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-forest text-white">
              <Compass className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="font-heading text-sm font-bold">{homeCopy.brandName}</span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleLanguage}
              aria-label={homeCopy.nav.languageAria}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-surface-elevated px-2.5 text-xs font-semibold text-ink transition-colors hover:bg-surface-muted"
            >
              <Globe className="h-3.5 w-3.5 text-nature dark:text-gold" aria-hidden="true" />
              <span>{language === 'en' ? 'EN / සිං' : 'සිං / EN'}</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                resolvedTheme === 'dark' ? homeCopy.nav.themeAriaDark : homeCopy.nav.themeAriaLight
              }
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-border bg-surface-elevated text-ink transition-colors hover:bg-surface-muted"
            >
              {resolvedTheme === 'dark' ? (
                <Sun className="h-4 w-4 text-gold" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4 text-forest" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-4 py-8 sm:px-6 lg:py-12">
        <div className="grid w-full overflow-hidden rounded-3xl border border-border bg-surface-card shadow-lg lg:grid-cols-12">
          <div className="hidden md:block lg:col-span-5">
            <AuthBrandPanel />
          </div>

          <div className="p-6 sm:p-8 lg:col-span-7 lg:p-10">{children}</div>
        </div>
      </main>
    </div>
  );
}
