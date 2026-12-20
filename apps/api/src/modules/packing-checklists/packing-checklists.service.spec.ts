import type { PrismaService } from '@/database/prisma.service';
import { PackingChecklistsService } from './packing-checklists.service';

describe('PackingChecklistsService', () => {
  it('counts active rows rather than quantities and rounds progress once on the server', async () => {
    const findUnique = jest.fn().mockResolvedValue({
      id: 'list',
      name: 'Weekend',
      updatedAt: new Date('2026-12-16T00:00:00Z'),
      items: [
        {
          id: 'first',
          name: 'Mugs',
          category: 'COOKING_FOOD',
          quantity: 20,
          isPacked: true,
          notes: null,
        },
        {
          id: 'second',
          name: 'Tent',
          category: 'TENT_SHELTER',
          quantity: 1,
          isPacked: false,
          notes: null,
        },
        {
          id: 'third',
          name: 'Towel',
          category: 'PERSONAL_ITEMS',
          quantity: null,
          isPacked: false,
          notes: null,
        },
      ],
    });
    const service = new PackingChecklistsService({
      packingChecklist: { findUnique },
    } as unknown as PrismaService);
    const checklist = await service.get('owner', 'list');
    expect(checklist.summary).toEqual({
      packedCount: 1,
      totalCount: 3,
      remainingCount: 2,
      progressPercent: 33,
    });
  });
});
