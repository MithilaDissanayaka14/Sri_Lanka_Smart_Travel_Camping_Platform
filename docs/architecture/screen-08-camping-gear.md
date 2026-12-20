# Screen 08: Camping Gear & Checklist

Open **Camping Gear & Checklist** from Camping Explorer or visit `/camping-gear`. Guests go through the existing sign-in flow and return to the requested URL. A selected list is represented by `?checklist=<uuid>`; opening an unavailable list does not reveal whether another account owns it.

| Requirement         | Result                                                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| FR-01, FR-02        | Create, select and reload multiple private named checklists.                                                              |
| FR-03, FR-04, FR-05 | Add named items to seven fixed categories, with optional quantity and notes.                                              |
| FR-06, FR-07, FR-08 | Edit, delete, pack and unpack items. Deletion and bulk unpacking require confirmation.                                    |
| FR-09               | The API counts rows rather than quantities and returns packed, total, remaining and rounded percent; an empty list is 0%. |
| FR-10               | Select from 34 bilingual starter items, during creation or on an existing list.                                           |
| FR-11               | Rename a checklist. Checklists can also be permanently deleted with confirmation.                                         |
| FR-12               | Deferred: the repository has no trip persistence and ownership contract.                                                  |
| FR-13               | JWT authentication plus owner and parent-list constraints on reads and writes.                                            |
| FR-14               | Loading, empty, error, retry and save feedback. Failed form input stays in the open dialog.                               |

## API

All routes below are relative to `/api/v1` and use the existing success envelope `{ success: true, data, timestamp }` and standard error envelope. All require the standard access token. Private list responses use `Cache-Control: private, no-store`.

| Method and path                                | Request                                                               | Success data                                                                                         |
| ---------------------------------------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| GET `/packing-gear/templates`                  | —                                                                     | Seven ordered groups with category and suggestions, each with a stable key and English/Sinhala names |
| GET `/packing-checklists`                      | —                                                                     | Owned summaries with ID, name and update timestamp                                                   |
| POST `/packing-checklists`                     | Name, optional unique starter keys and language (`en` or `si`)        | Checklist detail (201)                                                                               |
| GET / PATCH `/packing-checklists/:id`          | PATCH: new name                                                       | Checklist detail                                                                                     |
| DELETE `/packing-checklists/:id`               | —                                                                     | Deleted checklist ID                                                                                 |
| POST `/packing-checklists/:id/items`           | Name, category, optional quantity and notes                           | Checklist detail (201)                                                                               |
| PATCH `/packing-checklists/:id/items/:itemId`  | At least one of name, category, quantity, notes or boolean `isPacked` | Checklist detail                                                                                     |
| DELETE `/packing-checklists/:id/items/:itemId` | —                                                                     | Checklist detail                                                                                     |
| POST `/packing-checklists/:id/starter-items`   | One or more unique starter keys and language                          | Checklist detail (201)                                                                               |
| POST `/packing-checklists/:id/reset`           | —                                                                     | Checklist detail with all items unpacked (201)                                                       |

Checklist detail adds `items` and `summary` to the list summary. The detail and item payloads omit owner IDs and internal relation fields. Names are trimmed and required (120 characters maximum); optional notes are trimmed (500 maximum). Quantity is an integer between 1 and 999. Use `null` to clear notes or quantity. Category and starter keys must be canonical, and IDs must be UUIDs. Field types are validated as supplied. Duplicate item names are allowed. Stored starter item names use the language chosen when added; changing the UI language does not rewrite personal item names.

The authenticated identity comes from the existing JWT strategy and lookup. The caller cannot supply an owner ID, and a missing or foreign object returns the same 404. A nested item write is scoped through the owned parent; starter selection and list creation use a single Prisma nested write. Database errors sent to the client omit private content. The API inherits the existing rate limit. Client cache keys are partitioned by identity and cleared on sign-out; React renders names and notes as text. The initial feature has no public catalogue, custom or priority categories, offline mutation queue, archiving, or administrator checklist interface.

## Files and local setup

- Web: `apps/web/src/features/camping-gear/` (screen, dialogs, bilingual copy, typed client, component tests). `AppRouter.tsx` and `CampingExplorerPage.tsx` provide the route and entry point. `AuthProvider.tsx` clears private cache entries and shares the initial token refresh across Strict Mode effect runs; `Auth.test.tsx` verifies protected reload behavior.
- API: `apps/api/src/modules/packing-checklists/` (catalogue, DTOs, routes, Prisma service and unit test), `apps/api/src/app.module.ts`, and `apps/api/test/packing-checklists.e2e-spec.ts`. Shared request and response types live in `packages/shared-types/src/index.ts`.
- Data: `apps/api/prisma/schema.prisma` adds `PackingChecklist`, `PackingChecklistItem` and `PackingCategory`. Migration `20261216120000_packing_checklists` creates both tables, ownership and item indexes, cascading foreign keys and a quantity constraint. Existing user rows are unchanged by the migration.

Using the repository's normal local environment, run `pnpm db:migrate:deploy`, `pnpm db:generate`, and `pnpm dev`. Sign in and open `/camping-gear`. There are no new runtime environment variables or providers.

Run `pnpm test`, `pnpm test:api:e2e --runInBand`, `pnpm lint`, `pnpm typecheck` and `pnpm build`. The checklist HTTP suite normally uses an isolated Prisma double. To repeat it with real persistence, apply migrations to a disposable local database named `packing_test`, set `PACKING_E2E_DATABASE_URL` to its loopback connection URL, and run `pnpm --filter @sl-travel/api test:e2e --runInBand packing-checklists`. The suite creates and cleans up its own test accounts. The real database run also forces a nested item insertion failure and verifies the parent was rolled back.

The implementation was verified with 80 web tests, 38 API unit tests and 51 HTTP tests. Chrome exercised the real API and disposable database through guest sign-in and return, starter selection, item changes, reload, sign-out, and access with a second account. Layout and dialog focus were checked at 390, 768 and 1440 pixels in English and Sinhala, in both themes. Changed TypeScript and Markdown files passed formatting; the repository-wide formatter still flags existing files outside this change.

Suggested PR title: **Add private camping gear checklists**. Suggested description: Travellers can create named packing lists from 34 bilingual suggestions, add notes and quantities, and track packing progress. Checklist and item operations are scoped to the signed-in owner, with API and UI coverage for persistence, validation, failure recovery and cross-account isolation.
