import { useState } from 'react';
import { Edit, Plus, Trash2 } from 'lucide-react';
import type { AdminAnnouncementDto } from '@sl-travel/shared-types';
import { LoadingState } from '@/components/common/LoadingState';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { ConfirmActionDialog } from '@/features/admin/components/ConfirmActionDialog';
import {
  useAdminAnnouncementMutations,
  useAdminAnnouncementsQuery,
} from '@/features/admin/hooks/useAdminQueries';

const EMPTY_ANN: {
  titleEn: string;
  titleSi: string;
  bodyEn: string;
  bodySi: string;
  severity: 'INFO' | 'ADVISORY' | 'WARNING';
  isActive: boolean;
} = {
  titleEn: '',
  titleSi: '',
  bodyEn: '',
  bodySi: '',
  severity: 'INFO',
  isActive: true,
};

export function AdminAnnouncementsPage() {
  const query = useAdminAnnouncementsQuery();
  const mutations = useAdminAnnouncementMutations();
  const [editing, setEditing] = useState<AdminAnnouncementDto | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminAnnouncementDto | null>(null);
  const [form, setForm] = useState(EMPTY_ANN);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_ANN);
    setShowForm(true);
    setErrorMsg(null);
  };

  const openEdit = (ann: AdminAnnouncementDto) => {
    setEditing(ann);
    setForm({
      titleEn: ann.titleEn,
      titleSi: ann.titleSi,
      bodyEn: ann.bodyEn,
      bodySi: ann.bodySi,
      severity: ann.severity,
      isActive: ann.isActive,
    });
    setShowForm(true);
    setErrorMsg(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setFeedback(null);
    try {
      if (editing) {
        await mutations.update.mutateAsync({ id: editing.id, payload: form });
        setFeedback(`Updated announcement "${form.titleEn}".`);
      } else {
        await mutations.create.mutateAsync(form);
        setFeedback(`Created announcement "${form.titleEn}".`);
      }
      setShowForm(false);
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await mutations.remove.mutateAsync(deleteTarget.id);
    setFeedback(`Deleted announcement "${deleteTarget.titleEn}".`);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-bold text-ink">
            Notifications &amp; Platform Announcements
          </h2>
          <p className="text-sm text-ink-muted">
            Publish bilingual operational notices without fabricating automated weather feeds.
          </p>
        </div>
        <Button size="sm" onClick={openCreate}>
          <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
          New Announcement
        </Button>
      </div>

      {feedback ? <Alert tone="success">{feedback}</Alert> : null}

      {showForm ? (
        <Card className="p-5">
          <h3 className="font-heading text-base font-bold text-ink">
            {editing ? 'Edit Announcement' : 'Create Announcement'}
          </h3>
          {errorMsg ? (
            <Alert tone="error" className="mt-3">
              {errorMsg}
            </Alert>
          ) : null}
          <form onSubmit={(e) => void handleSave(e)} className="mt-4 grid gap-4 sm:grid-cols-2">
            <Input
              id="ann-title-en"
              label="Title (English) *"
              value={form.titleEn}
              onChange={(e) => setForm((p) => ({ ...p, titleEn: e.target.value }))}
              required
            />
            <Input
              id="ann-title-si"
              label="Title (Sinhala) *"
              value={form.titleSi}
              onChange={(e) => setForm((p) => ({ ...p, titleSi: e.target.value }))}
              required
            />
            <textarea
              rows={3}
              placeholder="Notice body (English)"
              className="rounded-xl border border-border bg-surface px-3 py-2 text-sm text-ink"
              value={form.bodyEn}
              onChange={(e) => setForm((p) => ({ ...p, bodyEn: e.target.value }))}
              required
            />
            <textarea
              rows={3}
              placeholder="Notice body (Sinhala)"
              className="rounded-xl border border-border bg-surface px-3 py-2 text-sm text-ink"
              value={form.bodySi}
              onChange={(e) => setForm((p) => ({ ...p, bodySi: e.target.value }))}
              required
            />
            <select
              value={form.severity}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  severity: e.target.value as 'INFO' | 'ADVISORY' | 'WARNING',
                }))
              }
              className="h-11 rounded-xl border border-border bg-surface px-3 text-sm text-ink"
            >
              <option value="INFO">INFO</option>
              <option value="ADVISORY">ADVISORY</option>
              <option value="WARNING">WARNING</option>
            </select>
            <div className="flex items-center justify-between gap-2">
              <label className="flex items-center gap-2 text-sm text-ink">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
                />
                Active
              </label>
              <div className="flex gap-2">
                <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
                <Button type="submit">Save Notice</Button>
              </div>
            </div>
          </form>
        </Card>
      ) : null}

      {query.isPending ? <LoadingState label="Loading announcements..." /> : null}
      {query.isSuccess ? (
        query.data.length === 0 ? (
          <Card className="p-8 text-center text-sm text-ink-muted">
            No platform announcements created yet.
          </Card>
        ) : (
          <div className="space-y-3">
            {query.data.map((ann) => (
              <Card key={ann.id} className="flex flex-wrap items-start justify-between gap-4 p-5">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge tone={ann.severity === 'WARNING' ? 'danger' : 'gold'}>
                      {ann.severity}
                    </Badge>
                    <Badge tone={ann.isActive ? 'forest' : 'neutral'}>
                      {ann.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                  <h3 className="font-heading text-base font-bold text-ink">{ann.titleEn}</h3>
                  <p className="text-sm text-ink-muted">{ann.bodyEn}</p>
                </div>
                <div className="flex gap-1.5">
                  <Button size="sm" variant="secondary" onClick={() => openEdit(ann)}>
                    <Edit className="h-3.5 w-3.5" />
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => setDeleteTarget(ann)}>
                    <Trash2 className="h-3.5 w-3.5 text-red-600" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )
      ) : null}

      <ConfirmActionDialog
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.titleEn ?? ''}"`}
        description="Permanently removes this operational announcement and records the deletion in the audit log."
        confirmLabel="Delete Announcement"
        tone="danger"
        isSubmitting={mutations.remove.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
