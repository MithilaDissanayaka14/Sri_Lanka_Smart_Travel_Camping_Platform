import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { KeyRound, LogOut, ShieldCheck } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { z } from 'zod';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PasswordField } from '@/features/auth/components/PasswordField';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useLogout } from '@/features/auth/hooks/useLogout';
import { changeAccountPassword } from '@/features/auth/services/auth.service';

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(8, 'Enter your current password'),
    newPassword: z
      .string()
      .min(8, 'New password must be at least 8 characters')
      .max(128)
      .regex(/^(?=.*[A-Za-z])(?=.*\d).{8,128}$/, 'Include at least one letter and one number'),
    confirmPassword: z.string(),
  })
  .refine((vals) => vals.newPassword === vals.confirmPassword, {
    message: 'Confirmation does not match new password',
    path: ['confirmPassword'],
  });

type ChangePasswordValues = z.infer<typeof changePasswordSchema>;

export function AdminSettingsPage() {
  const { user, setSession } = useAuth();
  const logoutMutation = useLogout();
  const navigate = useNavigate();
  const [statusMessage, setStatusMessage] = useState<{
    tone: 'success' | 'error';
    text: string;
  } | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: ChangePasswordValues) => {
    setStatusMessage(null);
    try {
      const updatedSession = await changeAccountPassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      setSession(updatedSession);
      reset();
      setStatusMessage({
        tone: 'success',
        text: 'Password updated cleanly. All previous refresh tokens were revoked and a fresh session was issued.',
      });
    } catch (err) {
      setStatusMessage({
        tone: 'error',
        text: (err as Error).message,
      });
    }
  };

  const handleSignOut = async () => {
    await logoutMutation.mutateAsync();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Card className="p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest text-gold">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-heading text-lg font-bold text-ink">
                {user?.fullName ?? 'Platform Administrator'}
              </h2>
              <p className="text-sm text-ink-muted">{user?.email}</p>
            </div>
          </div>
          <Badge tone="gold">{user?.role ?? 'ADMIN'}</Badge>
        </div>

        <div className="mt-5 grid gap-4 border-t border-border pt-4 text-xs text-ink-muted sm:grid-cols-3">
          <div>
            <p className="font-semibold text-ink">Account Status</p>
            <p>{user?.isActive ? 'Active' : 'Inactive'}</p>
          </div>
          <div>
            <p className="font-semibold text-ink">Preferred Language</p>
            <p className="uppercase">{user?.preferredLanguage ?? 'en'}</p>
          </div>
          <div>
            <p className="font-semibold text-ink">Provisioned On</p>
            <p>{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}</p>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-nature" aria-hidden="true" />
          <h3 className="font-heading text-base font-bold text-ink">
            Rotate Administrator Password
          </h3>
        </div>
        <p className="mt-1 text-xs text-ink-muted">
          Always rotate your initial bootstrap password after first sign-in. Prior refresh sessions
          are revoked upon rotation and logged in the audit trail.
        </p>

        {statusMessage ? (
          <Alert tone={statusMessage.tone} className="mt-4">
            {statusMessage.text}
          </Alert>
        ) : null}

        <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} className="mt-4 space-y-4">
          <PasswordField
            id="current-password"
            label="Current Password"
            autoComplete="current-password"
            error={errors.currentPassword?.message}
            {...register('currentPassword')}
          />

          <PasswordField
            id="new-password"
            label="New Password"
            autoComplete="new-password"
            error={errors.newPassword?.message}
            {...register('newPassword')}
          />

          <PasswordField
            id="confirm-password"
            label="Confirm New Password"
            autoComplete="new-password"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => void handleSignOut()}>
              <LogOut className="mr-1.5 h-4 w-4" aria-hidden="true" />
              Sign out &amp; Revoke Session
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Updating password...' : 'Update Password'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
