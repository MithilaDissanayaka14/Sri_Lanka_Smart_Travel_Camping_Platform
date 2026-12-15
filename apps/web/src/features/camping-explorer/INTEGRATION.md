# Screen 04 — Camping Explorer

## Implementation and routes

The supplied documents are requirements/planning references, not evidence of existing
endpoints or schema fields. Inspected the router/layout/Home links, Screen 02, shared
UI, preferences, clients/types, camping/admin/media modules, validation, auth guards,
response interceptors, Prisma schema/migrations, review moderation and map provider.
The working tree was clean before this feature. No migrations, seeds or environment
changes were made.

- Frontend: `/camping` under `MainLayout`; existing Navbar Camping active state,
  Home category cards, previews, search and Footer links already target this route.
- Backend: extend the existing `apps/api/src/modules/camping/` module. Its controller
  already uses `camping-sites`; no duplicate `camping-sites` module was created.
- `GET /api/v1/camping-sites` is public, using the existing JWT public decorator,
  global 100 requests/minute throttler, validation pipe and response/error envelopes.
- `GET /api/v1/camping-sites/filters?lang=en` returns public catalogue options.
- Existing featured/gallery endpoints and their contracts remain compatible.
- Cards retain the existing `/camping?site=<slug>` detail convention. Screen 05 is
  still pending: the page explains that state and offers return to discovery through
  router state. No full detail screen or invented route was added.

## Actual API contract

Success is `ApiSuccessResponse<PaginatedResponse<CampingListingItem>>`, where `data`
contains `items`, `total`, `page`, `limit`, `totalPages`. Empty results have total 0
and totalPages 1, matching the existing page-based convention. Pages beyond the end
return no rows; the client replaces the URL with the last available page.

| Parameter       | Rules                                                                                                                                                         |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `q`             | Trimmed/NFC-normalized, max 120 characters. Case-insensitive public English/Sinhala name, area, district and summary search. No moderation/provenance search. |
| `district`      | Repeated exact `districtEn` values from the catalogue; OR. Sinhala labels use `districtSi`.                                                                   |
| `type`          | Repeated existing `CampingCategory` enum values: FREE, PAID, GOVERNMENT_NATIONAL_PARK, PRIVATE; OR.                                                           |
| `facility`      | Repeated exact structured array values from public content; all selected required (AND).                                                                      |
| `status`        | Repeated actual VerificationStatus enum values; OR. Includes UNVERIFIED. Approval does not change trust status.                                               |
| `sort`          | name-asc (default), name-desc, updated. Localized name sorting or actual updatedAt descending, followed by unique id ascending.                               |
| `page`, `limit` | Integers; page 1–500, limit 1–50 (defaults 1/12). All filters apply before pagination.                                                                        |
| `lang`          | en or si, using the existing localized content contract.                                                                                                      |

Groups and search combine with AND. Unknown query fields, invalid enums, unknown
catalogue district/facility values and unsupported price/spatial inputs return 400
through the existing error envelope. Catalogue queries use only public content:
district groups capped at 100 and distinct facility strings at 500. These are bounded
directory vocabularies, not a new national location or facility taxonomy.

Public visibility is exactly moderation APPROVED + operational ACTIVE + visibility
PUBLIC. No separate publication/archive/soft-delete field exists; admin archive uses
the existing operational/visibility rules. Counts and rows share the same predicate
inside a repeatable-read Prisma transaction. All query values use Prisma parameters;
the fixed facility catalogue SQL has no interpolated input. No server cache exists
here. Client query keys include language and all effective inputs, exclude view, and
use cancellation. Admin camping/submission/media mutations invalidate the directory
and catalogue; remote changes follow the existing query stale-time policy.

The query selects card fields only and one approved primary IMAGE relation per site.
Serialization rechecks entityId/campingSiteId and reuses the public Cloudinary mapper.
No private moderation/submitter fields, raw gallery metadata, prices, rating or
coordinates appear in this response. Cards use neutral fallbacks for absent/broken
images and show actual updatedAt or lastVerifiedAt with the correct label.

## Data-dependent controls and remaining dependencies

- Enabled: district, camping type, facilities and trust multi-select; public search;
  A–Z/Z–A/Recently Updated; Grid/List; pagination; removable chips; mobile native
  dialog with independent draft/Apply/Clear/Close/Escape and focus restoration.
- CampingSite has no province field/relation or canonical location reference data.
  Province and dependent province/district controls are omitted rather than inferred.
  Backend owner can later supply canonical location IDs and relationships.
- Facilities are structured string arrays, without bilingual labels or stable taxonomy
  IDs. API/UI preserve approved strings verbatim, including English in Sinhala mode.
  Activities and suitability/access taxonomies do not exist and are omitted.
- Decimal price/currency exist, but pricing basis and comparability do not. Price
  fields/controls/sorts are omitted. No public approved review aggregate exists;
  ReviewModerationItem is an admin governance queue, so ratings are omitted.
- Saved Places API/state and functional map renderer are pending. Save/Map/Nearest
  controls stay hidden. No location permission is requested. Legacy map/nearby URLs
  show a non-blocking message; district browsing remains available.
- PostGIS geography(Point,4326) and GIST indexes exist. Nearby is not implemented;
  coordinates (including suppressed/approximate locations) are omitted entirely.
  No spatial SQL or migrations were introduced. Query plans need review against the
  team's populated database before adding indexes or changing search strategy.

## Changed files

- `apps/web/src/features/camping-explorer/`: page, components, URL state, labels,
  filter groups, query hook, shared-client services, tests and this handoff.
- `apps/web/src/app/router/AppRouter.tsx`: replace Camping placeholder.
- `apps/api/src/modules/camping/camping-listing.service.ts`,
  `dto/list-camping-query.dto.ts`, controller and module: public API/catalogue.
- `packages/shared-types/src/index.ts`: listing/query/catalogue contracts; Home
  preview types are unchanged.
- `apps/api/test/camping-listing.e2e-spec.ts`: HTTP tests with actual AppModule,
  guards, validation/envelopes and mocked Prisma (no database mutations).
- Admin query hooks and media upload component: invalidate camping listing cache
  after content publication/visibility/media changes in the same application.

## Verification and limits

On 15 December 2026: lint, workspace typecheck and full frontend/backend production
build passed. Tests passed: 61 web, 37 API unit and 33 API HTTP (131 total; 34 new
Screen 04 tests). The build retains the existing large-chunk advisory. Changed-file
Prettier and `git diff --check` pass. Full `pnpm format:check` reports 211 untouched
checkout files, including CRLF/LF differences; unrelated files were not reformatted.

Run from the root: `pnpm lint`, `pnpm typecheck`, `pnpm test`,
`pnpm test:api:e2e`, `pnpm build`, `pnpm format:check`. Scoped Prettier and
`git diff --check` cover changed files; repository-wide formatting can include
unrelated CRLF checkout differences and is reported separately in the final handoff.

Backend HTTP tests cover guest access, hidden records, identical row/count predicates,
public search, multi-filter semantics, deterministic pages/order, approved associated
media, public-field projection, localized catalogue and invalid/unsupported queries.
Frontend tests cover the real shared Axios serialization plus interaction paths with
mocked transport: combined search/filters, URL history, pagination, view changes,
drawer drafts/focus, error/retry, empty/loading/image failure, Sinhala/dark preferences
and pending Details return. Test data lives only in tests, never the application or
live API error path.

Live probes to API port 4000 and Vite port 5173 timed out. API startup logged the
configured PostgreSQL at localhost:5432 unreachable. Therefore populated PostgreSQL
execution, live Swagger/Cloudinary integration, BrowserRouter server refresh, and
visual mobile/tablet/desktop checks in both languages/themes remain unverified in
this environment. No successful live end-to-end run is claimed. Responsive styles
follow Screen 02: 1/2/3 columns, desktop sidebar at 1024px, drawer below, landscape
media, shared theme/font tokens, 44px controls, focus and reduced-motion treatment.
