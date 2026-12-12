import { Camera } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';
import { cn } from '@/utils/cn';

interface MediaPlaceholderProps {
  title: string;
  className?: string;
  compact?: boolean;
}

export function MediaPlaceholder({ title, className, compact = false }: MediaPlaceholderProps) {
  const { language } = useLanguage();
  const label =
    language === 'si' ? 'සැබෑ ඡායාරූපය එක් කිරීමට නියමිතයි' : 'Authentic photograph pending upload';

  return (
    <div
      role="img"
      aria-label={`${title} — ${label}`}
      className={cn(
        'relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-forest via-[#234d39] to-[#34644b] p-4 text-center text-sage',
        className,
      )}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 320 180"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
        preserveAspectRatio="none"
      >
        <path d="M0 140 Q 75 95, 150 120 T 320 105 L 320 180 L 0 180 Z" fill="currentColor" />
        <path
          d="M0 155 Q 110 120, 210 142 T 320 132 L 320 180 L 0 180 Z"
          fill="currentColor"
          opacity="0.6"
        />
      </svg>

      <div className="relative z-10 flex flex-col items-center gap-2">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/12 text-gold ring-1 ring-white/20">
          <Camera className="h-5 w-5" aria-hidden="true" />
        </span>
        {!compact ? (
          <span className="max-w-[200px] text-[11px] font-medium text-sage/90">{label}</span>
        ) : null}
      </div>
    </div>
  );
}
