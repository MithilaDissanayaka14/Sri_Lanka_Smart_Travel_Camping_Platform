import { useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, LogIn } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { PasswordField } from '@/features/auth/components/PasswordField';
import { AUTH_COPY } from '@/features/auth/data/auth.i18n';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useLogin } from '@/features/auth/hooks/useLogin';
import { createLoginSchema, type LoginFormValues } from '@/features/auth/schemas/auth.schemas';
import { sanitizeReturnTo } from '@/features/auth/utils/redirect.util';
import { useLanguage } from '@/hooks/useLanguage';
import { ApiClientError } from '@/lib/api-client';

export function LoginForm() {
  const { language } = useLanguage();
  const copy = AUTH_COPY[language];
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isAuthenticated, user } = useAuth();
  const loginMutation = useLogin();

  const [serverError, setServerError] = useState<string | null>(null);
  const returnTo = sanitizeReturnTo(searchParams.get('returnTo'));

  const schema = useMemo(() => createLoginSchema(copy), [copy]);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      await loginMutation.mutateAsync({
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });
      navigate(returnTo, { replace: true });
    } catch (error) {
      if (error instanceof ApiClientError) {
        if (error.statusCode === 401) {
          setServerError(copy.login.invalidCredentials);
        } else if (error.statusCode === 429) {
          setServerError(copy.login.rateLimited);
        } else if (error.statusCode === 0 || error.code === 'NETWORK_ERROR') {
          setServerError(copy.login.networkError);
        } else {
          setServerError(error.message);
        }
      } else {
        setServerError(copy.login.networkError);
      }
    }
  };

  if (isAuthenticated && user) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-bold text-ink sm:text-3xl">
            {copy.login.title}
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted">{user.email}</p>
        </div>

        <Alert tone="success" title={copy.login.alreadySignedIn}>
          <Link to={returnTo} className="font-semibold underline">
            {copy.login.continueLink}
          </Link>
        </Alert>
      </div>
    );
  }

  const registerHref =
    returnTo !== '/' ? `/register?returnTo=${encodeURIComponent(returnTo)}` : '/register';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {copy.login.title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">{copy.login.subtitle}</p>
      </div>

      {serverError ? <Alert tone="error">{serverError}</Alert> : null}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input
          id="login-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          label={copy.login.emailLabel}
          placeholder={copy.login.emailPlaceholder}
          disabled={loginMutation.isPending}
          error={errors.email?.message}
          {...register('email')}
        />

        <PasswordField
          id="login-password"
          autoComplete="current-password"
          label={copy.login.passwordLabel}
          placeholder={copy.login.passwordPlaceholder}
          disabled={loginMutation.isPending}
          error={errors.password?.message}
          {...register('password')}
        />

        <Button
          type="submit"
          size="lg"
          disabled={loginMutation.isPending}
          className="mt-2 w-full bg-forest text-warm-white hover:bg-nature dark:bg-nature dark:text-white dark:hover:bg-nature-dark"
        >
          {loginMutation.isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>{copy.login.submitting}</span>
            </>
          ) : (
            <>
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>{copy.login.submit}</span>
            </>
          )}
        </Button>
      </form>

      <p className="border-t border-border pt-4 text-center text-sm text-ink-muted">
        {copy.login.newUserPrompt}{' '}
        <Link
          to={registerHref}
          className="font-semibold text-forest underline-offset-4 hover:underline dark:text-gold"
        >
          {copy.login.createAccountLink}
        </Link>
      </p>
    </div>
  );
}
