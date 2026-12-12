import { useState } from 'react';
import { Edit, Plus } from 'lucide-react';
import type { AdminResponsibleTipDto } from '@sl-travel/shared-types';
import { LoadingState } from '@/components/common/LoadingState';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import {
  useAdminResponsibleTipMutations,
  useAdminResponsibleTipsQuery,
} from '@/features/admin/hooks/useAdminQueries';

const EMPTY_TIP = {
  slug: '',
  titleEn: '',
  titleSi: '',
  summaryEn: '',
  summarySi: '',
  category: 'conservation',
  iconKey: 'leaf',
  targetRoute: '/responsible-tourism',
  displayOrder: 0,
  isActive: true,
  sourceName: '',
  sourceUrl: '',
};

export function AdminResponsibleTourismPage() {
  const query = useAdminResponsibleTipsQuery();
  const mutations = useAdminResponsibleTipMutations();
  const [editing, setEditing] = useState<AdminResponsibleTipDto | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_TIP);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_TIP);
    setShowForm(true);
    setErrorMsg(null);
  };

  const openEdit = (tip: AdminResponsibleTipDto) => {
    setEditing(tip);
    setForm({
      slug: tip.slug,
      titleEn: tip.titleEn,
      titleSi: tip.titleSi,
      summaryEn: tip.summaryEn,
      summarySi: tip.summarySi,
      category: tip.category,
      iconKey: tip.iconKey,
      targetRoute: tip.targetRoute,
      displayOrder: tip.displayOrder,
      isActive: tip.isActive,
      sourceName: tip.sourceName ?? '',
      sourceUrl: tip.sourceUrl ?? '',
    });
    setShowForm(true);
    setErrorMsg(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setFeedback(null);
    try {
      const payload = {
        ...form,
        sourceName: form.sourceName || null,
        sourceUrl: form.sourceUrl || null,
      };
      if (editing) {
        await mutations.update.mutateAsync({ id: editing.id, payload });
        setFeedback(`Updated eco-tourism tip "${form.titleEn}".`);
      } else {
        await mutations.create.mutateAsync(payload);
        setFeedback(`Created eco-tourism tip "${form.titleEn}".`);
      }
      setShowForm(false);
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-bold text-ink">Responsible Tourism Guidance</h2>
          <p className="text-sm text-ink-muted">
            Maintain bilingual conservation, wildlife protection, waste, and campfire safety rules.
          </p>
        </div>
        <Button size="sm" onClick={openCreate}>
          <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
          Add Guidance Card
        </Button>
      </div>

      {feedback ? <Alert tone="success">{feedback}</Alert> : null}

      {showForm ? (
        <Card className="p-5">
          <h3 className="font-heading text-base font-bold text-ink">
            {editing ? `Edit "${editing.titleEn}"` : 'New Guidance Card'}
          </h3>
          {errorMsg ? (
            <Alert tone="error" className="mt-3">
              {errorMsg}
            </Alert>
          ) : null}
          <form onSubmit={(e) => void handleSave(e)} className="mt-4 grid gap-4 sm:grid-cols-2">
            <Input
              id="tip-slug"
              label="Slug *"
              placeholder="coral-reef-care"
              value={form.slug}
              onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
              required
            />
            <Input
              id="tip-category"
              label="Category *"
              placeholder="wildlife, waste, safety, conservation"
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              required
            />
            <Input
              id="tip-title-en"
              label="Title (English) *"
              value={form.titleEn}
              onChange={(e) => setForm((p) => ({ ...p, titleEn: e.target.value }))}
              required
            />
            <Input
              id="tip-title-si"
              label="Title (Sinhala) *"
              value={form.titleSi}
              onChange={(e) => setForm((p) => ({ ...p, titleSi: e.target.value }))}
              required
            />
            <textarea
              rows={2}
              aria-label="Summary English"
              placeholder="Summary (English)"
              className="rounded-xl border border-border bg-surface px-3 py-2 text-sm text-ink"
              value={form.summaryEn}
              onChange={(e) => setForm((p) => ({ ...p, summaryEn: e.target.value }))}
              required
            />
            <textarea
              rows={2}
              aria-label="Summary Sinhala"
              placeholder="Summary (Sinhala)"
              className="rounded-xl border border-border bg-surface px-3 py-2 text-sm text-ink"
              value={form.summarySi}
              onChange={(e) => setForm((p) => ({ ...p, summarySi: e.target.value }))}
              required
            />
            <Input
              id="tip-src-name"
              label="Source Name"
              value={form.sourceName}
              onChange={(e) => setForm((p) => ({ ...p, sourceName: e.target.value }))}
            />
            <Input
              id="tip-src-url"
              label="Source URL"
              placeholder="https://..."
              value={form.sourceUrl}
              onChange={(e) => setForm((p) => ({ ...p, sourceUrl: e.target.value }))}
            />
            <div className="flex items-center gap-4 sm:col-span-2">
              <label className="flex items-center gap-2 text-sm text-ink">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
                />
                Active
              </label>
              <div className="ml-auto flex gap-2">
                <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
                <Button type="submit">Save Tip</Button>
              </div>
            </div>
          </form>
        </Card>
      ) : null}

      {query.isPending ? <LoadingState label="Loading guidance cards..." /> : null}
      {query.isSuccess ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {query.data.map((tip) => (
            <Card key={tip.id} className="p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <Badge tone={tip.isActive ? 'forest' : 'neutral'}>
                    {tip.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                  <h3 className="mt-2 font-heading text-base font-bold text-ink">{tip.titleEn}</h3>
                  <p className="text-xs text-ink-muted">{tip.titleSi}</p>
                </div>
                <Button size="sm" variant="secondary" onClick={() => openEdit(tip)}>
                  <Edit className="h-3.5 w-3.5" />
                </Button>
              </div>
              <p className="mt-2 text-sm text-ink-muted">{tip.summaryEn}</p>
              {tip.sourceName ? (
                <p className="mt-2 text-xs text-nature">Source: {tip.sourceName}</p>
              ) : null}
            </Card>
          ))}
        </div>
      ) : null}
    </div>
  );
}
