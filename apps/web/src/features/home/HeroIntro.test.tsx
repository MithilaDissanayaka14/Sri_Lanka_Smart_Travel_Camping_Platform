import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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
              <Route path="/explore" element={<h1>Destinations Target</h1>} />
              <Route path="/camping" element={<h1>Experiences Target</h1>} />
              <Route path="/about" element={<h1>About Story Target</h1>} />
              <Route path="/contact" element={<h1>Contact Target</h1>} />
              <Route path="/planner" element={<h1>Planner Target</h1>} />
            </Routes>
          </MemoryRouter>
        </AuthProvider>
      </QueryClientProvider>
    </PreferencesProvider>,
  );
}

describe('Cinematic Intro Video & Sigiriya Hero Section', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
    mockMatchMedia(false);
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('autoplays muted intro video once and transitions smoothly to Sigiriya Hero when ended', async () => {
    vi.useFakeTimers();
    renderHeroWithNav();

    const overlay = screen.getByTestId('hero-intro-overlay');
    expect(overlay).toBeInTheDocument();

    const video = overlay.querySelector('video') as HTMLVideoElement;
    expect(video).toBeTruthy();
    expect(video.getAttribute('src')).toBe('/videos/sri-lanka-intro.mp4');
    expect(video.muted).toBe(true);
    expect(video.playsInline).toBe(true);
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(1);

    // Ends cleanly -> fades and removes overlay without replaying
    fireEvent.ended(video);
    act(() => {
      vi.advanceTimersByTime(700);
    });

    expect(screen.queryByTestId('hero-intro-overlay')).not.toBeInTheDocument();

    const heroImg = screen.getByAltText(/Sigiriya Rock Fortress/i) as HTMLImageElement;
    expect(heroImg.getAttribute('src')).toBe('/hero%20section.png');

    // Verify re-render (language toggle) never restarts intro video
    fireEvent.click(screen.getByRole('button', { name: /Switch language/i }));
    expect(screen.queryByTestId('hero-intro-overlay')).not.toBeInTheDocument();
  });

  it('transitions immediately on Skip Intro click and exposes required Navbar & CTA links', () => {
    vi.useFakeTimers();
    renderHeroWithNav();

    const skipButton = screen.getByRole('button', { name: /Skip Intro/i });
    fireEvent.click(skipButton);

    act(() => {
      vi.advanceTimersByTime(700);
    });

    expect(screen.queryByTestId('hero-intro-overlay')).not.toBeInTheDocument();
    expect(screen.getByText(/Discover the Beauty of/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: /^Sri Lanka$/i })).toBeInTheDocument();
    expect(
      screen.getByText(/Explore breathtaking landscapes, unforgettable adventures/i),
    ).toBeInTheDocument();

    // Navbar links
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Destinations' })).toHaveAttribute('href', '/explore');
    expect(screen.getByRole('link', { name: 'Experiences' })).toHaveAttribute('href', '/camping');
    expect(screen.getByRole('link', { name: 'About Us' })).toHaveAttribute('href', '/about');
    expect(screen.getByRole('link', { name: 'Contact' })).toHaveAttribute('href', '/contact');
    expect(screen.getByRole('link', { name: /Plan Your Trip/i })).toHaveAttribute(
      'href',
      '/planner',
    );

    // Hero CTAs navigate to valid routes
    fireEvent.click(screen.getByRole('link', { name: /Explore Destinations/i }));
    expect(screen.getByRole('heading', { name: 'Destinations Target' })).toBeInTheDocument();
  });

  it('reveals Hero automatically when autoplay promise rejects or video fires error', async () => {
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockRejectedValueOnce(
      new Error('NotAllowedError'),
    );

    renderHeroWithNav();
    await act(async () => {
      await Promise.resolve();
    });
    expect(screen.queryByTestId('hero-intro-overlay')).not.toBeInTheDocument();

    // Reset play spy to resolve, then simulate media error event
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValueOnce(undefined);
    const view2 = renderHeroWithNav();
    const video = view2.getAllByTestId('hero-intro-overlay')[0]!.querySelector('video')!;
    fireEvent.error(video);
    expect(screen.queryByTestId('hero-intro-overlay')).not.toBeInTheDocument();
  });

  it('skips intro video immediately when prefers-reduced-motion is enabled', () => {
    mockMatchMedia(true);
    renderHeroWithNav();

    expect(screen.queryByTestId('hero-intro-overlay')).not.toBeInTheDocument();
    expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
    expect(screen.getByRole('heading', { level: 1, name: /^Sri Lanka$/i })).toBeInTheDocument();

    // Secondary CTA works
    fireEvent.click(screen.getByRole('link', { name: /Discover Our Story/i }));
    expect(screen.getByRole('heading', { name: 'About Story Target' })).toBeInTheDocument();
  });
});
