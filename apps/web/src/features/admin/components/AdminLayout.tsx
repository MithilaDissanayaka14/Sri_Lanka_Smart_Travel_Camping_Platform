import { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Compass,
  ExternalLink,
  FileSearch,
  FolderTree,
  LayoutDashboard,
  Leaf,
  LogOut,
  MapPin,
  Megaphone,
  Menu,
  MessageSquareWarning,
  Moon,
  Settings,
  ShieldCheck,
  Store,
  Sun,
  Tent,
  Users,
  X,
} from 'lucide-react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { Badge } from '@/components/ui/Badge';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useLogout } from '@/features/auth/hooks/useLogout';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/utils/cn';

interface NavGroup {
  label: string;
  items: Array<{
    to: string;
    label: string;
    icon: typeof LayoutDashboard;
    end?: boolean;
  }>;
}

const ADMIN_NAV_GROUPS: NavGroup[] = [
  {
    label: 'Workspace',
    items: [{ to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true }],
  },
  {
    label: 'Content',
    items: [
      { to: '/admin/destinations', label: 'Destinations', icon: MapPin },
      { to: '/admin/camping-sites', label: 'Camping Sites', icon: Tent },
      { to: '/admin/nearby-places', label: 'Nearby Places', icon: Store },
      { to: '/admin/categories', label: 'Categories', icon: FolderTree },
      { to: '/admin/responsible-tourism', label: 'Responsible Tourism', icon: Leaf },
    ],
  },
  {
    label: 'Moderation',
    items: [
      { to: '/admin/submissions', label: 'Submissions', icon: ClipboardCheck },
      { to: '/admin/reviews', label: 'Reviews & Reports', icon: MessageSquareWarning },
    ],
  },
  {
    label: 'Platform',
    items: [
      { to: '/admin/users', label: 'Users', icon: Users },
      { to: '/admin/announcements', label: 'Announcements', icon: Megaphone },
      { to: '/admin/audit-logs', label: 'Audit Log', icon: FileSearch },
    ],
  },
  {
    label: 'Account',
    items: [{ to: '/admin/settings', label: 'Settings & Profile', icon: Settings }],
  },
];

function resolvePageHeading(pathname: string): { title: string; breadcrumb: string } {
  if (pathname === '/admin') return { title: 'Overview', breadcrumb: 'Workspace / Overview' };
  if (pathname.startsWith('/admin/destinations/new'))
    return { title: 'Create Destination', breadcrumb: 'Content / Destinations / New' };
  if (pathname.includes('/admin/destinations/') && pathname.endsWith('/edit'))
    return { title: 'Edit Destination', breadcrumb: 'Content / Destinations / Edit' };
  if (pathname.startsWith('/admin/destinations'))
    return { title: 'Destinations', breadcrumb: 'Content / Destinations' };
  if (pathname.startsWith('/admin/camping-sites/new'))
    return { title: 'Create Camping Site', breadcrumb: 'Content / Camping Sites / New' };
  if (pathname.includes('/admin/camping-sites/') && pathname.endsWith('/edit'))
    return { title: 'Edit Camping Site', breadcrumb: 'Content / Camping Sites / Edit' };
  if (pathname.startsWith('/admin/camping-sites'))
    return { title: 'Camping Sites', breadcrumb: 'Content / Camping Sites' };
  if (pathname.startsWith('/admin/nearby-places/new'))
    return { title: 'Create Nearby Place', breadcrumb: 'Content / Nearby Places / New' };
  if (pathname.includes('/admin/nearby-places/') && pathname.endsWith('/edit'))
    return { title: 'Edit Nearby Place', breadcrumb: 'Content / Nearby Places / Edit' };
  if (pathname.startsWith('/admin/nearby-places'))
    return { title: 'Nearby Places', breadcrumb: 'Content / Nearby Places' };
  if (pathname.startsWith('/admin/categories'))
    return { title: 'Categories', breadcrumb: 'Content / Categories' };
  if (pathname.startsWith('/admin/responsible-tourism'))
    return { title: 'Responsible Tourism', breadcrumb: 'Content / Responsible Tourism' };
  if (pathname.startsWith('/admin/submissions'))
    return { title: 'Submission Queue', breadcrumb: 'Moderation / Submissions' };
  if (pathname.startsWith('/admin/reviews'))
    return { title: 'Reviews & Reports', breadcrumb: 'Moderation / Reviews & Reports' };
  if (pathname.startsWith('/admin/users'))
    return { title: 'Users & Roles', breadcrumb: 'Platform / Users' };
  if (pathname.startsWith('/admin/announcements'))
    return { title: 'Announcements', breadcrumb: 'Platform / Announcements' };
  if (pathname.startsWith('/admin/audit-logs'))
    return { title: 'Audit Log', breadcrumb: 'Platform / Audit Log' };
  if (pathname.startsWith('/admin/settings'))
    return { title: 'Admin Settings', breadcrumb: 'Account / Settings & Profile' };
  return { title: 'Admin Console', breadcrumb: 'Admin' };
}

export function AdminLayout() {
  const { user } = useAuth();
  const logoutMutation = useLogout();
  const { resolvedTheme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const heading = resolvePageHeading(location.pathname);

  const handleSignOut = async () => {
    await logoutMutation.mutateAsync();
    navigate('/admin/login', { replace: true });
  };

  const renderNavContent = (isCollapsed: boolean) => (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
        <Link to="/admin" className="flex items-center gap-2.5 text-warm-white">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-nature text-white ring-1 ring-white/20">
            <Compass className="h-5 w-5" aria-hidden="true" />
          </span>
          {!isCollapsed ? (
            <div className="leading-tight">
              <span className="block font-heading text-sm font-bold tracking-tight">
                SL Smart Travel
              </span>
              <span className="block text-[11px] font-medium text-gold">Admin Console</span>
            </div>
          ) : null}
        </Link>

        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="hidden rounded-lg p-1.5 text-warm-white/80 hover:bg-white/10 lg:inline-flex"
        >
          {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={() => setMobileDrawerOpen(false)}
          aria-label="Close navigation menu"
          className="rounded-lg p-1.5 text-warm-white/80 hover:bg-white/10 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav aria-label="Admin navigation" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {ADMIN_NAV_GROUPS.map((group) => (
          <div key={group.label}>
            {!isCollapsed ? (
              <p className="px-3 text-[11px] font-semibold tracking-wider text-warm-white/55 uppercase">
                {group.label}
              </p>
            ) : null}
            <ul className="mt-1.5 space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.end}
                      onClick={() => setMobileDrawerOpen(false)}
                      title={isCollapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors',
                          isActive
                            ? 'bg-nature text-white shadow-xs'
                            : 'text-warm-white/80 hover:bg-white/10 hover:text-white',
                          isCollapsed && 'justify-center px-2',
                        )
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      {!isCollapsed ? <span>{item.label}</span> : null}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 p-3">
        {!isCollapsed && user ? (
          <div className="mb-2.5 rounded-xl bg-white/8 px-3 py-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              <span className="truncate text-xs font-semibold text-white">{user.fullName}</span>
            </div>
            <p className="mt-0.5 truncate text-[11px] text-warm-white/70">{user.email}</p>
          </div>
        ) : null}
        <button
          type="button"
          onClick={() => void handleSignOut()}
          className={cn(
            'flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-warm-white/85 transition-colors hover:bg-white/10 hover:text-white',
            isCollapsed && 'justify-center px-2',
          )}
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          {!isCollapsed ? <span>Sign out</span> : null}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-surface text-ink">
      {/* Desktop persistent sidebar */}
      <aside
        className={cn(
          'hidden shrink-0 border-r border-forest-deep bg-forest text-warm-white transition-all duration-200 lg:block',
          collapsed ? 'w-20' : 'w-64',
        )}
      >
        <div className="sticky top-0 h-screen">{renderNavContent(collapsed)}</div>
      </aside>

      {/* Mobile / Tablet drawer */}
      {mobileDrawerOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-forest text-warm-white shadow-2xl">
            {renderNavContent(false)}
          </aside>
        </div>
      ) : null}

      {/* Main workspace column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border bg-surface-card/95 px-4 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open admin navigation"
              className="rounded-lg border border-border p-2 text-ink hover:bg-surface-elevated lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <p className="truncate text-[11px] font-medium text-ink-muted">
                {heading.breadcrumb}
              </p>
              <h1 className="truncate font-heading text-lg font-bold text-ink">{heading.title}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Badge tone="gold" className="hidden sm:inline-flex">
              ADMIN
            </Badge>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-surface-elevated"
            >
              <span>Public Site</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={resolvedTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="rounded-lg border border-border p-2 text-ink hover:bg-surface-elevated"
            >
              {resolvedTheme === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
