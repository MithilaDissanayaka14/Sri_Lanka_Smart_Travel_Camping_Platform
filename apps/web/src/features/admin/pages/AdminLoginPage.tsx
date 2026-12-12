import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Compass, LockKeyhole, ShieldCheck } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { USER_ROLES } from '@sl-travel/shared-types';
import { z } from 'zod';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { PasswordField } from '@/features/auth/components/PasswordField';
import { useAuth } from '@/features/auth/hooks/useAuth';
import {
  fetchCurrentUser,
  loginAccount,
  logoutAccount,
} from '@/features/auth/services/auth.service';
import { sanitizeReturnTo } from '@/features/auth/utils/redirect.util';

const adminLoginSchema = z.object({
  email: z.string().trim().email('Enter a valid administrator email address'),
  password: z.string().min(1, 'Password is required'),
});

type AdminLoginFormValues = z.infer<typeof adminLoginSchema>;

export function AdminLoginPage() {
  const { user, isAuthenticated, setSession, clearSession } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [authError, setAuthError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  const returnTo = sanitizeReturnTo(searchParams.get('returnTo'));
  const adminTarget =
    returnTo.startsWith('/admin') && returnTo !== '/admin/login' ? returnTo : '/admin';

  useEffect(() => {
    if (isAuthenticated && user?.role === USER_ROLES.ADMIN) {
      navigate(adminTarget, { replace: true });
    }
  }, [isAuthenticated, user, navigate, adminTarget]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AdminLoginFormValues>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: AdminLoginFormValues) => {
    setAuthError(null);
    setIsVerifying(true);
    try {
      const session = await loginAccount(values);
      setSession(session);

      // Revalidate authoritative server-side user profile & role before entering Admin routes.
      const serverProfile = await fetchCurrentUser();
      if (serverProfile.role !== USER_ROLES.ADMIN) {
        try {
          await logoutAccount();
        } catch {
          // Ignore server errors while revoking unauthorized admin attempt
        }
        clearSession();
        setAuthError('Access denied: this account does not hold Administrator privileges.');
        return;
      }

      navigate(adminTarget, { replace: true });
    } catch {
      // Generic invalid-credentials feedback prevents account enumeration.
      setAuthError('Invalid administrator credentials or account unavailable.');
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-forest-deep px-4 py-10 text-ink sm:px-6">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-2.5 text-warm-white">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-nature text-white ring-1 ring-white/25">
            <Compass className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-heading text-base font-bold tracking-tight">SL Smart Travel</p>
            <p className="text-xs font-medium text-gold">Restricted Administration Portal</p>
          </div>
        </div>

        <Card className="border-white/10 p-6 shadow-2xl sm:p-8">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest text-gold">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-heading text-xl font-bold text-ink">Admin Sign In</h1>
              <p className="text-xs text-ink-muted">
                Authorized administrators provisioned via server bootstrap only
              </p>
            </div>
          </div>

          {authError ? (
            <Alert tone="error" className="mt-5">
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{authError}</span>
              </div>
            </Alert>
          ) : null}

          <form
            onSubmit={(e) => void handleSubmit(onSubmit)(e)}
            className="mt-6 space-y-4"
            noValidate
          >
            <Input
              id="admin-email"
              label="Administrator Email"
              type="email"
              autoComplete="username"
              placeholder="admin@example.lk"
              error={errors.email?.message}
              {...register('email')}
            />

            <PasswordField
              id="admin-password"
              label="Password"
              autoComplete="current-password"
              placeholder="Enter administrator password"
              error={errors.password?.message}
              {...register('password')}
            />

            <Button type="submit" className="w-full" disabled={isSubmitting || isVerifying}>
              <LockKeyhole className="mr-2 h-4 w-4" aria-hidden="true" />
              {isSubmitting || isVerifying
                ? 'Verifying credentials...'
                : 'Sign In to Admin Console'}
            </Button>
          </form>

          <div className="mt-6 rounded-xl border border-border bg-surface-elevated p-3.5 text-xs leading-relaxed text-ink-muted">
            Public registration is disabled for Administrator accounts. Password resets are managed
            through controlled server-side administration.
          </div>

          <div className="mt-5 text-center">
            <Link
              to="/"
              className="text-xs font-medium text-forest underline-offset-4 hover:underline dark:text-sage"
            >
              Return to public Sri Lanka Smart Travel site
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
