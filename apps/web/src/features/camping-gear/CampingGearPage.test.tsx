import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { PackingChecklist, PackingItem } from '@sl-travel/shared-types';
import { PreferencesProvider } from '@/app/providers/PreferencesProvider';
import { CampingGearPage } from './CampingGearPage';
import { packingApi } from './packing.service';

vi.mock('@/features/auth/hooks/useAuth', () => ({
  useAuth: () => ({ user: { id: 'test-owner' } }),
}));

const tent: PackingItem = {
  id: 'tent',
  name: 'Tent',
  category: 'TENT_SHELTER',
  notes: null,
  quantity: null,
  isPacked: false,
};
function payload(items: PackingItem[] = [], name = 'Weekend'): PackingChecklist {
  const packedCount = items.filter((item) => item.isPacked).length;
  return {
    id: 'first-list',
    updatedAt: '2026-12-16T00:00:00.000Z',
    name,
    items,
    summary: {
      packedCount,
      totalCount: items.length,
      remainingCount: items.length - packedCount,
      progressPercent: items.length ? Math.round((100 * packedCount) / items.length) : 0,
    },
  };
}

function setup(url = '/camping-gear') {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const router = createMemoryRouter([{ path: '/camping-gear', element: <CampingGearPage /> }], {
    initialEntries: [url],
  });
  render(
    <PreferencesProvider>
      <QueryClientProvider client={client}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </PreferencesProvider>,
  );
  return router;
}
const button = (name: string) => screen.getByRole('button', { name });
const dialog = () => within(screen.getByRole('dialog'));
const submit = (name = 'Save') => fireEvent.click(dialog().getByRole('button', { name }));
const input = (label: string, value: string) =>
  fireEvent.change(dialog().getByLabelText(label), { target: { value } });

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  Object.defineProperties(HTMLDialogElement.prototype, {
    showModal: {
      configurable: true,
      value: function (this: HTMLDialogElement) {
        this.open = true;
      },
    },
    close: {
      configurable: true,
      value: function (this: HTMLDialogElement) {
        this.open = false;
      },
    },
  });
  vi.spyOn(packingApi, 'list').mockResolvedValue([]);
  vi.spyOn(packingApi, 'get').mockResolvedValue(payload());
  vi.spyOn(packingApi, 'templates').mockResolvedValue([
    {
      category: 'TENT_SHELTER',
      items: [{ key: 'tent', category: 'TENT_SHELTER', names: { en: 'Tent', si: 'කූඩාරම' } }],
    },
  ]);
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('Camping Gear workspace', () => {
  it('creates selected gear and uses server data to update progress and item actions', async () => {
    const cup: PackingItem = {
      id: 'cup',
      name: 'Cup',
      category: 'COOKING_FOOD',
      quantity: 2,
      notes: 'Spare',
      isPacked: false,
    };
    vi.spyOn(packingApi, 'create').mockResolvedValue(payload([tent]));
    vi.spyOn(packingApi, 'add').mockResolvedValue(payload([tent, cup]));
    vi.spyOn(packingApi, 'update')
      .mockResolvedValueOnce(payload([tent, { ...cup, name: 'Mug' }]))
      .mockResolvedValueOnce(
        payload([
          { ...tent, isPacked: true },
          { ...cup, name: 'Mug' },
        ]),
      );
    vi.spyOn(packingApi, 'reset').mockResolvedValue(payload([tent, { ...cup, name: 'Mug' }]));
    vi.spyOn(packingApi, 'deleteItem').mockResolvedValue(payload([tent]));
    const router = setup();
    await screen.findByText('No checklists yet');
    fireEvent.click(button('New checklist'));
    input('Checklist name', ' Weekend ');
    const panel = dialog().getByText('Starter gear', { selector: 'summary' }).closest('details')!;
    panel.open = true;
    fireEvent(panel, new Event('toggle'));
    fireEvent.click(await dialog().findByRole('checkbox', { name: 'Tent' }));
    submit();
    expect(await screen.findByRole('heading', { name: 'Weekend' })).toBeVisible();
    expect(router.state.location.search).toBe('?checklist=first-list');
    expect(packingApi.create).toHaveBeenCalledWith({
      name: 'Weekend',
      starterKeys: ['tent'],
      language: 'en',
    });
    fireEvent.click(button('Add item'));
    input('Item name', 'Cup');
    input('Category', 'COOKING_FOOD');
    input('Quantity (optional)', '2');
    input('Notes (optional)', 'Spare');
    submit();
    await screen.findByRole('checkbox', { name: /Cup/ });
    expect(packingApi.add).toHaveBeenCalledWith('first-list', {
      name: 'Cup',
      category: 'COOKING_FOOD',
      quantity: 2,
      notes: 'Spare',
    });
    fireEvent.click(button('Edit: Cup'));
    input('Item name', 'Mug');
    submit();
    await screen.findByRole('checkbox', { name: /Mug/ });
    fireEvent.click(screen.getByRole('checkbox', { name: /Tent/ }));
    await waitFor(() => expect(screen.getByRole('progressbar')).toHaveAttribute('value', '50'));
    fireEvent.click(button('Unpack all'));
    submit('Confirm');
    await waitFor(() => expect(screen.getByRole('progressbar')).toHaveAttribute('value', '0'));
    fireEvent.click(button('Delete: Mug'));
    submit('Confirm');
    await waitFor(() =>
      expect(screen.queryByRole('checkbox', { name: /Mug/ })).not.toBeInTheDocument(),
    );
  });

  it('keeps failed form values, allows retry, and restores focus on cancel', async () => {
    vi.mocked(packingApi.list).mockResolvedValue([
      { id: 'first-list', name: 'Weekend', updatedAt: '2026-12-16' },
    ]);
    vi.spyOn(packingApi, 'add')
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValue(payload([tent]));
    setup('/camping-gear?checklist=first-list');
    await screen.findByText('This checklist is empty');
    const opener = button('Add item');
    opener.focus();
    fireEvent.click(opener);
    expect(dialog().getByLabelText('Item name')).toHaveFocus();
    input('Item name', 'Tent');
    input('Notes (optional)', 'Keep my notes');
    submit();
    expect(await dialog().findByRole('alert')).toHaveTextContent('Could not save your changes');
    expect(dialog().getByLabelText('Notes (optional)')).toHaveValue('Keep my notes');
    submit();
    await screen.findByRole('checkbox', { name: /Tent/ });
    fireEvent.click(opener);
    fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(opener).toHaveFocus();
  });

  it('distinguishes loading, read errors, and empty results', async () => {
    vi.mocked(packingApi.list).mockRejectedValueOnce(new Error('offline'));
    setup();
    expect(screen.getByText('Loading…')).toBeInTheDocument();
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load your checklist');
    expect(screen.queryByText('No checklists yet')).not.toBeInTheDocument();
    fireEvent.click(button('Try again'));
    expect(await screen.findByText('No checklists yet')).toBeVisible();
  });
});
