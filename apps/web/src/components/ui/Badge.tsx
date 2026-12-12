import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export type BadgeTone = 'forest' | 'sage' | 'gold' | 'neutral' | 'warning' | 'info' | 'danger';

interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}

const toneClasses: Record<BadgeTone, string> = {
  forest: 'bg-forest text-warm-white dark:bg-nature/30 dark:text-sage',
  sage: 'bg-sage/85 text-forest border border-nature/25 dark:bg-nature/20 dark:text-sage dark:border-nature/35',
  gold: 'bg-gold/20 text-amber-900 border border-gold/45 dark:bg-gold/15 dark:text-gold dark:border-gold/30',
  neutral: 'bg-surface-muted text-ink-muted border border-border',
  warning:
    'bg-amber-500/15 text-amber-900 border border-amber-500/35 dark:bg-amber-400/15 dark:text-amber-200 dark:border-amber-400/30',
  info: 'bg-sky-500/12 text-sky-900 border border-sky-500/30 dark:bg-sky-400/15 dark:text-sky-200 dark:border-sky-400/30',
  danger:
    'bg-red-500/12 text-red-800 border border-red-500/35 dark:bg-red-500/20 dark:text-red-200 dark:border-red-400/35',
};

export function Badge({ children, tone = 'neutral', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium tracking-tight',
        toneClasses[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
