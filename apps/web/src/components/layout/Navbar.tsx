import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bell,
  Compass,
  Globe,
  LogOut,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  Sun,
  UserCircle2,
  X,
} from 'lucide-react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router';
import { USER_ROLES } from '@sl-travel/shared-types';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useLogout } from '@/features/auth/hooks/useLogout';
import { HOME_COPY } from '@/features/home/data/home.i18n';
import { useLanguage } from '@/hooks/useLanguage';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/utils/cn';

export function Navbar() {
  const { language, toggleLanguage } = useLanguage();
  const { resolvedTheme, toggleTheme } = useTheme();
  const { user, isAuthenticated } = useAuth();
  const logoutMutation = useLogout();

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
    { to: '/destinations', label: copy.nav.explore },
    { to: '/camping', label: copy.nav.camping },
    { to: '/routes', label: copy.nav.routes },
    { to: '/planner', label: copy.nav.aiPlanner },
    { to: '/map', label: copy.nav.map },
  ];

  const handleGlobalSearch = () => {
    closeMenus();
    if (isHome) {
      const input = document.getElementById('quick-search-input');
      if (input) {
        input.scrollIntoView({ behavior: 'smooth', block: 'center' });
        input.focus();
        return;
      }
    }
    navigate('/destinations');
  };

  const handleLogout = async () => {
    closeMenus();
    await logoutMutation.mutateAsync();
    navigate('/', { replace: true });
  };

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-40 transition-all duration-300',
        useSolidSurface
          ? 'border-b border-white/12 bg-forest/92 text-warm-white shadow-md backdrop-blur-lg'
          : 'border-b border-transparent bg-gradient-to-b from-black/50 via-black/20 to-transparent text-white',
      )}
    >
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left: Platform Identity */}
        <Link
          to="/"
          aria-label={copy.brandName}
          onClick={closeMenus}
          className="flex min-w-0 items-center gap-2.5 rounded-lg py-1 pr-2 text-warm-white transition-opacity hover:opacity-90"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-nature text-white shadow-xs ring-1 ring-white/20">
            <Compass className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col">
            <span className="truncate font-heading text-sm font-bold tracking-tight sm:text-base">
              {copy.brandName}
            </span>
            <span className="hidden text-[10px] tracking-wide text-white/75 xl:block">
              {copy.brandTagline}
            </span>
          </div>
        </Link>

        {/* Center: Primary Navigation */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1.5 lg:flex">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                cn(
                  'rounded-full px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors',
                  isActive
                    ? 'bg-white/18 text-gold'
                    : 'text-white/90 hover:bg-white/10 hover:text-white',
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={handleGlobalSearch}
            aria-label={copy.nav.searchAria}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-white/90 transition-colors hover:bg-white/12 hover:text-white"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </button>

          <Link
            to="/planner"
            onClick={closeMenus}
            className="hidden items-center gap-1.5 rounded-full border border-white/25 bg-white/12 px-4 py-2 text-xs font-semibold whitespace-nowrap text-white backdrop-blur-xs transition-all hover:-translate-y-0.5 hover:bg-white/20 md:inline-flex"
          >
            <span>{copy.nav.planTrip}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={toggleLanguage}
            aria-label={copy.nav.languageAria}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-white/18 bg-white/8 px-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/15"
          >
            <Globe className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
            <span className="whitespace-nowrap">{language === 'en' ? 'EN / සිං' : 'සිං / EN'}</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={resolvedTheme === 'dark' ? copy.nav.themeAriaDark : copy.nav.themeAriaLight}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/18 bg-white/8 text-white transition-colors hover:bg-white/15"
          >
            {resolvedTheme === 'dark' ? (
              <Sun className="h-4 w-4 text-gold" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 text-sage" aria-hidden="true" />
            )}
          </button>

          {isAuthenticated && user ? (
            <>
              <Link
                to="/notifications"
                aria-label={copy.nav.notifications}
                className="hidden h-9 w-9 items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/12 hover:text-white sm:inline-flex"
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
              </Link>

              <div className="relative hidden sm:block">
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((prev) => !prev)}
                  aria-expanded={accountMenuOpen}
                  aria-haspopup="menu"
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-nature px-3 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-nature-dark"
                >
                  <UserCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span className="max-w-[90px] truncate">{user.fullName.split(' ')[0]}</span>
                </button>

                {accountMenuOpen ? (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-56 rounded-xl border border-border bg-surface-card p-1.5 text-ink shadow-xl"
                  >
                    <div className="border-b border-border px-3 py-2">
                      <p className="truncate text-sm font-semibold text-ink">{user.fullName}</p>
                      <p className="truncate text-xs text-ink-muted">{user.email}</p>
                    </div>
                    <Link
                      role="menuitem"
                      to="/account"
                      onClick={closeMenus}
                      className="mt-1 block rounded-lg px-3 py-2 text-sm font-medium hover:bg-surface-muted"
                    >
                      {copy.nav.myAccount}
                    </Link>
                    <Link
                      role="menuitem"
                      to="/notifications"
                      onClick={closeMenus}
                      className="block rounded-lg px-3 py-2 text-sm text-ink-muted hover:bg-surface-muted hover:text-ink"
                    >
                      {copy.nav.notifications}
                    </Link>
                    {user.role === USER_ROLES.ADMIN ? (
                      <Link
                        role="menuitem"
                        to="/admin"
                        onClick={closeMenus}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-forest hover:bg-surface-muted dark:text-gold"
                      >
                        <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                        <span>{copy.nav.adminDashboard}</span>
                      </Link>
                    ) : null}
                    <button
                      role="menuitem"
                      type="button"
                      onClick={handleLogout}
                      className="mt-1 flex w-full cursor-pointer items-center gap-2 rounded-lg border-t border-border px-3 py-2 text-left text-sm font-medium text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      <span>{copy.nav.logout}</span>
                    </button>
                  </div>
                ) : null}
              </div>
            </>
          ) : (
            <div className="hidden items-center gap-1.5 xl:flex">
              <Link
                to="/login"
                className="inline-flex h-9 items-center rounded-full border border-white/20 bg-white/8 px-3 text-xs font-semibold text-white transition-colors hover:bg-white/15"
              >
                {copy.nav.login}
              </Link>
              <Link
                to="/register"
                className="inline-flex h-9 items-center rounded-full bg-nature px-3 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-nature-dark"
              >
                {copy.nav.register}
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? copy.nav.menuClose : copy.nav.menuOpen}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/18 bg-white/8 text-white lg:hidden"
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
            <Link
              to="/planner"
              onClick={closeMenus}
              className="mt-1 flex items-center justify-between rounded-xl bg-white/10 px-3.5 py-2.5 text-sm font-semibold text-gold hover:bg-white/15"
            >
              <span>{copy.nav.planTrip}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </nav>

          {isAuthenticated && user ? (
            <div className="mt-4 space-y-2 border-t border-white/12 pt-4">
              <Link
                to="/account"
                onClick={closeMenus}
                className="flex items-center justify-between rounded-xl border border-white/20 px-3.5 py-2.5 text-sm font-medium text-warm-white hover:bg-white/10"
              >
                <span>{copy.nav.myAccount}</span>
                <span className="text-xs text-sage">{user.fullName}</span>
              </Link>
              {user.role === USER_ROLES.ADMIN ? (
                <Link
                  to="/admin"
                  onClick={closeMenus}
                  className="flex items-center gap-2 rounded-xl border border-gold/30 bg-white/5 px-3.5 py-2.5 text-sm font-medium text-gold hover:bg-white/10"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>{copy.nav.adminDashboard}</span>
                </Link>
              ) : null}
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-red-600/80 px-3 py-2.5 text-sm font-semibold text-white hover:bg-red-600"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>{copy.nav.logout}</span>
              </button>
            </div>
          ) : (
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
          )}
        </div>
      ) : null}
    </header>
  );
}
