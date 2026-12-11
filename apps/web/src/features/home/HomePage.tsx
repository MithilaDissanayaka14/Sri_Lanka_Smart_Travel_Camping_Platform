import { useQuery } from '@tanstack/react-query';
import { Compass, MapPin, ShieldCheck, Tent } from 'lucide-react';
import { Link } from 'react-router';
import { Card } from '@/components/ui/Card';
import { LoadingState } from '@/components/common/LoadingState';
import { fetchApiHealth } from '@/services/health.service';

export function HomePage() {
  const healthQuery = useQuery({
    queryKey: ['api-health'],
    queryFn: fetchApiHealth,
    retry: false,
  });

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-border bg-surface-card p-8 shadow-xs">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-800">
          <Compass className="h-3.5 w-3.5" aria-hidden="true" />
          Architecture Baseline Ready
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Sri Lanka Smart Travel &amp; Camping Platform
        </h1>
        <p className="mt-3 max-w-2xl text-base text-ink-muted">
          Production-oriented monorepo foundation for destination discovery, interactive mapping,
          camping intelligence, weather readiness, and smart trip planning across Sri Lanka.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 rounded-lg bg-brand-800 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-700"
          >
            <MapPin className="h-4 w-4" aria-hidden="true" />
            Explore Destinations
          </Link>
          <Link
            to="/camping"
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface-card px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-slate-50"
          >
            <Tent className="h-4 w-4" aria-hidden="true" />
            Camping Sites
          </Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <Card>
          <div className="flex items-center gap-2 text-sm font-semibold text-ink">
            <MapPin className="h-4 w-4 text-brand-700" aria-hidden="true" />
            <span>Geospatial Ready</span>
          </div>
          <p className="mt-2 text-sm text-ink-muted">
            PostgreSQL + PostGIS foundation prepared for spatial queries and route intelligence.
          </p>
        </Card>

        <Card>
          <div className="flex items-center gap-2 text-sm font-semibold text-ink">
            <ShieldCheck className="h-4 w-4 text-brand-700" aria-hidden="true" />
            <span>Modular Security</span>
          </div>
          <p className="mt-2 text-sm text-ink-muted">
            NestJS API with strict env validation, RBAC guards, rate limiting, and signed uploads.
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between text-sm font-semibold text-ink">
            <span>API Health</span>
            {healthQuery.isSuccess ? (
              <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-700">
                {healthQuery.data.status.toUpperCase()}
              </span>
            ) : null}
          </div>
          {healthQuery.isPending ? (
            <LoadingState label="Checking API..." />
          ) : healthQuery.isSuccess ? (
            <p className="mt-2 text-sm text-ink-muted">
              Backend reachable • DB: {healthQuery.data.checks.database}
            </p>
          ) : (
            <p className="mt-2 text-sm text-ink-muted">
              Backend API offline in standalone preview. Start `apps/api` to verify
              `/api/v1/health`.
            </p>
          )}
        </Card>
      </section>
    </div>
  );
}
