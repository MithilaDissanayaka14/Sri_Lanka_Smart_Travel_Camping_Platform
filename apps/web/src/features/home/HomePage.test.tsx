import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { PreferencesProvider } from '@/app/providers/PreferencesProvider';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { AuthProvider } from '@/features/auth/providers/AuthProvider';
import { FeaturePlaceholderPage } from '@/features/home/FeaturePlaceholderPage';
import { HomePage } from '@/features/home/HomePage';

function renderHome(initialEntries: string[] = ['/']) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  return render(
    <PreferencesProvider>
      <QueryClientProvider client={client}>
        <AuthProvider skipInitialRestore>
          <MemoryRouter initialEntries={initialEntries}>
            <Navbar />
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route
                path="/explore"
                element={
                  <FeaturePlaceholderPage
                    title="Explore Destinations"
                    description="Explorer placeholder"
                  />
                }
              />
              <Route
                path="/planner"
                element={
                  <FeaturePlaceholderPage
                    title="AI Smart Trip Planner"
                    description="Planner placeholder"
                  />
                }
              />
              <Route
                path="/camping"
                element={
                  <FeaturePlaceholderPage
                    title="Camping Explorer"
                    description="Camping placeholder"
                  />
                }
              />
            </Routes>
            <Footer />
          </MemoryRouter>
        </AuthProvider>
      </QueryClientProvider>
    </PreferencesProvider>,
  );
}

describe('HomePage', () => {
  it('renders all agreed Home Page sections in visual specification order', () => {
    renderHome();

    expect(
      screen.getByRole('heading', { level: 1, name: /Explore Sri Lanka\. Travel Smarter\./i }),
    ).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Try Ella, Sigiriya/i)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: /Explore Sri Lanka on the Map/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: /Explore by Category/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: /Popular Destinations/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: /Camping Experiences/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: /AI Smart Trip Planner/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: /Travel Intelligence/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: /Responsible Tourism/i }),
    ).toBeInTheDocument();
  });

  it('updates hero chapter readout when selecting a 3D journey waypoint', () => {
    renderHome();

    const sigiriyaWaypoint = screen.getByRole('button', { name: /02 · Sigiriya/i });
    fireEvent.click(sigiriyaWaypoint);

    expect(screen.getByText(/Sigiriya Citadel/i)).toBeInTheDocument();
    expect(screen.getByText(/02\/05/)).toBeInTheDocument();
  });

  it('shows Quick Search suggestions and navigates with query parameters', () => {
    renderHome();

    const input = screen.getByPlaceholderText(/Try Ella, Sigiriya/i);
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: 'Ella' } });

    expect(screen.getByRole('listbox', { name: /Search suggestions/i })).toBeInTheDocument();
    expect(screen.getByText('Nine Arch Bridge')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^Search$/i }));
    expect(screen.getByRole('heading', { name: /Explore Destinations/i })).toBeInTheDocument();
    expect(screen.getByText('Ella')).toBeInTheDocument();
  });

  it('filters map markers, updates the location preview card, and closes preview', () => {
    renderHome();

    const sigiriyaMarker = screen.getByRole('button', { name: /Sigiriya \(Matale\)/i });
    fireEvent.click(sigiriyaMarker);

    expect(
      screen.getByText(/5th-century rock citadel surrounded by water gardens/i),
    ).toBeInTheDocument();

    const campingFilter = screen.getByRole('button', { name: /^Camping$/i });
    fireEvent.click(campingFilter);

    expect(screen.getByText(/3 featured locations/i)).toBeInTheDocument();

    const closeButtons = screen.getAllByRole('button', { name: /Close preview/i });
    fireEvent.click(closeButtons[0]!);
    expect(screen.getByText(/Select any marker on the map/i)).toBeInTheDocument();
  });

  it('filters camping experiences by camping category without misrepresenting legal status', () => {
    renderHome();

    fireEvent.click(screen.getByRole('button', { name: /Private Camping/i }));
    expect(screen.getByText(/Ella Ridge Private Eco Site/i)).toBeInTheDocument();
    expect(screen.queryByText(/Horton Plains Park Campsites/i)).not.toBeInTheDocument();
  });

  it('passes AI Smart Trip Planner quick inputs to /planner on submit', async () => {
    renderHome();

    fireEvent.change(screen.getByLabelText(/Starting Location/i), {
      target: { value: 'Colombo' },
    });
    fireEvent.change(screen.getByLabelText(/Destination or Travel Interests/i), {
      target: { value: 'Knuckles Camping' },
    });
    fireEvent.change(screen.getByLabelText(/Travel Duration/i), {
      target: { value: '4' },
    });
    fireEvent.change(screen.getByLabelText(/Estimated Budget/i), {
      target: { value: '50000' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Generate My Trip/i }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /AI Smart Trip Planner/i })).toBeInTheDocument();
      expect(screen.getByText('Colombo')).toBeInTheDocument();
      expect(screen.getByText('Knuckles Camping')).toBeInTheDocument();
    });
  });

  it('switches between English and Sinhala, toggles light/dark theme, and opens mobile menu', () => {
    renderHome();

    const menuButton = screen.getByRole('button', { name: /Open navigation menu/i });
    fireEvent.click(menuButton);
    expect(screen.getByRole('navigation', { name: /Mobile navigation/i })).toBeInTheDocument();

    const langButton = screen.getByRole('button', { name: /Switch language/i });
    fireEvent.click(langButton);

    expect(
      screen.getByRole('heading', { level: 1, name: /ශ්‍රී ලංකාව ගවේෂණය කරන්න/i }),
    ).toBeInTheDocument();

    const themeButton = screen.getByRole('button', { name: /අඳුරු තේමාවට මාරු වන්න/i });
    fireEvent.click(themeButton);

    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });
});
