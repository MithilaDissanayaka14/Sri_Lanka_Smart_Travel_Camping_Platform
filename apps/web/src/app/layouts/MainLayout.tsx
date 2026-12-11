import { Outlet, useLocation } from 'react-router';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { cn } from '@/utils/cn';

export function MainLayout() {
  const location = useLocation();
  const isHome = location.pathname === '/';

  return (
    <div className="flex min-h-screen flex-col bg-surface text-ink">
      <Navbar />
      <main
        className={cn(
          'flex-1',
          !isHome && 'mx-auto w-full max-w-7xl px-4 pt-24 pb-14 sm:px-6 lg:px-8',
        )}
      >
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
