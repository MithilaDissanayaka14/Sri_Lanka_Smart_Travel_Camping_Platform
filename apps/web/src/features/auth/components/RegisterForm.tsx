import { useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Loader2, UserPlus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { PasswordField } from '@/features/auth/components/PasswordField';
import { AUTH_COPY } from '@/features/auth/data/auth.i18n';
import { useRegister } from '@/features/auth/hooks/useRegister';
import {
  createRegisterSchema,
  type RegisterFormValues,
} from '@/features/auth/schemas/auth.schemas';
import { sanitizeReturnTo } from '@/features/auth/utils/redirect.util';
import { useLanguage } from '@/hooks/useLanguage';
import { ApiClientError } from '@/lib/api-client';

export function RegisterForm() {
  const { language } = useLanguage();
  const copy = AUTH_COPY[language];
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const registerMutation = useRegister();

  const [serverError, setServerError] = useState<string | null>(null);
  const [createdEmail, setCreatedEmail] = useState<string | null>(null);
  const returnTo = sanitizeReturnTo(searchParams.get('returnTo'));

  const schema = useMemo(() => createRegisterSchema(copy), [copy]);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      const session = await registerMutation.mutateAsync({
        fullName: values.fullName.trim(),
        email: values.email.trim().toLowerCase(),
        password: values.password,
        preferredLanguage: language,
      });
      setCreatedEmail(session.user.email);
    } catch (error) {
      if (error instanceof ApiClientError) {
        if (error.statusCode === 409) {
          setServerError(copy.register.duplicateEmail);
        } else if (error.statusCode === 429) {
          setServerError(copy.register.rateLimited);
        } else if (error.statusCode === 0 || error.code === 'NETWORK_ERROR') {
          setServerError(copy.register.networkError);
        } else {
          setServerError(error.message);
        }
      } else {
        setServerError(copy.register.networkError);
      }
    }
  };

  if (createdEmail) {
    const nextDestination = returnTo !== '/' ? returnTo : '/account';
    return (
      <div className="space-y-6">
        <Alert tone="success" title={copy.register.successTitle}>
          <p>{copy.register.successBody}</p>
          <p className="mt-1 font-medium">{createdEmail}</p>
        </Alert>

        <Button
          type="button"
          size="lg"
          onClick={() => navigate(nextDestination, { replace: true })}
          className="w-full bg-forest text-warm-white hover:bg-nature dark:bg-nature dark:text-white dark:hover:bg-nature-dark"
        >
          <span>{copy.register.continueButton}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    );
  }

  const loginHref = returnTo !== '/' ? `/login?returnTo=${encodeURIComponent(returnTo)}` : '/login';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {copy.register.title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">{copy.register.subtitle}</p>
      </div>

      {serverError ? <Alert tone="error">{serverError}</Alert> : null}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input
          id="register-full-name"
          type="text"
          autoComplete="name"
          label={copy.register.fullNameLabel}
          placeholder={copy.register.fullNamePlaceholder}
          disabled={registerMutation.isPending}
          error={errors.fullName?.message}
          {...register('fullName')}
        />

        <Input
          id="register-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          label={copy.register.emailLabel}
          placeholder={copy.register.emailPlaceholder}
          disabled={registerMutation.isPending}
          error={errors.email?.message}
          {...register('email')}
        />

        <PasswordField
          id="register-password"
          autoComplete="new-password"
          label={copy.register.passwordLabel}
          placeholder={copy.register.passwordPlaceholder}
          hint={copy.register.passwordGuidance}
          disabled={registerMutation.isPending}
          error={errors.password?.message}
          {...register('password')}
        />

        <PasswordField
          id="register-confirm-password"
          autoComplete="new-password"
          label={copy.register.confirmPasswordLabel}
          placeholder={copy.register.confirmPasswordPlaceholder}
          disabled={registerMutation.isPending}
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        <p className="text-xs leading-relaxed text-ink-muted">
          {copy.register.termsNotePrefix}{' '}
          <Link to="/terms" className="underline hover:text-ink">
            {copy.register.termsLink}
          </Link>{' '}
          {copy.register.andText}{' '}
          <Link to="/privacy" className="underline hover:text-ink">
            {copy.register.privacyLink}
          </Link>
          .
        </p>

        <Button
          type="submit"
          size="lg"
          disabled={registerMutation.isPending}
          className="w-full bg-forest text-warm-white hover:bg-nature dark:bg-nature dark:text-white dark:hover:bg-nature-dark"
        >
          {registerMutation.isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>{copy.register.submitting}</span>
            </>
          ) : (
            <>
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              <span>{copy.register.submit}</span>
            </>
          )}
        </Button>
      </form>

      <p className="border-t border-border pt-4 text-center text-sm text-ink-muted">
        {copy.register.existingUserPrompt}{' '}
        <Link
          to={loginHref}
          className="font-semibold text-forest underline-offset-4 hover:underline dark:text-gold"
        >
          {copy.register.loginLink}
        </Link>
      </p>
    </div>
  );
}
