import { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { LoadingState } from '@/components/common/LoadingState';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useAdminAuditLogsQuery } from '@/features/admin/hooks/useAdminQueries';
import type { AdminAuditFilters } from '@/features/admin/services/admin.service';

export function AdminAuditLogsPage() {
  const [filters, setFilters] = useState<AdminAuditFilters>({
    page: 1,
    limit: 20,
    search: '',
    entityType: '',
    action: '',
  });
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const query = useAdminAuditLogsQuery(filters);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-heading text-xl font-bold text-ink">
          Security &amp; Moderation Audit Log
        </h2>
        <p className="text-sm text-ink-muted">
          Append-only history of administrative mutations, approvals, rejections, role changes, and
          password rotations. Secrets and token hashes are never recorded.
        </p>
      </div>

      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <Input
            id="audit-search"
            label="Search audit events"
            placeholder="Summary, actor email, entity ID..."
            value={filters.search ?? ''}
            onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value, page: 1 }))}
          />

          <div className="space-y-1.5">
            <label htmlFor="audit-entity" className="block text-sm font-semibold text-ink">
              Entity Type
            </label>
            <select
              id="audit-entity"
              value={filters.entityType ?? ''}
              onChange={(e) => setFilters((p) => ({ ...p, entityType: e.target.value, page: 1 }))}
              className="h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm text-ink"
            >
              <option value="">All Entities</option>
              <option value="DESTINATION">Destination</option>
              <option value="CAMPING_SITE">Camping Site</option>
              <option value="CONTENT_SUBMISSION">Submission</option>
              <option value="USER">User / Admin</option>
              <option value="CATEGORY">Category</option>
              <option value="RESPONSIBLE_TIP">Responsible Tip</option>
              <option value="REVIEW_MODERATION">Review / Report</option>
              <option value="ANNOUNCEMENT">Announcement</option>
            </select>
          </div>

          <Input
            id="audit-action"
            label="Action"
            placeholder="e.g. DESTINATION_APPROVED"
            value={filters.action ?? ''}
            onChange={(e) => setFilters((p) => ({ ...p, action: e.target.value, page: 1 }))}
          />
        </div>
      </Card>

      {query.isPending ? <LoadingState label="Loading audit log..." /> : null}
      {query.isError ? <Alert tone="error">{(query.error as Error).message}</Alert> : null}

      {query.isSuccess ? (
        <Card className="overflow-hidden">
          {query.data.items.length === 0 ? (
            <div className="p-8 text-center text-sm text-ink-muted">
              No audit log entries match your current filter.
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {query.data.items.map((log) => {
                const isExpanded = expandedId === log.id;
                return (
                  <li key={log.id} className="p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone="neutral">{log.action}</Badge>
                        <Badge tone="sage">{log.entityType}</Badge>
                        <span className="text-xs text-ink-muted">
                          by <strong>{log.actorEmail ?? 'System'}</strong>
                        </span>
                      </div>
                      <span className="text-xs text-ink-muted">
                        {new Date(log.createdAt).toLocaleString()}
                      </span>
                    </div>

                    <p className="mt-1.5 text-sm text-ink">{log.summary}</p>

                    <div className="mt-2 flex items-center justify-between gap-2 text-xs text-ink-muted">
                      <span className="font-mono">Entity ID: {log.entityId}</span>
                      {log.changesBefore || log.changesAfter ? (
                        <button
                          type="button"
                          onClick={() => setExpandedId(isExpanded ? null : log.id)}
                          className="inline-flex items-center gap-1 font-medium text-forest hover:underline dark:text-sage"
                        >
                          {isExpanded ? (
                            <>
                              Hide diff <ChevronDown className="h-3.5 w-3.5" />
                            </>
                          ) : (
                            <>
                              Inspect before/after <ChevronRight className="h-3.5 w-3.5" />
                            </>
                          )}
                        </button>
                      ) : null}
                    </div>

                    {isExpanded ? (
                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        <div>
                          <p className="text-[11px] font-semibold text-ink-muted uppercase">
                            Before
                          </p>
                          <pre className="mt-1 overflow-auto rounded-lg border border-border bg-surface p-2.5 text-[11px] text-ink">
                            {JSON.stringify(log.changesBefore ?? null, null, 2)}
                          </pre>
                        </div>
                        <div>
                          <p className="text-[11px] font-semibold text-ink-muted uppercase">
                            After
                          </p>
                          <pre className="mt-1 overflow-auto rounded-lg border border-border bg-surface p-2.5 text-[11px] text-ink">
                            {JSON.stringify(log.changesAfter ?? null, null, 2)}
                          </pre>
                        </div>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}

          {query.data.totalPages > 1 ? (
            <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs text-ink-muted">
              <span>
                Page {query.data.page} of {query.data.totalPages} ({query.data.total} total events)
              </span>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={(filters.page ?? 1) <= 1}
                  onClick={() => setFilters((p) => ({ ...p, page: (p.page ?? 1) - 1 }))}
                >
                  Previous
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={(filters.page ?? 1) >= query.data.totalPages}
                  onClick={() => setFilters((p) => ({ ...p, page: (p.page ?? 1) + 1 }))}
                >
                  Next
                </Button>
              </div>
            </div>
          ) : null}
        </Card>
      ) : null}
    </div>
  );
}
