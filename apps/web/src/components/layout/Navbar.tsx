import { Compass, Globe } from 'lucide-react';
import { Link, NavLink } from 'react-router';
import { Button } from '@/components/ui/Button';
import { useLanguage } from '@/hooks/useLanguage';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/explore', label: 'Destinations' },
  { to: '/camping', label: 'Camping' },
  { to: '/planner', label: 'Trip Planner' },
];

export function Navbar() {
  const { language, toggleLanguage } = useLanguage();

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface-card/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 text-ink">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-800 text-white">
            <Compass className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-sm font-semibold tracking-tight sm:text-base">
            Sri Lanka Smart Travel
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-brand-50 text-brand-800'
                    : 'text-ink-muted hover:bg-slate-100 hover:text-ink'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={toggleLanguage}
            aria-label="Switch language"
          >
            <Globe className="h-4 w-4" aria-hidden="true" />
            <span className="uppercase">{language}</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
