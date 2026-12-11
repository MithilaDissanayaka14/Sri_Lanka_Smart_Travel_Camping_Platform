import type { ReactNode } from 'react';
import { useInView } from '@/hooks/useInView';
import { cn } from '@/utils/cn';

interface RevealProps {
  children: ReactNode;
  className?: string;
}

export function Reveal({ children, className }: RevealProps) {
  const { ref, isVisible } = useInView();

  return (
    <div ref={ref} className={cn('reveal-section', isVisible && 'is-visible', className)}>
      {children}
    </div>
  );
}
