import { useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router';
import {
  PACKING_CATEGORIES,
  type PackingChecklist,
  type PackingChecklistSummary,
} from '@sl-travel/shared-types';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useLanguage } from '@/hooks/useLanguage';
import { GEAR_COPY, type GearCopy } from './gear.i18n';
import { fieldClass, GearDialog, type GearDialogState, type GearFormValues } from './GearDialog';
import { packingApi } from './packing.service';

type Write = () => Promise<PackingChecklist | { id: string }>;
const action = 'min-h-11 max-w-full whitespace-normal break-words';

export function CampingGearPage() {
  const { user } = useAuth();
  return user ? <ChecklistWorkspace key={user.id} owner={user.id} /> : null;
}

function ChecklistWorkspace({ owner }: { owner: string }) {
  const { language } = useLanguage();
  const copy = GEAR_COPY[language];
  const format = new Intl.NumberFormat(language);
  const heading = useRef<HTMLHeadingElement>(null);
  const [params, setParams] = useSearchParams();
  const [dialog, setDialog] = useState<{ state: GearDialogState; listId: string }>();
  const lock = useRef(false);
  const client = useQueryClient();
  const listKey = ['packing-checklists', owner, 'list'] as const;
  const detailKey = (id: string) => ['packing-checklists', owner, 'detail', id] as const;
  const lists = useQuery({ queryKey: listKey, queryFn: ({ signal }) => packingApi.list(signal) });
  const selected = params.get('checklist') || lists.data?.[0]?.id || '';
  const id = lists.data?.some((entry) => entry.id === selected) ? selected : '';
  const modal = dialog?.listId === id ? dialog.state : undefined;
  const detail = useQuery({
    queryKey: detailKey(id),
    queryFn: ({ signal }) => packingApi.get(id, signal),
    enabled: Boolean(id),
  });
  const mutation = useMutation({ mutationFn: (work: Write) => work(), retry: false, gcTime: 0 });
  const busy = mutation.isPending;

  function select(next: string, replace = false) {
    setParams(
      (previous) => {
        const updated = new URLSearchParams(previous);
        if (next) updated.set('checklist', next);
        else updated.delete('checklist');
        return updated;
      },
      { replace, preventScrollReset: true },
    );
  }

  function write(work: Write, next?: 'select' | 'delete') {
    if (lock.current) return;
    lock.current = true;
    mutation.mutate(work, {
      onSuccess: (result) => {
        void client.cancelQueries({ queryKey: listKey });
        void client.cancelQueries({ queryKey: detailKey(result.id) });
        if (!client.getQueryState(listKey)) return; // The account may have signed out during the write.
        if ('items' in result) {
          const entry = { id: result.id, name: result.name, updatedAt: result.updatedAt };
          client.setQueryData(detailKey(result.id), result);
          client.setQueryData<PackingChecklistSummary[]>(listKey, (entries) =>
            [entry, ...(entries ?? []).filter((current) => current.id !== entry.id)].sort(
              (a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id),
            ),
          );
        } else {
          client.removeQueries({ queryKey: detailKey(result.id), exact: true });
          client.setQueryData<PackingChecklistSummary[]>(listKey, (entries) =>
            entries?.filter((entry) => entry.id !== result.id),
          );
        }
        if (next === 'select') select(result.id, true);
        else if (next === 'delete') select('', true);
        setDialog(undefined);
      },
      onSettled: () => {
        lock.current = false;
      },
    });
  }

  function show(next: GearDialogState) {
    if (lock.current) return;
    mutation.reset();
    setDialog({ state: next, listId: id });
  }

  function submit(values: GearFormValues) {
    const starter = { starterKeys: values.starterKeys, language };
    if (modal?.kind === 'create') {
      write(() => packingApi.create({ name: values.name, ...starter }), 'select');
      return;
    }
    if (!id) return;
    switch (modal?.kind) {
      case 'rename':
        write(() => packingApi.rename(id, values.name));
        break;
      case 'deleteList':
        write(() => packingApi.deleteList(id), 'delete');
        break;
      case 'reset':
        write(() => packingApi.reset(id));
        break;
      case 'add':
        write(() => packingApi.add(id, values.item));
        break;
      case 'edit':
        write(() => packingApi.update(id, modal.item.id, values.item));
        break;
      case 'deleteItem':
        write(() => packingApi.deleteItem(id, modal.item.id));
        break;
      case 'starter':
        write(() => packingApi.starter(id, starter));
        break;
    }
  }

  const data = detail.data;
  const hasLists = Boolean(lists.data?.length);

  return (
    <div className="mx-auto max-w-6xl space-y-5 motion-reduce:[&_*]:transform-none motion-reduce:[&_*]:transition-none">
      <header className="max-w-3xl">
        <p className="mb-2 text-xs font-semibold tracking-wider text-forest uppercase dark:text-sage">
          {copy.eyebrow}
        </p>
        <h1
          ref={heading}
          tabIndex={-1}
          className="font-heading text-3xl leading-tight font-bold sm:text-4xl"
        >
          {copy.title}
        </h1>
        <p className="mt-2 text-sm text-ink-muted sm:text-base">{copy.intro}</p>
      </header>
      <div
        role="status"
        className={
          (busy && !modal) || mutation.isSuccess
            ? 'text-sm font-semibold text-forest dark:text-sage'
            : 'sr-only'
        }
      >
        {mutation.isSuccess ? copy.saved : busy ? copy.saving : ''}
      </div>
      {mutation.isError && !modal && (
        <p role="alert" className="text-sm font-semibold">
          {copy.writeError}
        </p>
      )}
      <div className="grid min-w-0 items-start gap-5 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <Card className="min-w-0 space-y-3">
          <h2 className="font-heading text-lg font-bold">{copy.lists}</h2>
          {hasLists && (
            <label className="block space-y-1 text-sm font-medium">
              <span>{copy.choose}</span>
              <select
                className={fieldClass}
                value={id}
                disabled={busy}
                onChange={(event) => {
                  mutation.reset();
                  select(event.target.value);
                }}
              >
                {!id && (
                  <option value="" disabled>
                    {copy.choose}
                  </option>
                )}
                {lists.data?.map((entry) => (
                  <option key={entry.id} value={entry.id}>
                    {entry.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <Button
            className={action + ' w-full'}
            disabled={busy || !lists.isSuccess}
            onClick={() => show({ kind: 'create' })}
          >
            {copy.create}
          </Button>
        </Card>
        <div className="min-w-0 space-y-4">
          {(lists.isPending || (id && detail.isPending)) && (
            <div role="status" className="space-y-3">
              <span className="sr-only">{copy.loading}</span>
              <div
                aria-hidden="true"
                className="h-44 rounded-2xl bg-surface-muted motion-safe:animate-pulse"
              />
              <div
                aria-hidden="true"
                className="h-36 rounded-2xl bg-surface-muted motion-safe:animate-pulse"
              />
            </div>
          )}
          {lists.isError && <ReadError copy={copy} retry={() => void lists.refetch()} />}
          {id && detail.isError && <ReadError copy={copy} retry={() => void detail.refetch()} />}
          {lists.isSuccess && !id && (
            <Card>
              {selected ? (
                <p>{copy.missing}</p>
              ) : (
                <>
                  <h2 className="font-heading text-lg font-bold">{copy.noLists}</h2>
                  <p className="mt-1 text-ink-muted">{copy.noListsBody}</p>
                </>
              )}
            </Card>
          )}
          {data && !detail.isError && (
            <>
              <Card className="space-y-3">
                <h2 className="font-heading text-2xl leading-tight font-bold break-words">
                  {data.name}
                </h2>
                <div className="rounded-xl bg-surface-muted p-3">
                  <div className="flex flex-wrap justify-between gap-1 font-semibold">
                    <span>{copy.progress}</span>
                    <span>
                      {new Intl.NumberFormat(language, { style: 'percent' }).format(
                        data.summary.progressPercent / 100,
                      )}
                    </span>
                  </div>
                  <progress
                    className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-border [&::-moz-progress-bar]:bg-nature [&::-webkit-progress-bar]:bg-border [&::-webkit-progress-value]:bg-nature"
                    aria-label={copy.progress}
                    value={data.summary.progressPercent}
                    max={100}
                  />
                  <dl className="mt-2 grid grid-cols-3 gap-2 text-sm">
                    {(
                      [
                        [copy.packed, data.summary.packedCount],
                        [copy.total, data.summary.totalCount],
                        [copy.remaining, data.summary.remainingCount],
                      ] as const
                    ).map(([label, value]) => (
                      <div key={label}>
                        <dt className="break-words text-ink-muted">{label}</dt>
                        <dd className="font-bold">{format.format(value)}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="sr-only" role="status">
                    {copy.packed}: {format.format(data.summary.packedCount)}. {copy.remaining}:{' '}
                    {format.format(data.summary.remainingCount)}.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="secondary"
                    className={action}
                    disabled={busy}
                    onClick={() => show({ kind: 'rename', name: data.name })}
                  >
                    {copy.rename}
                  </Button>
                  <Button
                    variant="ghost"
                    className={action}
                    disabled={busy || !data.summary.packedCount}
                    onClick={() => show({ kind: 'reset' })}
                  >
                    {copy.reset}
                  </Button>
                  <Button
                    variant="ghost"
                    className={action}
                    disabled={busy}
                    onClick={() => show({ kind: 'deleteList', name: data.name })}
                  >
                    {copy.deleteList}
                  </Button>
                </div>
              </Card>
              <div className="flex flex-wrap gap-2">
                <Button className={action} disabled={busy} onClick={() => show({ kind: 'add' })}>
                  {copy.add}
                </Button>
                <Button
                  variant="secondary"
                  className={action}
                  disabled={busy}
                  onClick={() => show({ kind: 'starter' })}
                >
                  {copy.addStarter}
                </Button>
              </div>
              {!data.items.length && (
                <Card>
                  <h3 className="font-heading font-bold">{copy.noItems}</h3>
                  <p className="mt-1 text-ink-muted">{copy.noItemsBody}</p>
                </Card>
              )}
              {PACKING_CATEGORIES.map((category) => {
                const items = data.items.filter((item) => item.category === category);
                if (!items.length) return null;
                return (
                  <details
                    key={category}
                    open
                    className="min-w-0 rounded-2xl border border-border bg-surface-card px-3 sm:px-4"
                  >
                    <summary className="min-h-11 cursor-pointer py-3 font-heading font-bold break-words">
                      {copy.categories[category]} (
                      {format.format(items.filter((item) => item.isPacked).length)}/
                      {format.format(items.length)})
                    </summary>
                    <ul className="divide-y divide-border">
                      {items.map((item) => (
                        <li
                          key={item.id}
                          className="grid min-w-0 items-start gap-x-4 py-2 sm:grid-cols-[minmax(0,1fr)_auto]"
                        >
                          <div className="min-w-0">
                            <label className="flex min-h-11 cursor-pointer items-center gap-3">
                              <input
                                className="size-5 shrink-0 accent-nature"
                                type="checkbox"
                                checked={item.isPacked}
                                disabled={busy}
                                onChange={(event) => {
                                  const isPacked = event.target.checked;
                                  write(() => packingApi.update(id, item.id, { isPacked }));
                                }}
                              />
                              <span className="min-w-0">
                                <span className="block font-semibold break-words">{item.name}</span>
                                <span className="block text-sm text-ink-muted">
                                  {item.isPacked ? copy.packed : copy.unpacked}
                                  {item.quantity !== null &&
                                    ' · ' + copy.quantity + ': ' + format.format(item.quantity)}
                                </span>
                              </span>
                            </label>
                            {item.notes && (
                              <p className="ml-8 text-sm break-words whitespace-pre-wrap text-ink-muted">
                                {item.notes}
                              </p>
                            )}
                          </div>
                          <div className="ml-6 flex flex-wrap gap-1 sm:ml-0">
                            <Button
                              variant="ghost"
                              size="sm"
                              className={action}
                              disabled={busy}
                              aria-label={copy.edit + ': ' + item.name}
                              onClick={() => show({ kind: 'edit', item })}
                            >
                              {copy.edit}
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className={action}
                              disabled={busy}
                              aria-label={copy.delete + ': ' + item.name}
                              onClick={() => show({ kind: 'deleteItem', item })}
                            >
                              {copy.delete}
                            </Button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </details>
                );
              })}
            </>
          )}
        </div>
      </div>
      {modal && (
        <GearDialog
          key={modal.kind}
          state={modal}
          copy={copy}
          language={language}
          busy={busy}
          failed={mutation.isError}
          fallback={heading}
          onSubmit={submit}
          onClose={() => {
            mutation.reset();
            setDialog(undefined);
          }}
        />
      )}
    </div>
  );
}

function ReadError({ copy, retry }: { copy: GearCopy; retry: () => void }) {
  return (
    <Card className="space-y-2">
      <p role="alert">{copy.readError}</p>
      <Button variant="secondary" className={action} onClick={retry}>
        {copy.retry}
      </Button>
    </Card>
  );
}
