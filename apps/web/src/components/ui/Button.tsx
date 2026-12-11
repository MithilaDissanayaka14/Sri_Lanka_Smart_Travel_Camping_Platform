import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/utils/cn';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'gold' | 'glass';
type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-nature text-white shadow-sm hover:bg-nature-dark hover:-translate-y-0.5 hover:shadow-md active:translate-y-0',
  secondary:
    'border border-border bg-surface-card text-ink hover:bg-surface-elevated hover:-translate-y-0.5 active:translate-y-0',
  ghost: 'text-ink-muted hover:bg-surface-muted hover:text-ink',
  gold: 'bg-gold text-forest-deep font-semibold shadow-sm hover:bg-gold/90 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0',
  glass:
    'border border-white/25 bg-white/12 text-white backdrop-blur-md hover:bg-white/20 hover:-translate-y-0.5 active:translate-y-0',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-sm rounded-lg',
  md: 'px-4 py-2.5 text-sm rounded-xl',
  lg: 'px-6 py-3 text-base rounded-xl',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex cursor-pointer items-center justify-center gap-2 font-medium transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50',
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
