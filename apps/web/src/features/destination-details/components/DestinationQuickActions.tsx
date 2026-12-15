import { useState } from 'react';
import { Share2, Copy } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useLanguage } from '@/hooks/useLanguage';
import { DETAILS_COPY } from '../details.i18n';

export function DestinationQuickActions({ slug, name }: { slug: string; name: string }) {
  const { language } = useLanguage(),
    copy = DETAILS_COPY[language];
  const [feedback, setFeedback] = useState<'copied' | 'shared' | 'shareFailed' | null>(null);
  const [manual, setManual] = useState(false),
    [busy, setBusy] = useState(false);
  const canonical = new URL(`/destinations/${encodeURIComponent(slug)}`, window.location.origin)
    .href;
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(canonical);
      setFeedback('copied');
      setManual(false);
    } catch {
      setFeedback('shareFailed');
      setManual(true);
    }
  };
  const share = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      if (typeof navigator.share === 'function') {
        try {
          await navigator.share({ title: name, url: canonical });
          setFeedback('shared');
          return;
        } catch (error) {
          if (error && typeof error === 'object' && 'name' in error && error.name === 'AbortError')
            return;
        }
      }
      await copyLink();
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          className="min-h-11"
          disabled={busy}
          onClick={() => void share()}
        >
          <Share2 className="h-4 w-4" aria-hidden="true" />
          {copy.share}
        </Button>
        <Button variant="secondary" className="min-h-11" onClick={() => void copyLink()}>
          <Copy className="h-4 w-4" aria-hidden="true" />
          {copy.copy}
        </Button>
      </div>
      <p role="status" aria-live="polite" className="text-sm text-ink-muted">
        {feedback ? copy[feedback] : ''}
      </p>
      {manual ? (
        <label className="block text-sm text-ink-muted">
          {copy.manual}
          <input
            aria-label={copy.canonical}
            readOnly
            value={canonical}
            onFocus={(event) => event.target.select()}
            className="mt-2 min-h-11 w-full min-w-0 rounded-xl border border-border bg-surface-card px-3 text-ink"
          />
        </label>
      ) : null}
    </div>
  );
}
