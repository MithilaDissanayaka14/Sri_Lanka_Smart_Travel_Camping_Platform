import { useEffect, useState } from 'react';
import { Bell, Compass, Globe, Menu, Moon, Search, Sun, UserCircle2, X } from 'lucide-react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router';
import { HOME_COPY } from '@/features/home/data/home.i18n';
import { useLanguage } from '@/hooks/useLanguage';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/utils/cn';

export function Navbar() {
  const { language, toggleLanguage } = useLanguage();
  const { resolvedTheme, toggleTheme } = useTheme();
  const copy = HOME_COPY[language];
  const location = useLocation();
  const navigate = useNavigate();

  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const isHome = location.pathname === '/';
  const useSolidSurface = !isHome || isScrolled || mobileMenuOpen;

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const closeMenus = () => {
    setMobileMenuOpen(false);
    setAccountMenuOpen(false);
  };

  const navLinks = [
    { to: '/', label: copy.nav.home },
    { to: '/explore', label: copy.nav.explore },
    { to: '/camping', label: copy.nav.camping },
    { to: '/routes', label: copy.nav.routes },
    { to: '/planner', label: copy.nav.aiPlanner },
    { to: '/map', label: copy.nav.map },
  ];

  const handleGlobalSearch = () => {
    setMobileMenuOpen(false);
    if (isHome) {
      const input = document.getElementById('quick-search-input');
      if (input) {
        input.scrollIntoView({ behavior: 'smooth', block: 'center' });
        input.focus();
        return;
      }
    }
    navigate('/explore');
  };

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-40 transition-all duration-300',
        useSolidSurface
          ? 'border-b border-white/12 bg-forest/92 text-warm-white shadow-md backdrop-blur-lg'
          : 'border-b border-white/10 bg-forest-deep/30 text-warm-white backdrop-blur-md',
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2.5 rounded-lg py-1 pr-2 text-warm-white transition-opacity hover:opacity-90"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-nature text-white shadow-xs ring-1 ring-white/20">
            <Compass className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="flex flex-col">
            <span className="font-heading text-sm font-bold tracking-tight sm:text-base">
              {copy.brandName}
            </span>
            <span className="hidden text-[10px] tracking-wide text-sage/85 xl:block">
              {copy.brandTagline}
            </span>
          </div>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                cn(
                  'rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors',
                  isActive
                    ? 'bg-white/18 text-gold shadow-xs'
                    : 'text-warm-white/85 hover:bg-white/10 hover:text-white',
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={handleGlobalSearch}
            aria-label={copy.nav.searchAria}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-warm-white/90 transition-colors hover:bg-white/12 hover:text-white"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={toggleLanguage}
            aria-label={copy.nav.languageAria}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-white/18 bg-white/8 px-2.5 text-xs font-semibold text-warm-white transition-colors hover:bg-white/15"
          >
            <Globe className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
            <span>{language === 'en' ? 'EN / සිං' : 'සිං / EN'}</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={resolvedTheme === 'dark' ? copy.nav.themeAriaDark : copy.nav.themeAriaLight}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/18 bg-white/8 text-warm-white transition-colors hover:bg-white/15"
          >
            {resolvedTheme === 'dark' ? (
              <Sun className="h-4 w-4 text-gold" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 text-sage" aria-hidden="true" />
            )}
          </button>

          <Link
            to="/notifications"
            aria-label={copy.nav.notifications}
            className="hidden h-9 w-9 items-center justify-center rounded-lg text-warm-white/85 transition-colors hover:bg-white/12 hover:text-white sm:inline-flex"
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
          </Link>

          <div className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => setAccountMenuOpen((prev) => !prev)}
              aria-expanded={accountMenuOpen}
              aria-haspopup="menu"
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-nature px-3 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-nature-dark"
            >
              <UserCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>{copy.nav.login}</span>
            </button>

            {accountMenuOpen ? (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-48 rounded-xl border border-border bg-surface-card p-1.5 text-ink shadow-xl"
              >
                <Link
                  role="menuitem"
                  to="/login"
                  onClick={closeMenus}
                  className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-surface-muted"
                >
                  {copy.nav.login}
                </Link>
                <Link
                  role="menuitem"
                  to="/register"
                  onClick={closeMenus}
                  className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-surface-muted"
                >
                  {copy.nav.register}
                </Link>
                <Link
                  role="menuitem"
                  to="/notifications"
                  onClick={closeMenus}
                  className="block rounded-lg px-3 py-2 text-sm text-ink-muted hover:bg-surface-muted hover:text-ink"
                >
                  {copy.nav.notifications}
                </Link>
              </div>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? copy.nav.menuClose : copy.nav.menuOpen}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/18 bg-white/8 text-warm-white lg:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen ? (
        <div
          id="mobile-nav-drawer"
          className="border-t border-white/12 bg-forest-deep/98 px-4 pt-3 pb-5 text-warm-white backdrop-blur-xl lg:hidden"
        >
          <nav aria-label="Mobile navigation" className="grid gap-1">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={closeMenus}
                className={({ isActive }) =>
                  cn(
                    'rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-white/15 text-gold'
                      : 'text-warm-white/90 hover:bg-white/10 hover:text-white',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-white/12 pt-4">
            <Link
              to="/login"
              onClick={closeMenus}
              className="flex items-center justify-center rounded-xl border border-white/20 px-3 py-2.5 text-sm font-medium text-warm-white hover:bg-white/10"
            >
              {copy.nav.login}
            </Link>
            <Link
              to="/register"
              onClick={closeMenus}
              className="flex items-center justify-center rounded-xl bg-nature px-3 py-2.5 text-sm font-semibold text-white hover:bg-nature-dark"
            >
              {copy.nav.register}
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
