import { randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { Prisma, UserRole } from '@prisma/client';
import {
  PACKING_CATEGORIES,
  type GearSuggestionGroup,
  type PackingChecklist,
  type PackingItem,
} from '@sl-travel/shared-types';
import request from 'supertest';
import { AppModule } from '@/app.module';
import { createGlobalValidationPipe } from '@/common/pipes/validation.pipe';
import { PrismaService } from '@/database/prisma.service';
import { GEAR_SUGGESTIONS } from '@/modules/packing-checklists/gear-catalogue';

type Stored = {
  id: string;
  ownerUserId: string;
  name: string;
  updatedAt: Date;
  items: PackingItem[];
};
type Owned = { where: { id: string; ownerUserId: string } };
type SeedItem = Pick<PackingItem, 'name' | 'category'> & Partial<PackingItem>;
type Change = Owned & {
  data: {
    name?: string;
    updatedAt: Date;
    items?: {
      create?: SeedItem | SeedItem[];
      update?: { where: { id: string }; data: Partial<PackingItem> };
      delete?: { id: string };
      updateMany?: { where: { isPacked: boolean }; data: { isPacked: boolean } };
    };
  };
};
const missing = () =>
  new Prisma.PrismaClientKnownRequestError('Record not found', {
    code: 'P2025',
    clientVersion: 'test',
  });
const root = '/api/v1/packing-checklists';
const templates = '/api/v1/packing-gear/templates';
const databaseUrl = process.env.PACKING_E2E_DATABASE_URL;

describe('Packing checklists HTTP contract', () => {
  let app: INestApplication;
  let database: PrismaService | undefined;
  let tokens: [string, string];
  const users: string[] = [randomUUID(), randomUUID()];
  const rows = new Map<string, Stored>();

  const read = ({ where }: Owned) => {
    const row = rows.get(where.id);
    return row?.ownerUserId === where.ownerUserId ? row : undefined;
  };
  const publicFields = ({ id, name, updatedAt }: Stored) => ({ id, name, updatedAt });
  const detail = (row: Stored) => ({
    ...publicFields(row),
    items: row.items.map((item) => ({ ...item })),
  });
  const toItem = ({ name, category, quantity, notes }: SeedItem): PackingItem => ({
    id: randomUUID(),
    name,
    category,
    quantity: quantity ?? null,
    notes: notes ?? null,
    isPacked: false,
  });

  const create = jest.fn(
    ({ data }: { data: { ownerUserId: string; name: string; items: { create: SeedItem[] } } }) => {
      const row = {
        id: randomUUID(),
        ownerUserId: data.ownerUserId,
        name: data.name,
        updatedAt: new Date(),
        items: data.items.create.map(toItem),
      };
      rows.set(row.id, row);
      return Promise.resolve(detail(row));
    },
  );
  const update = jest.fn(({ where, data }: Change) => {
    const row = read({ where });
    if (!row) return Promise.reject(missing());
    const change = data.items;
    if (change?.update) {
      const item = row.items.find((current) => current.id === change.update?.where.id);
      if (!item) return Promise.reject(missing());
      Object.assign(
        item,
        Object.fromEntries(
          Object.entries(change.update.data).filter(([, value]) => value !== undefined),
        ),
      );
    }
    if (change?.delete) {
      const index = row.items.findIndex((item) => item.id === change.delete?.id);
      if (index === -1) return Promise.reject(missing());
      row.items.splice(index, 1);
    }
    if (change?.updateMany) {
      for (const item of row.items) {
        if (item.isPacked === change.updateMany.where.isPacked)
          item.isPacked = change.updateMany.data.isPacked;
      }
    }
    if (change?.create)
      row.items.push(
        ...(Array.isArray(change.create) ? change.create : [change.create]).map(toItem),
      );
    if (data.name !== undefined) row.name = data.name;
    row.updatedAt = data.updatedAt;
    return Promise.resolve(detail(row));
  });

  beforeAll(async () => {
    if (databaseUrl) {
      const target = new URL(databaseUrl);
      if (
        target.pathname !== '/packing_test' ||
        !['127.0.0.1', 'localhost'].includes(target.hostname)
      ) {
        throw new Error('Use a disposable loopback database named packing_test');
      }
      database = new PrismaService({ datasourceUrl: databaseUrl });
    }
    const mod = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue(
        database ?? {
          user: {
            findUnique: ({ where: { id } }: { where: { id: string } }) =>
              Promise.resolve(
                users.includes(id)
                  ? { id, email: 'test@example.test', role: UserRole.USER, isActive: true }
                  : null,
              ),
          },
          packingChecklist: {
            create,
            update,
            findMany: ({ where }: { where: { ownerUserId: string } }) =>
              Promise.resolve(
                [...rows.values()]
                  .filter((row) => row.ownerUserId === where.ownerUserId)
                  .map(publicFields),
              ),
            findUnique: (input: Owned) => {
              const row = read(input);
              return Promise.resolve(row ? detail(row) : null);
            },
            delete: (input: Owned) => {
              const row = read(input);
              if (!row) return Promise.reject(missing());
              rows.delete(row.id);
              return Promise.resolve({ id: row.id });
            },
          },
        },
      )
      .compile();
    app = mod.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(createGlobalValidationPipe());
    await app.init();
    await database?.user.createMany({
      data: users.map((id) => ({
        id,
        fullName: 'Packing QA',
        email: id + '@example.test',
        passwordHash: 'unused-in-http-test',
      })),
    });
    const jwt = app.get(JwtService);
    tokens = users.map((sub) =>
      jwt.sign({ sub, type: 'access' }, { secret: process.env.JWT_ACCESS_SECRET }),
    ) as [string, string];
  });
  beforeEach(async () => {
    await database?.packingChecklist.deleteMany({ where: { ownerUserId: { in: users } } });
    rows.clear();
    create.mockClear();
    update.mockClear();
  });
  afterAll(async () => {
    try {
      await database?.user.deleteMany({ where: { id: { in: users } } });
    } finally {
      await app?.close();
    }
  });
  const actor = (which = 0) => 'Bearer ' + tokens[which];
  const http = () => request(app.getHttpServer());

  it('requires authentication and provides all 34 bilingual suggestions in seven categories', async () => {
    await http().get(root).expect(401);
    await http().get(templates).expect(401);
    await http().post(root).send({ name: 'Private' }).expect(401);
    const result = await http().get(templates).set('Authorization', actor()).expect(200);
    const groups = result.body.data as GearSuggestionGroup[];
    expect(groups.map(({ category }) => category)).toEqual([...PACKING_CATEGORIES]);
    const gear = groups.flatMap(({ items }) => items);
    expect(gear).toHaveLength(34);
    expect(new Set(gear.map((entry) => entry.key)).size).toBe(34);
    expect([...new Set(gear.map((entry) => entry.category))].sort()).toEqual(
      [...PACKING_CATEGORIES].sort(),
    );
    expect(gear.every((entry) => entry.names.en && /[\u0d80-\u0dff]/.test(entry.names.si))).toBe(
      true,
    );
  });

  it('creates with selected gear, updates fields and packing state, resets, and deletes', async () => {
    const auth = { Authorization: actor() };
    const created = await http()
      .post(root)
      .set(auth)
      .send({ name: '  Weekend  ', starterKeys: ['tent'], language: 'si' })
      .expect('Cache-Control', 'private, no-store')
      .expect(201);
    const list = created.body.data as PackingChecklist;
    expect(list.name).toBe('Weekend');
    expect(list.items[0]).toMatchObject({ category: 'TENT_SHELTER', isPacked: false });
    expect(list.items[0].name).toMatch(/[\u0d80-\u0dff]/);
    expect(list).not.toHaveProperty('ownerUserId');
    const url = root + '/' + list.id;
    await http().patch(url).set(auth).send({ name: 'Weekend II' }).expect(200);
    const added = await http()
      .post(url + '/items')
      .set(auth)
      .send({ name: 'Mug', category: 'COOKING_FOOD', quantity: 2, notes: ' Take the spare ' })
      .expect(201);
    const item = (added.body.data as PackingChecklist).items.find(({ name }) => name === 'Mug')!;
    expect(item).toMatchObject({ quantity: 2, notes: 'Take the spare' });
    const target = url + '/items/' + item.id;
    await http()
      .patch(target)
      .set(auth)
      .send({ name: 'Cup', quantity: null, isPacked: true })
      .expect(200);
    const reloaded = await http().get(url).set(auth).expect(200);
    expect(reloaded.body.data.summary).toEqual({
      packedCount: 1,
      totalCount: 2,
      remainingCount: 1,
      progressPercent: 50,
    });
    expect(reloaded.body.data.items).toContainEqual(
      expect.objectContaining({ name: 'Cup', quantity: null, isPacked: true }),
    );
    await http().patch(target).set(auth).send({ isPacked: false }).expect(200);
    await http().patch(target).set(auth).send({ isPacked: true }).expect(200);
    const reset = await http()
      .post(url + '/reset')
      .set(auth)
      .expect(201);
    expect(reset.body.data.summary).toMatchObject({
      packedCount: 0,
      totalCount: 2,
      progressPercent: 0,
    });
    const updated = await http().delete(target).set(auth).expect(200);
    expect(updated.body.data.summary.totalCount).toBe(1);
    const empty = await http()
      .delete(url + '/items/' + list.items[0].id)
      .set(auth)
      .expect(200);
    expect(empty.body.data.summary).toEqual({
      packedCount: 0,
      totalCount: 0,
      remainingCount: 0,
      progressPercent: 0,
    });
    await http()
      .post(url + '/starter-items')
      .set(auth)
      .send({ starterKeys: ['tent'], language: 'en' })
      .expect(201);
    await http().delete(url).set(auth).expect(200);
    await http().get(url).set(auth).expect(404);
  });

  it('isolates lists and denies item IDs belonging to any other list', async () => {
    const { body } = await http()
      .post(root)
      .set('Authorization', actor())
      .send({ name: 'Private', starterKeys: ['tent'] })
      .expect(201);
    const url = root + '/' + body.data.id;
    const item = '/items/' + body.data.items[0].id;
    const other = await http()
      .post(root)
      .set('Authorization', actor(1))
      .send({ name: 'Other' })
      .expect(201);
    const received = await http().get(root).set('Authorization', actor(1)).expect(200);
    expect(received.body.data.map(({ name }: { name: string }) => name)).toEqual(['Other']);
    await http().get(url).set('Authorization', actor(1)).expect(404);
    await http().patch(url).set('Authorization', actor(1)).send({ name: 'No' }).expect(404);
    await http().delete(url).set('Authorization', actor(1)).expect(404);
    await http()
      .post(url + '/items')
      .set('Authorization', actor(1))
      .send({ name: 'No', category: 'OTHER' })
      .expect(404);
    await http()
      .post(url + '/reset')
      .set('Authorization', actor(1))
      .expect(404);
    await http()
      .post(url + '/starter-items')
      .set('Authorization', actor(1))
      .send({ starterKeys: ['tent'], language: 'en' })
      .expect(404);
    await http()
      .delete(url + item)
      .set('Authorization', actor(1))
      .expect(404);
    await http()
      .patch(root + '/' + other.body.data.id + item)
      .set('Authorization', actor(1))
      .send({ isPacked: true })
      .expect(404);
    const sameOwner = await http()
      .post(root)
      .set('Authorization', actor())
      .send({ name: 'Another' })
      .expect(201);
    await http()
      .delete(root + '/' + sameOwner.body.data.id + item)
      .set('Authorization', actor())
      .expect(404);
    await http().get(url).set('Authorization', actor()).expect(200);
  });

  it('rejects bad input before writes and translates a nested storage failure without exposing data', async () => {
    const auth = { Authorization: actor() };
    for (const input of [
      { name: '  ' },
      { name: 'a'.repeat(121) },
      { name: 13 },
      { name: 'Valid', ownerUserId: users[1] },
      { name: 'Valid', language: 'fr' },
      { name: 'Valid', starterKeys: ['tent', 'tent'] },
      { name: 'Valid', starterKeys: ['unknown'] },
    ]) {
      await http().post(root).set(auth).send(input).expect(400);
    }
    expect(create).not.toHaveBeenCalled();
    await http()
      .get(root + '/bad-id')
      .set(auth)
      .expect(400);
    if (!database) {
      create.mockRejectedValueOnce(new Error('private test notes'));
      const failure = await http()
        .post(root)
        .set(auth)
        .send({ name: 'Nested', starterKeys: ['tent'] })
        .expect(503);
      expect(JSON.stringify(failure.body)).not.toContain('private test notes');
      expect(create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: {
            ownerUserId: users[0],
            name: 'Nested',
            items: { create: [expect.objectContaining({ category: 'TENT_SHELTER' })] },
          },
        }),
      );
      expect(rows.size).toBe(0);
    } else {
      // Force the nested insert to violate the real VARCHAR constraint after the parent write.
      const tent = GEAR_SUGGESTIONS.find(({ key }) => key === 'tent')!;
      const name = tent.names.en;
      try {
        tent.names.en = 'x'.repeat(121);
        await http()
          .post(root)
          .set(auth)
          .send({ name: 'Rollback', starterKeys: ['tent'] })
          .expect(503);
        expect(await database.packingChecklist.count({ where: { ownerUserId: users[0] } })).toBe(0);
      } finally {
        tent.names.en = name;
      }
    }
    const list = await http()
      .post(root)
      .set(auth)
      .send({ name: 'Valid', starterKeys: ['tent'] })
      .expect(201);
    const url = root + '/' + list.body.data.id + '/items';
    for (const patch of [
      { category: 'UNKNOWN' },
      { quantity: 0 },
      { quantity: 1000 },
      { quantity: 1.5 },
      { quantity: '1' },
      { notes: 'a'.repeat(501) },
    ]) {
      await http()
        .post(url)
        .set(auth)
        .send({ name: 'Item', category: 'OTHER', ...patch })
        .expect(400);
    }
    await http()
      .patch(url + '/' + list.body.data.items[0].id)
      .set(auth)
      .send({ isPacked: 'false' })
      .expect(400);
    await http()
      .patch(url + '/' + list.body.data.items[0].id)
      .set(auth)
      .send({})
      .expect(400);
    expect(update).not.toHaveBeenCalled();
  });
});
