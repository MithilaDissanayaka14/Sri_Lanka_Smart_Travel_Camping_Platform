import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { HomePage } from '@/features/home/HomePage';
import * as healthService from '@/services/health.service';

describe('HomePage', () => {
  it('renders the platform title and primary starter links', async () => {
    vi.spyOn(healthService, 'fetchApiHealth').mockResolvedValue({
      status: 'ok',
      service: 'sl-travel-api',
      version: '0.1.0',
      timestamp: '2026-01-01T00:00:00.000Z',
      checks: { database: 'up' },
    });

    const testQueryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={testQueryClient}>
        <MemoryRouter>
          <HomePage />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(
      screen.getByRole('heading', { name: /Sri Lanka Smart Travel & Camping Platform/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Explore Destinations/i })).toBeInTheDocument();
    expect(await screen.findByText(/Backend reachable/i)).toBeInTheDocument();
  });
});
