# Screen 02 — Explore Destinations

## Repository findings and scope

The repository uses React Router 8 under `MainLayout`, Tailwind 4 theme tokens,
`PreferencesProvider` for English/Sinhala and light/dark preferences, the shared
Axios `apiClient`, and a single TanStack `QueryClient`. Public Home content and
admin moderation/media management are implemented. Authentication supports
`/login?returnTo=...` through `sanitizeReturnTo`. Several other product screens
are placeholders. Screen 02 reuses those foundations and changes no backend,
database, auth, theme, or shared type contracts.

The supplied specifications describe intended behavior and visual design. Their
suggested paths, API examples, filters, and taxonomy were checked against code;
they are not treated as implemented contracts or authorization for other features.

## Changed files

- `DestinationsPage.tsx`: public page composition, query states, integration notices.
- `components/`: search, desktop filters, native modal filter drawer, removable chips,
  toolbar, Grid/List card, broken-image fallback, matching loading skeletons.
- `hooks/`: URL parsing/validation/writing and cancellable TanStack queries.
- `types/destination.types.ts`: screen-local data adapter and UI contracts. Card
  and pagination fields reuse `DestinationCardDto` and `PaginationMeta`.
- `data/`: English/Sinhala labels and a development-only snapshot of eight public
  seed records. No coordinates, media URLs, ratings, or invented timestamps.
- `services/destinations.service.ts`: explicit development/unavailable adapters.
- `LegacyExploreRedirect.tsx`: preserves old Home/API links and router state.
- `DestinationsPage.test.tsx`, `destination-data.test.ts`: interaction, history,
  dependent filters, pagination, error, localization, and production-boundary tests.
- Shared integration: `AppRouter.tsx`, Navbar/Footer Explore links, Home Hero and
  Popular Destinations CTAs, Quick Search destination target, Home route test,
  and `apps/web/.env.example` documenting the preview switch.
  Navbar branding may shrink/truncate on narrow screens so navigation, language
  and theme controls remain reachable; its accessible name is preserved.

## Current behavior

Run `pnpm dev:web` and open `/destinations`. In development, the visible
“Development preview · sample data” label identifies the seed snapshot. Set
`VITE_DESTINATIONS_DEV_FIXTURE=false` to disable it. Production always shows an
honest unavailable state and Home link, regardless of this flag. Fixtures are
imported only inside the Vite development branch, never as an API error fallback.

The snapshot preserves existing seed descriptions, names, categories, sources,
and verification statuses. These are demonstrations, not live verified results.
Only seed records with `APPROVED`, `ACTIVE`, and `PUBLIC` were copied. Images use
a neutral fallback because no permitted images accompany this snapshot. Actual
`lastVerifiedAt` values are absent, so no dates or freshness claims are invented.

Search matches the snapshot's English/Sinhala name, description, district, and
English province. There is no separate alternate-name/town/keyword index in the
current Destination model. Typeahead is optional and is omitted to avoid mixing
live suggestions with fixture results.

Filters use existing `destinations`/`attractions` category slugs and the five
platform verification values, including `UNVERIFIED`. Province/district choices
come from the snapshot, not a claim to complete island-wide reference data.
Multi-select is supported by the local adapter only. Selection within a group
uses OR; groups and search combine with AND. Districts narrow to the union of
selected provinces; incompatible districts are removed. The sidebar applies
immediately; the mobile/tablet native dialog stages changes until Apply. Clear
in the dialog clears the draft. Escape/Close cancels; native modal behavior
contains focus, and cleanup restores focus and scrolling.

The local adapter uses six items per page and stable snapshot order by default;
A–Z/Z–A use the localized public name with a slug tie-breaker. This pagination
and order are development choices, not an assumed backend agreement. Search,
filter, and sort changes reset to page 1. Grid/List changes keep pagination and
do not refetch identical results. Out-of-range pages are bounded by the adapter
and corrected in the URL. No page totals appear without supplied metadata.

URL keys: `q`, repeated `province`, `district`, `category`, `status`, `sort`,
`page`, `view`. Defaults are omitted. Unrelated keys survive edits. Existing Home
`category=destination`/`attraction` values map to actual plural slugs. Refresh,
shared links, and Back/Forward restore committed state and search input.

## Verified code contracts and pending handoffs

| Area               | Existing contract / evidence                                                                                                                                                                                                                                                       | Required handoff                                                                                                                                                                                                                                                                                      |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Public listing     | `DestinationsController` has only `GET /api/v1/destinations/popular` (`lang`, `limit` 1–12) and `GET /api/v1/destinations/:slug/media` (`lang`). Popular is featured-only, with no search/filter/pagination.                                                                       | Backend owner must provide the public listing route, DTO validation, stable default sort, supported multi-select parameters, filter reference endpoint, pagination and totals. Do not expand the featured endpoint into a presumed full directory.                                                    |
| Envelope/errors    | `ApiSuccessResponse<T>` contains `data`; `AllExceptionsFilter` returns `success:false`, `error:{code,message,details?}`, `path`, `timestamp`.                                                                                                                                      | Once the listing is agreed, replace the unavailable adapter using existing `apiClient`/`unwrapApiResponse`; promote approved contracts to shared types with the backend owner. Errors must continue to reach the retry UI.                                                                            |
| Public policy      | Existing services require moderation `APPROVED`, operational `ACTIVE`, visibility `PUBLIC`; media must be approved. Community status is independent of moderation.                                                                                                                 | Apply the same policy before querying/counting public records. Never send restricted/sensitive exact coordinates in a public listing payload.                                                                                                                                                         |
| Taxonomy/reference | `GET /api/v1/categories` accepts `lang` as `en` or `si` and returns active Home categories; several route to separate features. `Destination` has one category relation. Province is nullable English text; district is bilingual text. No province/district reference API exists. | Confirm listing-specific categories, stable province/district IDs, bilingual province labels, valid dependency mappings, and whether multi-select is supported.                                                                                                                                       |
| Details            | Home cards and search responses advertise `/explore?place=<slug>`. The router has no implemented Details screen.                                                                                                                                                                   | Preserve that existing link. The legacy redirect retains its query/state; Screen 02 explains the pending Details handoff and offers Back to results, retaining discovery state. Replace this integration only when Screen 03 owner agrees on the final route. No invented `/destinations/:id` screen. |
| Saving             | No public saved-place API, contract, or saved-state field exists. Login's safe `returnTo` convention already exists.                                                                                                                                                               | Saved Places owner must supply save/unsave/authenticated saved IDs and invalidation semantics before enabling independent Save controls. Use the existing login return path for guests when supported.                                                                                                |
| Map/nearby         | Mapbox provider methods throw 503 even with a configured token. `/map/preview` is a Home preview, not listing-filtered map data.                                                                                                                                                   | Map owner must provide a working renderer and visibility-safe result coordinates; spatial search/manual location contracts are also pending. Map is hidden; old map/nearby query links show a non-blocking explanation with working Grid/List. Screen 02 never requests location.                     |
| Other controls     | Destination has no facilities, season, difficulty, suitability fields; public cards expose no approved review aggregate or `updatedAt`.                                                                                                                                            | These filters and Rating/Nearest/Recently Updated sorts remain omitted until approved data and listing support exist.                                                                                                                                                                                 |

## Verification

Verification on 13 December 2026:

- ESLint and workspace TypeScript checks pass.
- Web tests: 46 pass, including 20 new Screen 02 tests.
- API unit tests: 37 pass; API end-to-end tests: 11 pass.
- Frontend/backend production build passes. Main/Three.js bundles emit the
  over-500 kB size advisory. No fixture chunk or unique fixture content appears
  in the production bundle.
- Changed feature/integration files pass Prettier; `git diff --check` passes.
  Repository-wide Prettier reports 208 untouched files. The unchanged CSS checkout
  has CRLF line endings while Prettier requires LF; its HEAD content passes.
  Broad formatting was left outside this feature.
- Chrome visually checked actual built components at 1440px, 768px and 390px in
  both English/Sinhala and light/dark themes, plus 320px Sinhala dark. Native
  drawer layout/Apply, dependent district narrowing, filter count/chips and
  horizontal List presentation were also checked. Fixed shared Navbar clipping
  and Card padding conflicts. Checks used a temporary standalone local harness
  with the same components, providers and styles because localhost was
  unreachable from browser and HTTP probes. This does not verify live Vite,
  BrowserRouter HTTP refresh handling, or API transport. Modal focus restoration
  is covered by automated interaction tests; native focus containment still
  needs a keyboard/screen-reader pass on the deployed app.
- No live listing API integration is claimed: the endpoint is absent from the
  controller and Swagger decorators. Swagger/health and featured endpoint probes
  timed out; API startup logs report the configured database at `localhost:5432`
  unreachable. No environment or database changes were made.

Tests cover shared URL restore, Back/Forward, combined search/filter behavior,
dependent district cleanup, sorting, page boundaries, view preservation, preview
labelling, modal draft/apply/cancel and focus restoration, errors/retry, no
location requests, image failure, and shared Sinhala/dark preferences. Native
dialog focus containment itself requires a real browser; jsdom tests mock only
the missing `showModal`/`close` methods.

Responsive classes use one column below 640px, two from 640px, and three from
1280px. The 220px sidebar appears from 1024px; smaller screens use the drawer.
The feature uses existing font stacks (including Noto Sans Sinhala), semantic
headings/labels, 44px actions, token-based dark surfaces and native focus states.
Skeleton pulse and image zoom respect reduced-motion preferences.
