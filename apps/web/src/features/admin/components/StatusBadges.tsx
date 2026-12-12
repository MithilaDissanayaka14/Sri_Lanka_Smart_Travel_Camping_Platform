import type {
  ModerationStatus,
  OperationalStatus,
  ReviewModerationState,
  VerificationStatus,
  VisibilityStatus,
} from '@sl-travel/shared-types';
import { Badge } from '@/components/ui/Badge';

export function ModerationBadge({ status }: { status: ModerationStatus | ReviewModerationState }) {
  switch (status) {
    case 'APPROVED':
      return <Badge tone="forest">Moderation: Approved</Badge>;
    case 'REJECTED':
      return <Badge tone="danger">Moderation: Rejected</Badge>;
    case 'HIDDEN':
      return <Badge tone="neutral">Moderation: Hidden</Badge>;
    default:
      return <Badge tone="gold">Moderation: Pending</Badge>;
  }
}

export function OperationalBadge({ status }: { status: OperationalStatus }) {
  switch (status) {
    case 'ACTIVE':
      return <Badge tone="forest">Operational: Active</Badge>;
    case 'TEMPORARILY_CLOSED':
      return <Badge tone="gold">Operational: Temp. Closed</Badge>;
    case 'PERMANENTLY_CLOSED':
      return <Badge tone="danger">Operational: Archived</Badge>;
  }
}

export function VisibilityBadge({ status }: { status: VisibilityStatus }) {
  switch (status) {
    case 'PUBLIC':
      return <Badge tone="sage">Visibility: Public</Badge>;
    case 'RESTRICTED':
      return <Badge tone="gold">Visibility: Restricted</Badge>;
    case 'PROTECTED_SENSITIVE':
      return <Badge tone="gold">Visibility: Protected</Badge>;
    case 'PRIVATE':
      return <Badge tone="neutral">Visibility: Private</Badge>;
  }
}

export function VerificationStateBadge({ status }: { status: VerificationStatus }) {
  switch (status) {
    case 'OFFICIALLY_VERIFIED':
      return <Badge tone="forest">Verification: Official</Badge>;
    case 'COMMUNITY_REPORTED':
      return <Badge tone="sage">Verification: Community</Badge>;
    case 'ESTIMATED':
      return <Badge tone="gold">Verification: Estimated</Badge>;
    case 'OUTDATED':
      return <Badge tone="danger">Verification: Outdated</Badge>;
    default:
      return <Badge tone="neutral">Verification: Unverified</Badge>;
  }
}
