import {
  BadRequestException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type {
  CreatePackingChecklistInput,
  PackingChecklist,
  PackingChecklistSummary,
  PackingItemInput,
  PackingStarterInput,
  UpdatePackingItemInput,
} from '@sl-travel/shared-types';
import { PrismaService } from '@/database/prisma.service';
import { GEAR_SUGGESTIONS } from './gear-catalogue';

const checklistSelect = {
  id: true,
  name: true,
  updatedAt: true,
} satisfies Prisma.PackingChecklistSelect;
const detailSelect = {
  ...checklistSelect,
  items: {
    orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    select: { id: true, name: true, category: true, quantity: true, notes: true, isPacked: true },
  },
} satisfies Prisma.PackingChecklistSelect;

function summary(
  row: Prisma.PackingChecklistGetPayload<{ select: typeof checklistSelect }>,
): PackingChecklistSummary {
  return { id: row.id, name: row.name, updatedAt: row.updatedAt.toISOString() };
}
function detail(
  row: Prisma.PackingChecklistGetPayload<{ select: typeof detailSelect }>,
): PackingChecklist {
  const totalCount = row.items.length;
  const packedCount = row.items.filter((item) => item.isPacked).length;
  return {
    ...summary(row),
    items: row.items,
    summary: {
      packedCount,
      totalCount,
      remainingCount: totalCount - packedCount,
      progressPercent: totalCount ? Math.round((packedCount * 100) / totalCount) : 0,
    },
  };
}
function starterItems(keys: string[], language: 'en' | 'si') {
  return keys.map((key) => {
    const entry = GEAR_SUGGESTIONS.find((item) => item.key === key);
    if (!entry) throw new BadRequestException('Unknown starter item');
    return { name: entry.names[language], category: entry.category };
  });
}

@Injectable()
export class PackingChecklistsService {
  constructor(private readonly prisma: PrismaService) {}

  // Nest's global filter logs unexpected errors. Keep Prisma payloads containing notes out of it.
  private async privateOperation<T>(operation: () => Promise<T>): Promise<T> {
    try {
      return await operation();
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        ['P2025', 'P2017', 'P2018'].includes(error.code)
      ) {
        throw new NotFoundException('Checklist or item not found');
      }
      throw new ServiceUnavailableException('Unable to access checklist');
    }
  }

  async list(ownerUserId: string): Promise<PackingChecklistSummary[]> {
    const rows = await this.privateOperation(() =>
      this.prisma.packingChecklist.findMany({
        where: { ownerUserId },
        select: checklistSelect,
        orderBy: [{ updatedAt: 'desc' }, { id: 'asc' }],
      }),
    );
    return rows.map(summary);
  }

  async get(ownerUserId: string, id: string): Promise<PackingChecklist> {
    const row = await this.privateOperation(() =>
      this.prisma.packingChecklist.findUnique({ where: { id, ownerUserId }, select: detailSelect }),
    );
    if (!row) throw new NotFoundException('Checklist or item not found');
    return detail(row);
  }

  async create(ownerUserId: string, input: CreatePackingChecklistInput): Promise<PackingChecklist> {
    const items = starterItems(input.starterKeys ?? [], input.language ?? 'en');
    // Prisma nested writes are atomic, including creation with selected starter gear.
    const row = await this.privateOperation(() =>
      this.prisma.packingChecklist.create({
        data: { ownerUserId, name: input.name, items: { create: items } },
        select: detailSelect,
      }),
    );
    return detail(row);
  }

  async remove(ownerUserId: string, id: string): Promise<{ id: string }> {
    return this.privateOperation(() =>
      this.prisma.packingChecklist.delete({ where: { id, ownerUserId }, select: { id: true } }),
    );
  }

  private async change(
    ownerUserId: string,
    id: string,
    data: Prisma.PackingChecklistUpdateInput,
  ): Promise<PackingChecklist> {
    const row = await this.privateOperation(() =>
      this.prisma.packingChecklist.update({
        where: { id, ownerUserId },
        data: { ...data, updatedAt: new Date() },
        select: detailSelect,
      }),
    );
    return detail(row);
  }

  rename(owner: string, id: string, name: string) {
    return this.change(owner, id, { name });
  }

  addItem(owner: string, id: string, input: PackingItemInput) {
    return this.change(owner, id, {
      items: {
        create: {
          name: input.name,
          category: input.category,
          quantity: input.quantity,
          notes: input.notes || null,
        },
      },
    });
  }

  addStarter(owner: string, id: string, input: PackingStarterInput) {
    return this.change(owner, id, {
      items: { create: starterItems(input.starterKeys, input.language) },
    });
  }

  updateItem(owner: string, id: string, itemId: string, input: UpdatePackingItemInput) {
    const { name, category, quantity, notes, isPacked } = input;
    if ([name, category, quantity, notes, isPacked].every((value) => value === undefined))
      throw new BadRequestException('No changes supplied');
    return this.change(owner, id, {
      items: {
        update: {
          where: { id: itemId },
          data: { name, category, quantity, notes: notes === '' ? null : notes, isPacked },
        },
      },
    });
  }

  deleteItem(owner: string, id: string, itemId: string) {
    return this.change(owner, id, { items: { delete: { id: itemId } } });
  }

  reset(owner: string, id: string) {
    return this.change(owner, id, {
      items: { updateMany: { where: { isPacked: true }, data: { isPacked: false } } },
    });
  }
}
