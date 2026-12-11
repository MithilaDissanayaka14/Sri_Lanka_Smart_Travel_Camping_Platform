import { Link } from 'react-router';
import { Card } from '@/components/ui/Card';

interface FeaturePlaceholderPageProps {
  title: string;
  description: string;
}

export function FeaturePlaceholderPage({ title, description }: FeaturePlaceholderPageProps) {
  return (
    <Card className="mx-auto max-w-2xl p-8">
      <h1 className="text-2xl font-bold text-ink">{title}</h1>
      <p className="mt-3 text-sm text-ink-muted">{description}</p>
      <div className="mt-6">
        <Link
          to="/"
          className="inline-flex items-center rounded-lg border border-border px-3.5 py-2 text-sm font-medium text-ink hover:bg-slate-50"
        >
          Back to Home
        </Link>
      </div>
    </Card>
  );
}
