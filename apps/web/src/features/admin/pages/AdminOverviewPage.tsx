import {
  ClipboardCheck,
  Clock,
  FileSearch,
  MapPin,
  Megaphone,
  MessageSquareWarning,
  Plus,
  RefreshCw,
  Tent,
  Users,
} from 'lucide-react';
import { Link } from 'react-router';
import { LoadingState } from '@/components/common/LoadingState';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ModerationBadge } from '@/features/admin/components/StatusBadges';
import { useAdminOverviewQuery } from '@/features/admin/hooks/useAdminQueries';
import { useAuth } from '@/features/auth/hooks/useAuth';

export function AdminOverviewPage() {
  const { user } = useAuth();
  const overviewQuery = useAdminOverviewQuery();

  if (overviewQuery.isPending) {
    return <LoadingState label="Loading live platform metrics..." />;
  }

  if (overviewQuery.isError) {
    return (
      <Alert tone="error" title="Unable to load Admin overview">
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <span>{(overviewQuery.error as Error).message}</span>
          <Button size="sm" variant="secondary" onClick={() => void overviewQuery.refetch()}>
            <RefreshCw className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            Retry
          </Button>
        </div>
      </Alert>
    );
  }

  const { metrics, recentPendingSubmissions, recentAuditLogs, generatedAt } = overviewQuery.data;

  const statCards = [
    {
      label: 'Destinations',
      value: metrics.totalDestinations,
      sublabel: `${metrics.approvedDestinations} moderation-approved`,
      icon: MapPin,
      to: '/admin/destinations',
    },
    {
      label: 'Camping Sites',
      value: metrics.totalCampingSites,
      sublabel: `${metrics.approvedCampingSites} moderation-approved`,
      icon: Tent,
      to: '/admin/camping-sites',
    },
    {
      label: 'Pending Submissions',
      value: metrics.pendingSubmissions,
      sublabel: `${metrics.pendingModerationRecords} pending catalog items`,
      icon: ClipboardCheck,
      to: '/admin/submissions',
    },
    {
      label: 'Registered Users',
      value: metrics.totalUsers,
      sublabel: `${metrics.activeAdmins} active admin(s)`,
      icon: Users,
      to: '/admin/users',
    },
    {
      label: 'Reviews & Flags Pending',
      value: metrics.pendingReviews,
      sublabel: 'Awaiting moderation decision',
      icon: MessageSquareWarning,
      to: '/admin/reviews',
    },
    {
      label: 'Active Announcements',
      value: metrics.activeAnnouncements,
      sublabel: 'Platform operational notices',
      icon: Megaphone,
      to: '/admin/announcements',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome + Quick Actions */}
      <Card className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold tracking-wide text-nature uppercase">
            Signed in as {user?.email}
          </p>
          <h2 className="mt-1 font-heading text-2xl font-bold text-ink">
            Welcome back, {user?.fullName ?? 'Administrator'}
          </h2>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-muted">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            Live PostgreSQL snapshot generated at {new Date(generatedAt).toLocaleString()}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link to="/admin/destinations/new">
            <Button size="sm">
              <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
              Add Destination
            </Button>
          </Link>
          <Link to="/admin/camping-sites/new">
            <Button size="sm" variant="secondary">
              <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
              Add Camping Site
            </Button>
          </Link>
          <Link to="/admin/submissions">
            <Button size="sm" variant="secondary">
              Review Submissions
            </Button>
          </Link>
        </div>
      </Card>

      {/* Metrics Grid — strict real DB counts */}
      <section aria-label="Platform metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.label} to={card.to} className="group">
              <Card className="h-full p-5 transition-colors group-hover:border-forest/40">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-ink-muted uppercase">{card.label}</p>
                    <p className="mt-2 font-heading text-3xl font-bold text-ink">{card.value}</p>
                    <p className="mt-1 text-xs text-ink-muted">{card.sublabel}</p>
                  </div>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sage/50 text-forest dark:bg-forest/50 dark:text-sage">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>
              </Card>
            </Link>
          );
        })}
      </section>

      {/* Queue Preview + Recent Audit Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ClipboardCheck className="h-4 w-4 text-nature" aria-hidden="true" />
              <h3 className="font-heading text-base font-bold text-ink">
                Pending Moderation Queue
              </h3>
            </div>
            <Link
              to="/admin/submissions"
              className="text-xs font-semibold text-forest hover:underline dark:text-sage"
            >
              Open queue
            </Link>
          </div>

          {recentPendingSubmissions.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-border p-6 text-center text-sm text-ink-muted">
              No pending community submissions in queue right now.
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-border">
              {recentPendingSubmissions.map((sub) => (
                <li key={sub.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">{sub.titleEn}</p>
                    <p className="text-xs text-ink-muted">
                      {sub.entityType} · {sub.districtEn} ·{' '}
                      {new Date(sub.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <ModerationBadge status={sub.status} />
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileSearch className="h-4 w-4 text-nature" aria-hidden="true" />
              <h3 className="font-heading text-base font-bold text-ink">Recent Audit Activity</h3>
            </div>
            <Link
              to="/admin/audit-logs"
              className="text-xs font-semibold text-forest hover:underline dark:text-sage"
            >
              View full log
            </Link>
          </div>

          {recentAuditLogs.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-border p-6 text-center text-sm text-ink-muted">
              No admin audit events recorded yet.
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-border">
              {recentAuditLogs.map((log) => (
                <li key={log.id} className="py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge tone="neutral">{log.action}</Badge>
                    <span className="text-[11px] text-ink-muted">
                      {new Date(log.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-ink">{log.summary}</p>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    Actor: {log.actorEmail ?? 'System'} · {log.entityType}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
