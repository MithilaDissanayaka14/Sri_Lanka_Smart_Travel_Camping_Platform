import { forwardRef, useState, type InputHTMLAttributes } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { AUTH_COPY } from '@/features/auth/data/auth.i18n';
import { useLanguage } from '@/hooks/useLanguage';
import { cn } from '@/utils/cn';

export interface PasswordFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
  error?: string;
  hint?: string;
}

export const PasswordField = forwardRef<HTMLInputElement, PasswordFieldProps>(
  function PasswordField({ id, label, error, hint, className, ...props }, ref) {
    const { language } = useLanguage();
    const copy = AUTH_COPY[language].passwordField;
    const [visible, setVisible] = useState(false);

    const errorId = error && id ? `${id}-error` : undefined;
    const hintId = hint && id ? `${id}-hint` : undefined;
    const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

    return (
      <div className="space-y-1.5">
        <label htmlFor={id} className="block text-sm font-semibold text-ink">
          {label}
        </label>
        <div className="relative">
          <input
            ref={ref}
            id={id}
            type={visible ? 'text' : 'password'}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
            className={cn(
              'w-full rounded-xl border bg-surface-elevated py-2.5 pr-12 pl-3.5 text-sm text-ink transition-colors placeholder:text-ink-muted/70 focus:bg-surface-card focus:outline-none disabled:cursor-not-allowed disabled:opacity-60',
              error
                ? 'border-red-600 focus:border-red-600 dark:border-red-400'
                : 'border-border hover:border-nature/60 focus:border-nature',
              className,
            )}
            {...props}
          />
          <button
            type="button"
            onClick={() => setVisible((prev) => !prev)}
            aria-label={visible ? copy.hide : copy.show}
            aria-pressed={visible}
            className="absolute top-1/2 right-1.5 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
          >
            {visible ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
        {hint && !error ? (
          <p id={hintId} className="text-xs leading-relaxed text-ink-muted">
            {hint}
          </p>
        ) : null}
        {error ? (
          <p
            id={errorId}
            role="alert"
            className="text-xs font-medium text-red-700 dark:text-red-400"
          >
            {error}
          </p>
        ) : null}
      </div>
    );
  },
);
