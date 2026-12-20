import { useEffect, useId, useRef, useState, type FormEvent, type RefObject } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  PACKING_CATEGORIES,
  PACKING_LIMITS,
  type PackingItem,
  type PackingItemInput,
  type SupportedLanguage,
} from '@sl-travel/shared-types';
import { Button } from '@/components/ui/Button';
import type { GearCopy } from './gear.i18n';
import { packingApi } from './packing.service';

export const fieldClass =
  'min-h-11 w-full rounded-xl border border-border bg-surface-card px-3 py-2 text-ink';

export type GearDialogState =
  | { kind: 'create' }
  | { kind: 'rename'; name: string }
  | { kind: 'add' }
  | { kind: 'edit'; item: PackingItem }
  | { kind: 'starter' }
  | { kind: 'deleteList'; name: string }
  | { kind: 'deleteItem'; item: PackingItem }
  | { kind: 'reset' };

export interface GearFormValues {
  name: string;
  item: PackingItemInput;
  starterKeys: string[];
}

interface Props {
  state: GearDialogState;
  copy: GearCopy;
  language: SupportedLanguage;
  busy: boolean;
  failed: boolean;
  onClose: () => void;
  onSubmit: (values: GearFormValues) => void;
  fallback: RefObject<HTMLHeadingElement | null>;
}

export function GearDialog({
  state,
  copy,
  language,
  busy,
  failed,
  onClose,
  onSubmit,
  fallback,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  const description = useId();
  const item = state.kind === 'edit' ? state.item : undefined;
  const isItem = state.kind === 'edit' || state.kind === 'add';
  const hasName = isItem || state.kind === 'create' || state.kind === 'rename';
  const hasStarter = state.kind === 'create' || state.kind === 'starter';
  const [name, setName] = useState(state.kind === 'rename' ? state.name : (item?.name ?? ''));
  const [category, setCategory] = useState(item?.category ?? PACKING_CATEGORIES[0]);
  const [quantity, setQuantity] = useState(item?.quantity?.toString() ?? '');
  const [notes, setNotes] = useState(item?.notes ?? '');
  const [starterKeys, setStarterKeys] = useState<string[]>([]);
  const [validation, setValidation] = useState<'required' | 'quantityError' | 'starterRequired'>();
  const [showStarter, setShowStarter] = useState(state.kind === 'starter');
  const catalogue = useQuery({
    queryKey: ['packing-gear', 'templates'],
    queryFn: ({ signal }) => packingApi.templates(signal),
    enabled: hasStarter && showStarter,
    staleTime: 60 * 60 * 1000,
  });

  useEffect(() => {
    const element = dialog.current;
    const opener = document.activeElement;
    const fallbackTarget = fallback.current;
    element?.showModal();
    element?.querySelector<HTMLElement>('[data-initial-focus]')?.focus();
    return () => {
      element?.close();
      if (opener instanceof HTMLElement && opener.isConnected && !opener.matches(':disabled')) {
        opener.focus();
      } else {
        fallbackTarget?.focus();
      }
    };
  }, [fallback]);

  const labels = {
    create: copy.create,
    rename: copy.rename,
    add: copy.add,
    edit: copy.editItem,
    starter: copy.addStarter,
    deleteList: copy.deleteList,
    deleteItem: copy.deleteItem,
    reset: copy.reset,
  };
  const confirm =
    state.kind === 'deleteList'
      ? copy.deleteListConfirm
      : state.kind === 'deleteItem'
        ? copy.deleteItemConfirm
        : state.kind === 'reset'
          ? copy.resetConfirm
          : undefined;

  function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (hasName && !name.trim()) return setValidation('required');
    const count = quantity === '' ? null : Number(quantity);
    if (
      isItem &&
      count !== null &&
      (!Number.isInteger(count) || count < 1 || count > PACKING_LIMITS.quantity)
    ) {
      return setValidation('quantityError');
    }
    if (state.kind === 'starter' && !starterKeys.length) return setValidation('starterRequired');
    setValidation(undefined);
    onSubmit({
      name: name.trim(),
      item: { name: name.trim(), category, quantity: count, notes: notes.trim() || null },
      starterKeys,
    });
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby={title}
      aria-describedby={confirm ? description : undefined}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      className="m-auto max-h-[90dvh] w-[calc(100%_-_2rem)] max-w-xl overflow-y-auto overscroll-contain rounded-2xl border border-border bg-surface-card p-4 text-ink shadow-xl backdrop:bg-black/60 sm:p-6"
    >
      <div className="flex items-start justify-between gap-2">
        <h2 id={title} className="font-heading text-xl font-bold break-words">
          {labels[state.kind]}
        </h2>
        <Button
          variant="ghost"
          size="sm"
          className="min-h-11 min-w-11 shrink-0"
          aria-label={copy.close}
          disabled={busy}
          onClick={onClose}
        >
          <span aria-hidden="true">✕</span>
        </Button>
      </div>
      <form className="mt-3 space-y-4" onSubmit={submit}>
        {confirm && (
          <p id={description} className="text-sm break-words text-ink-muted">
            {confirm}
            {state.kind === 'deleteList' && (
              <strong className="mt-2 block text-ink">{state.name}</strong>
            )}
            {state.kind === 'deleteItem' && (
              <strong className="mt-2 block text-ink">{state.item.name}</strong>
            )}
          </p>
        )}
        {hasName && (
          <label className="block space-y-1 text-sm font-medium">
            <span>{isItem ? copy.name : copy.listName}</span>
            <input
              data-initial-focus
              className={fieldClass}
              value={name}
              required
              maxLength={PACKING_LIMITS.name}
              disabled={busy}
              aria-invalid={validation === 'required'}
              onChange={(event) => {
                setName(event.target.value);
                setValidation(undefined);
              }}
            />
          </label>
        )}
        {isItem && (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="min-w-0 space-y-1 text-sm font-medium">
                <span>{copy.category}</span>
                <select
                  className={fieldClass}
                  value={category}
                  disabled={busy}
                  onChange={(event) => {
                    const value = PACKING_CATEGORIES.find(
                      (option) => option === event.target.value,
                    );
                    if (value) setCategory(value);
                  }}
                >
                  {PACKING_CATEGORIES.map((option) => (
                    <option key={option} value={option}>
                      {copy.categories[option]}
                    </option>
                  ))}
                </select>
              </label>
              <label className="min-w-0 space-y-1 text-sm font-medium">
                <span>
                  {copy.quantity} ({copy.optional})
                </span>
                <input
                  className={fieldClass}
                  type="number"
                  min={1}
                  max={PACKING_LIMITS.quantity}
                  step={1}
                  value={quantity}
                  disabled={busy}
                  aria-invalid={validation === 'quantityError'}
                  onChange={(event) => {
                    setQuantity(event.target.value);
                    setValidation(undefined);
                  }}
                />
              </label>
            </div>
            <label className="block space-y-1 text-sm font-medium">
              <span>
                {copy.notes} ({copy.optional})
              </span>
              <textarea
                className={fieldClass}
                rows={3}
                value={notes}
                maxLength={PACKING_LIMITS.notes}
                disabled={busy}
                onChange={(event) => setNotes(event.target.value)}
              />
            </label>
          </>
        )}
        {hasStarter && (
          <details
            open={state.kind === 'starter' || undefined}
            onToggle={(event) => {
              if (event.currentTarget.open) setShowStarter(true);
            }}
            className="rounded-xl border border-border bg-surface-muted px-3"
          >
            <summary
              data-initial-focus={state.kind === 'starter' ? true : undefined}
              className="min-h-11 cursor-pointer py-3 font-semibold"
            >
              {copy.starter}
              {starterKeys.length > 0 && ' (' + starterKeys.length + ')'}
            </summary>
            {catalogue.isLoading && (
              <p role="status" className="pb-3 text-sm">
                {copy.loading}
              </p>
            )}
            {catalogue.isError && (
              <div className="pb-3">
                <p role="alert">{copy.unavailable}</p>
                <Button variant="secondary" onClick={() => void catalogue.refetch()}>
                  {copy.retry}
                </Button>
              </div>
            )}
            {catalogue.data && (
              <div className="space-y-3 pb-3">
                <p className="text-sm text-ink-muted">{copy.starterHint}</p>
                {catalogue.data.map(({ category: group, items }) => (
                  <fieldset
                    key={group}
                    disabled={busy}
                    className="rounded-lg border border-border px-2"
                  >
                    <legend className="px-1 text-sm font-semibold">{copy.categories[group]}</legend>
                    <div className="grid gap-x-2 sm:grid-cols-2">
                      {items.map((gear) => (
                        <label
                          className="flex min-h-11 min-w-0 cursor-pointer items-center gap-2 text-sm break-words"
                          key={gear.key}
                        >
                          <input
                            type="checkbox"
                            className="size-5 shrink-0 accent-nature"
                            checked={starterKeys.includes(gear.key)}
                            onChange={(event) => {
                              const checked = event.target.checked;
                              setValidation(undefined);
                              setStarterKeys((previous) =>
                                checked
                                  ? [...previous, gear.key]
                                  : previous.filter((key) => key !== gear.key),
                              );
                            }}
                          />
                          <span className="min-w-0">{gear.names[language]}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                ))}
              </div>
            )}
          </details>
        )}
        {validation && (
          <p role="alert" className="text-sm font-semibold">
            {copy[validation]}
          </p>
        )}
        {failed && (
          <p role="alert" className="text-sm font-semibold">
            {copy.writeError}
          </p>
        )}
        <div className="flex flex-wrap justify-end gap-2">
          <Button
            variant="secondary"
            className="min-h-11"
            data-initial-focus={confirm ? true : undefined}
            disabled={busy}
            onClick={onClose}
          >
            {copy.cancel}
          </Button>
          <Button
            type="submit"
            className="min-h-11"
            variant={confirm ? 'gold' : 'primary'}
            disabled={busy}
          >
            {busy ? copy.saving : confirm ? copy.confirm : copy.save}
          </Button>
        </div>
      </form>
    </dialog>
  );
}
