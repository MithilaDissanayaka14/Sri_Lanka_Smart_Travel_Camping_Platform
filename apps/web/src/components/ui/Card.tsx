import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/utils/cn';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  interactive?: boolean;
}

export function Card({ className, children, interactive = false, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-border bg-surface-card p-5 shadow-xs transition-all duration-300',
        interactive && 'hover:-translate-y-1 hover:border-nature/45 hover:shadow-lg',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
