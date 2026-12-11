import { ArrowLeft } from 'lucide-react';
import { Link, useSearchParams } from 'react-router';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

interface FeaturePlaceholderPageProps {
  title: string;
  description: string;
}

export function FeaturePlaceholderPage({ title, description }: FeaturePlaceholderPageProps) {
  const [searchParams] = useSearchParams();
  const entries = Array.from(searchParams.entries());

  return (
    <Card className="mx-auto max-w-2xl p-8">
      <Badge tone="sage">Route Placeholder</Badge>
      <h1 className="mt-3 font-heading text-2xl font-bold text-ink sm:text-3xl">{title}</h1>
      <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">{description}</p>

      {entries.length > 0 ? (
        <div className="mt-5 rounded-xl border border-border bg-surface-elevated p-4">
          <p className="text-xs font-semibold tracking-wider text-nature uppercase dark:text-gold">
            Passed Parameters
          </p>
          <dl className="mt-2 grid gap-1.5 text-sm sm:grid-cols-2">
            {entries.map(([key, value]) => (
              <div key={`${key}-${value}`} className="flex items-center gap-2">
                <dt className="font-medium text-ink">{key}:</dt>
                <dd className="text-ink-muted">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}

      <div className="mt-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface-card px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-surface-elevated"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Home</span>
        </Link>
      </div>
    </Card>
  );
}
