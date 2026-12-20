import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PreferencesProvider } from '@/app/providers/PreferencesProvider';
import { AdminRoute, ProtectedRoute } from '@/features/auth/components/RouteGuards';
import { AccountPage } from '@/features/auth/pages/AccountPage';
import { AdminDashboardPage } from '@/features/auth/pages/AdminDashboardPage';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { RegisterPage } from '@/features/auth/pages/RegisterPage';
import { AuthProvider } from '@/features/auth/providers/AuthProvider';
import * as authService from '@/features/auth/services/auth.service';
import { sanitizeReturnTo } from '@/features/auth/utils/redirect.util';
import { ApiClientError } from '@/lib/api-client';

function renderAuthApp(
  initialEntries: string[],
  skipInitialRestore = true,
  reactStrictMode = false,
) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <PreferencesProvider>
      <QueryClientProvider client={client}>
        <AuthProvider skipInitialRestore={skipInitialRestore}>
          <MemoryRouter initialEntries={initialEntries}>
            <Routes>
              <Route path="/" element={<div>Home Destination</div>} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route element={<ProtectedRoute />}>
                <Route path="/account" element={<AccountPage />} />
                <Route path="/planner" element={<div>Planner Page</div>} />
              </Route>
              <Route element={<AdminRoute />}>
                <Route path="/admin" element={<AdminDashboardPage />} />
              </Route>
            </Routes>
          </MemoryRouter>
        </AuthProvider>
      </QueryClientProvider>
    </PreferencesProvider>,
    { reactStrictMode },
  );
}

describe('Auth UI, validation, guards & API integration', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('restores a protected URL with only one rotating refresh in Strict Mode', async () => {
    const user = {
      id: 'user-1',
      email: 'kasun@example.lk',
      fullName: 'Kasun Perera',
      role: 'USER' as const,
      preferredLanguage: 'en' as const,
      isActive: true,
      createdAt: '2026-12-12T00:00:00.000Z',
    };
    const refresh = vi.spyOn(authService, 'refreshSession').mockResolvedValue({
      user,
      tokens: { accessToken: 'access-jwt-token', expiresInSeconds: 900 },
    });
    vi.spyOn(authService, 'fetchCurrentUser').mockResolvedValue(user);
    renderAuthApp(['/planner'], false, true);

    expect(await screen.findByText('Planner Page')).toBeInTheDocument();
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it('validates login form fields and toggles password visibility accessibly', async () => {
    renderAuthApp(['/login']);

    const passwordInput = screen.getByLabelText(/^Password$/i) as HTMLInputElement;
    expect(passwordInput.type).toBe('password');

    const toggleButton = screen.getByRole('button', { name: /Show password/i });
    fireEvent.click(toggleButton);
    expect(passwordInput.type).toBe('text');
    expect(toggleButton).toHaveAttribute('aria-pressed', 'true');

    fireEvent.change(screen.getByLabelText(/Email address/i), {
      target: { value: 'invalid-email' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Log In/i }));

    expect(await screen.findByText(/Please enter a valid email address/i)).toBeInTheDocument();
    expect(await screen.findByText(/Password is required/i)).toBeInTheDocument();
  });

  it('shows loading and generic invalid credentials message on 401 login error', async () => {
    let rejectLogin!: (err: unknown) => void;
    vi.spyOn(authService, 'loginAccount').mockImplementation(
      () =>
        new Promise((_, reject) => {
          rejectLogin = reject;
        }),
    );

    renderAuthApp(['/login']);

    fireEvent.change(screen.getByLabelText(/Email address/i), {
      target: { value: 'kasun@example.lk' },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: 'WrongPassword123' },
    });

    const submitBtn = screen.getByRole('button', { name: /Log In/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(submitBtn).toBeDisabled();
      expect(screen.getByText(/Signing in\.\.\./i)).toBeInTheDocument();
    });

    rejectLogin(new ApiClientError('Invalid email or password', 401, 'UNAUTHORIZED'));

    expect(
      await screen.findByText(/Invalid email or password\. Please check your details/i),
    ).toBeInTheDocument();
    expect(submitBtn).not.toBeDisabled();
  });

  it('logs in successfully, fetches /users/me, and redirects to safe returnTo', async () => {
    const userSummary = {
      id: 'user-1',
      email: 'kasun@example.lk',
      fullName: 'Kasun Perera',
      role: 'USER' as const,
      preferredLanguage: 'en' as const,
      isActive: true,
      createdAt: '2026-12-12T00:00:00.000Z',
    };

    vi.spyOn(authService, 'loginAccount').mockResolvedValue({
      user: userSummary,
      tokens: { accessToken: 'access-jwt-token', expiresInSeconds: 900 },
    });
    vi.spyOn(authService, 'fetchCurrentUser').mockResolvedValue(userSummary);

    renderAuthApp(['/login?returnTo=%2Fplanner']);

    fireEvent.change(screen.getByLabelText(/Email address/i), {
      target: { value: 'kasun@example.lk' },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: 'StrongPassword123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Log In/i }));

    expect(await screen.findByText('Planner Page')).toBeInTheDocument();
  });

  it('validates registration fields, handles duplicate 409, and completes registration', async () => {
    renderAuthApp(['/register']);

    fireEvent.change(screen.getByLabelText(/Full name/i), { target: { value: 'A' } });
    fireEvent.change(screen.getByLabelText(/Email address/i), { target: { value: 'bad' } });
    fireEvent.change(screen.getByLabelText(/^Password$/i), { target: { value: 'weak' } });
    fireEvent.change(screen.getByLabelText(/Confirm password/i), {
      target: { value: 'different' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Create Account/i }));

    expect(await screen.findByText(/Full name must be at least 2 characters/i)).toBeInTheDocument();
    expect(await screen.findByText(/Please enter a valid email address/i)).toBeInTheDocument();
    expect(await screen.findByText(/Passwords do not match/i)).toBeInTheDocument();

    vi.spyOn(authService, 'registerAccount').mockRejectedValueOnce(
      new ApiClientError('Email exists', 409, 'CONFLICT'),
    );

    fireEvent.change(screen.getByLabelText(/Full name/i), {
      target: { value: 'Kasun Perera' },
    });
    fireEvent.change(screen.getByLabelText(/Email address/i), {
      target: { value: 'kasun@example.lk' },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: 'StrongPass123' },
    });
    fireEvent.change(screen.getByLabelText(/Confirm password/i), {
      target: { value: 'StrongPass123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Create Account/i }));

    expect(
      await screen.findByText(/An account with this email already exists/i),
    ).toBeInTheDocument();

    const createdUser = {
      id: 'user-2',
      email: 'new@example.lk',
      fullName: 'Nimal Silva',
      role: 'USER' as const,
      preferredLanguage: 'en' as const,
      isActive: true,
      createdAt: '2026-12-12T00:00:00.000Z',
    };
    vi.spyOn(authService, 'registerAccount').mockResolvedValueOnce({
      user: createdUser,
      tokens: { accessToken: 'new-jwt', expiresInSeconds: 900 },
    });
    vi.spyOn(authService, 'fetchCurrentUser').mockResolvedValueOnce(createdUser);

    fireEvent.change(screen.getByLabelText(/Email address/i), {
      target: { value: 'new@example.lk' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Create Account/i }));

    expect(await screen.findByText(/Account created/i)).toBeInTheDocument();
    expect(screen.getByText('new@example.lk')).toBeInTheDocument();
  });

  it('redirects unauthenticated /account to /login and blocks USER from /admin', async () => {
    renderAuthApp(['/account']);

    expect(await screen.findByRole('heading', { name: /Welcome back/i })).toBeInTheDocument();

    const normalUser = {
      id: 'user-1',
      email: 'user@example.lk',
      fullName: 'Normal User',
      role: 'USER' as const,
      preferredLanguage: 'en' as const,
      isActive: true,
      createdAt: '2026-12-12T00:00:00.000Z',
    };
    vi.spyOn(authService, 'refreshSession').mockResolvedValueOnce({
      user: normalUser,
      tokens: { accessToken: 'tok', expiresInSeconds: 900 },
    });
    vi.spyOn(authService, 'fetchCurrentUser').mockResolvedValueOnce(normalUser);

    renderAuthApp(['/admin'], false);
    expect(await screen.findByText(/Administrator Access Required/i)).toBeInTheDocument();
  });

  it('allows ADMIN user to view /admin and supports Sinhala toggle on auth screens', async () => {
    const adminUser = {
      id: 'admin-1',
      email: 'admin@example.lk',
      fullName: 'Admin User',
      role: 'ADMIN' as const,
      preferredLanguage: 'en' as const,
      isActive: true,
      createdAt: '2026-12-12T00:00:00.000Z',
    };
    vi.spyOn(authService, 'refreshSession').mockResolvedValueOnce({
      user: adminUser,
      tokens: { accessToken: 'admin-tok', expiresInSeconds: 900 },
    });
    vi.spyOn(authService, 'fetchCurrentUser').mockResolvedValueOnce(adminUser);
    vi.spyOn(authService, 'fetchAdminUsers').mockResolvedValueOnce([adminUser]);

    renderAuthApp(['/admin'], false);
    expect(await screen.findByText(/Admin User Directory/i)).toBeInTheDocument();
    expect(await screen.findByText('admin@example.lk')).toBeInTheDocument();

    renderAuthApp(['/login']);
    fireEvent.click(screen.getByRole('button', { name: /Switch language/i }));
    expect(await screen.findByRole('heading', { name: /නැවත සාදරයෙන් පිළිගනිමු/i })).toBeInTheDocument();
  });

  it('rejects external redirect targets in sanitizeReturnTo', () => {
    expect(sanitizeReturnTo('https://evil.example.com')).toBe('/');
    expect(sanitizeReturnTo('//evil.example.com')).toBe('/');
    expect(sanitizeReturnTo('/\\evil.example.com')).toBe('/');
    expect(sanitizeReturnTo('/login')).toBe('/');
    expect(sanitizeReturnTo('/account?tab=trips')).toBe('/account?tab=trips');
  });
});
