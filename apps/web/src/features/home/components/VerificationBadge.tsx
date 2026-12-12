import type { VerificationStatus } from '@sl-travel/shared-types';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { HOME_COPY } from '@/features/home/data/home.i18n';
import { useLanguage } from '@/hooks/useLanguage';

function verificationTone(status: VerificationStatus): BadgeTone {
  switch (status) {
    case 'OFFICIALLY_VERIFIED':
      return 'sage';
    case 'COMMUNITY_REPORTED':
      return 'info';
    case 'ESTIMATED':
    case 'OUTDATED':
      return 'warning';
    default:
      return 'neutral';
  }
}

export function VerificationBadge({
  status,
  className,
}: {
  status: VerificationStatus;
  className?: string;
}) {
  const { language } = useLanguage();
  const label = HOME_COPY[language].verificationLabels[status];

  return (
    <Badge tone={verificationTone(status)} className={className}>
      {label}
    </Badge>
  );
}

