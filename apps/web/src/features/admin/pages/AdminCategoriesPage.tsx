import { useState } from 'react';
import { Edit, Plus } from 'lucide-react';
import type { AdminCategoryDto } from '@sl-travel/shared-types';
import { LoadingState } from '@/components/common/LoadingState';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import {
  useAdminCategoriesQuery,
  useAdminCategoryMutations,
} from '@/features/admin/hooks/useAdminQueries';

const EMPTY_FORM = {
  slug: '',
  nameEn: '',
  nameSi: '',
  descriptionEn: '',
  descriptionSi: '',
  iconKey: 'compass',
  targetRoute: '/explore',
  displayOrder: 0,
  isActive: true,
};

export function AdminCategoriesPage() {
  const query = useAdminCategoriesQuery();
  const mutations = useAdminCategoryMutations();
  const [editing, setEditing] = useState<AdminCategoryDto | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setShowCreate(true);
    setErrorMsg(null);
  };

  const openEdit = (cat: AdminCategoryDto) => {
    setEditing(cat);
    setForm({
      slug: cat.slug,
      nameEn: cat.nameEn,
      nameSi: cat.nameSi,
      descriptionEn: cat.descriptionEn,
      descriptionSi: cat.descriptionSi,
      iconKey: cat.iconKey,
      targetRoute: cat.targetRoute,
      displayOrder: cat.displayOrder,
      isActive: cat.isActive,
    });
    setShowCreate(true);
    setErrorMsg(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setFeedback(null);
    try {
      if (editing) {
        await mutations.update.mutateAsync({ id: editing.id, payload: form });
        setFeedback(`Updated category "${form.nameEn}".`);
      } else {
        await mutations.create.mutateAsync(form);
        setFeedback(`Created category "${form.nameEn}".`);
      }
      setShowCreate(false);
      setEditing(null);
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-bold text-ink">Category Governance</h2>
          <p className="text-sm text-ink-muted">
            Manage bilingual category labels, icon keys, ordering, and public visibility.
          </p>
        </div>
        <Button size="sm" onClick={openCreate}>
          <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
          Add Category
        </Button>
      </div>

      {feedback ? <Alert tone="success">{feedback}</Alert> : null}

      {showCreate ? (
        <Card className="p-5">
          <h3 className="font-heading text-base font-bold text-ink">
            {editing ? `Edit "${editing.nameEn}"` : 'New Category'}
          </h3>
          {errorMsg ? (
            <Alert tone="error" className="mt-3">
              {errorMsg}
            </Alert>
          ) : null}
          <form onSubmit={(e) => void handleSave(e)} className="mt-4 grid gap-4 sm:grid-cols-2">
            <Input
              id="cat-slug"
              label="Slug *"
              placeholder="wildlife-parks"
              value={form.slug}
              onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
              required
            />
            <Input
              id="cat-route"
              label="Target Route *"
              placeholder="/explore?category=wildlife"
              value={form.targetRoute}
              onChange={(e) => setForm((p) => ({ ...p, targetRoute: e.target.value }))}
              required
            />
            <Input
              id="cat-name-en"
              label="Name (English) *"
              value={form.nameEn}
              onChange={(e) => setForm((p) => ({ ...p, nameEn: e.target.value }))}
              required
            />
            <Input
              id="cat-name-si"
              label="Name (Sinhala) *"
              value={form.nameSi}
              onChange={(e) => setForm((p) => ({ ...p, nameSi: e.target.value }))}
              required
            />
            <Input
              id="cat-desc-en"
              label="Description (English) *"
              value={form.descriptionEn}
              onChange={(e) => setForm((p) => ({ ...p, descriptionEn: e.target.value }))}
              required
            />
            <Input
              id="cat-desc-si"
              label="Description (Sinhala) *"
              value={form.descriptionSi}
              onChange={(e) => setForm((p) => ({ ...p, descriptionSi: e.target.value }))}
              required
            />
            <Input
              id="cat-icon"
              label="Icon Key *"
              placeholder="compass, tent, map"
              value={form.iconKey}
              onChange={(e) => setForm((p) => ({ ...p, iconKey: e.target.value }))}
              required
            />
            <div className="flex items-end gap-4">
              <Input
                id="cat-order"
                label="Display Order"
                type="number"
                value={String(form.displayOrder)}
                onChange={(e) =>
                  setForm((p) => ({ ...p, displayOrder: Number(e.target.value) || 0 }))
                }
              />
              <label className="mb-2.5 flex items-center gap-2 text-sm text-ink">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
                />
                Active
              </label>
            </div>
            <div className="flex justify-end gap-2 sm:col-span-2">
              <Button type="button" variant="secondary" onClick={() => setShowCreate(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={mutations.create.isPending || mutations.update.isPending}
              >
                Save Category
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      {query.isPending ? <LoadingState label="Loading categories..." /> : null}
      {query.isError ? <Alert tone="error">{(query.error as Error).message}</Alert> : null}

      {query.isSuccess ? (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="bg-surface-elevated text-xs text-ink-muted uppercase">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Category (EN / SI)</th>
                <th className="px-4 py-3">Route &amp; Icon</th>
                <th className="px-4 py-3">Linked Destinations</th>
                <th className="px-4 py-3">State</th>
                <th className="px-4 py-3 text-right">Edit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {query.data.map((cat) => (
                <tr key={cat.id}>
                  <td className="px-4 py-3 text-xs text-ink-muted">{cat.displayOrder}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-ink">{cat.nameEn}</p>
                    <p className="text-xs text-ink-muted">{cat.nameSi}</p>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-ink-muted">
                    {cat.targetRoute} ({cat.iconKey})
                  </td>
                  <td className="px-4 py-3 text-xs text-ink">{cat.destinationCount}</td>
                  <td className="px-4 py-3">
                    <Badge tone={cat.isActive ? 'forest' : 'neutral'}>
                      {cat.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button size="sm" variant="secondary" onClick={() => openEdit(cat)}>
                      <Edit className="h-3.5 w-3.5" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      ) : null}
    </div>
  );
}
