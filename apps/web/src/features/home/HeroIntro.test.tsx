import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PreferencesProvider } from '@/app/providers/PreferencesProvider';
import { Navbar } from '@/components/layout/Navbar';
import { AuthProvider } from '@/features/auth/providers/AuthProvider';
import { HeroSection } from '@/features/home/components/HeroSection';

function mockMatchMedia(reducedMotion = false) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query.includes('prefers-reduced-motion') ? reducedMotion : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

function renderHeroWithNav(initialPath = '/') {
  const client = new QueryClient();
  return render(
    <PreferencesProvider>
      <QueryClientProvider client={client}>
        <AuthProvider skipInitialRestore>
          <MemoryRouter initialEntries={[initialPath]}>
            <Navbar />
            <Routes>
              <Route path="/" element={<HeroSection />} />
              <Route path="/destinations" element={<h1>Destinations Target</h1>} />
              <Route path="/camping" element={<h1>Camping Target</h1>} />
              <Route path="/routes" element={<h1>Routes Target</h1>} />
              <Route path="/about" element={<h1>About Story Target</h1>} />
              <Route path="/map" element={<h1>Map Target</h1>} />
              <Route path="/planner" element={<h1>Planner Target</h1>} />
            </Routes>
          </MemoryRouter>
        </AuthProvider>
      </QueryClientProvider>
    </PreferencesProvider>,
  );
}

describe('Sigiriya Hero Section', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
    mockMatchMedia(false);
  });

  it('displays the Sigiriya Hero immediately with no intro video or overlay', () => {
    const { container } = renderHeroWithNav();

    expect(screen.queryByTestId('hero-intro-overlay')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Skip Intro/i })).not.toBeInTheDocument();
    expect(container.querySelector('video')).toBeNull();

    const heroImg = screen.getByAltText(/Sigiriya Rock Fortress/i) as HTMLImageElement;
    expect(heroImg.getAttribute('src')).toBe('/hero%20section.png');

    expect(screen.getByText(/Discover the Beauty of/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: /^Sri Lanka$/i })).toBeInTheDocument();
    expect(
      screen.getByText(/Explore breathtaking landscapes, unforgettable adventures/i),
    ).toBeInTheDocument();
  });

  it('preserves Navbar links and primary Hero CTA navigation', () => {
    renderHeroWithNav();

    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Explore' })).toHaveAttribute('href', '/destinations');
    expect(screen.getByRole('link', { name: 'Camping' })).toHaveAttribute('href', '/camping');
    expect(screen.getByRole('link', { name: 'Routes' })).toHaveAttribute('href', '/routes');
    expect(screen.getByRole('link', { name: 'AI Planner' })).toHaveAttribute('href', '/planner');
    expect(screen.getByRole('link', { name: 'Map' })).toHaveAttribute('href', '/map');
    expect(screen.getByRole('link', { name: /Plan Your Trip/i })).toHaveAttribute(
      'href',
      '/planner',
    );

    const exploreCta = screen.getByRole('link', { name: /Explore Destinations/i });
    expect(exploreCta).toHaveAttribute('href', '/destinations');
    fireEvent.click(exploreCta);
    expect(screen.getByRole('heading', { name: 'Destinations Target' })).toBeInTheDocument();
  });

  it('renders cleanly with reduced motion and supports secondary CTA navigation', () => {
    mockMatchMedia(true);
    renderHeroWithNav();

    expect(screen.getByRole('heading', { level: 1, name: /^Sri Lanka$/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('link', { name: /Discover Our Story/i }));
    expect(screen.getByRole('heading', { name: 'About Story Target' })).toBeInTheDocument();
  });
});
