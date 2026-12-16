# Screen 03 — Destination Details

## Scope and repository findings

The working tree was clean before this change. Both supplied specifications were
read as requirements and planning references; proposed fields/endpoints were checked
against the repository. Reused MainLayout, Navbar/Footer, shared UI/tokens/fonts,
English/Sinhala preferences, Axios, TanStack Query, media mapping and trust badges.

Destination had only Home previews and a public gallery API. A minimal real public
profile endpoint is now implemented using the existing model. This feature has no
development fixture, no fabricated facts, and no fallback from live errors to test
data. Test fixtures exist only in tests.

## Actual routes and API

- Canonical frontend: `/destinations/:slug` under MainLayout. Explore remains active.
- API: `GET /api/v1/destinations/:slug?lang=en` (or `si`). Guest access uses the
  existing Public decorator; global throttling and validation/error handling apply.
- Envelope: `ApiSuccessResponse<DestinationDetailsDto>`. DTO extends the shared
  DestinationCardDto with `gallery`, `updatedAt`, `sourceUrl`. Gallery is bounded to
  the first 24 approved associated images, ordered primary first, sortOrder, then id.
- Public predicate is exactly APPROVED moderation + ACTIVE operational status +
  PUBLIC visibility, matching existing public destination services. Invalid/missing,
  pending/rejected, closed, private/restricted/protected records all use the same
  generic 404 without exposing hidden data. Slugs use the admin model's lowercase
  hyphenated pattern and maximum 120 characters; only existing `lang` query is allowed.
- Protected/Sensitive destinations are excluded by the existing public policy.
  Public approximate and exact coordinates are both omitted: the profile query
  does not select latitude, longitude or geography at all. Directions/Map are hidden,
  and sharing contains only canonical slug, never query coordinates or client state.
- Existing `GET /api/v1/destinations/:slug/media` keeps its array response and public
  parent checks, with stricter image/entity association filtering and a 24-image cap.
- Home previews, search suggestions, map previews and Screen 02 development cards
  now advertise canonical detail links. Legacy `/explore?place=...` and
  `/destinations?place=...` redirect to canonical details and preserve the discovery
  query as router return state. Ordinary legacy listing/category links still work.
- Details breadcrumbs return to validated internal discovery state, falling back to
  `/destinations`. Shared URLs work independently of that optional router state.

## Supported content and sections

The hero displays only approved associated media, public name, district, province,
active category and actual verification status. The inline gallery uses numbered
selectors, previous/next and ArrowLeft/ArrowRight, with no autoplay, lightbox or
focus-trapping dialog. Layout reserves landscape media space, with missing/broken
image fallback. Existing approved captions are displayed. There are no separate
photo license/credit fields; media owners must supply appropriate approved captions
or extend the media contract before photos requiring additional credits are used.

Share uses native share, canonical copy-link fallback and a manual selectable link
if clipboard access fails. Native cancellation never copies silently. Pending Save,
Directions and Map actions are omitted rather than routing to placeholder screens.

Overview uses the existing approved short description; there is no long-description
or highlight model. Key facts show recorded district/province only (province currently
has English text only). Practical guidance uses the recorded visitingGuidance string;
fees/hours/permits explicitly say unknown/not verified. No activity, facility,
accessibility, seasonal, duration or difficulty values are inferred from prose.

Location always remains textual. Weather, nearby services and advisories have an
explicit local unavailable explanation and do not block the profile. Reviews and
factual reports have separate unavailable sections, never a combined rating feed.
Sources show a safe HTTP(S) source link/name and actual lastVerifiedAt/updatedAt.
The record-level trust badge explicitly does not verify unknown individual facts.

## Pending teammate contracts

- Destination model has no structured activities/facilities/fees/hours/permits,
  field-level trust metadata, source history events, suitability or long description.
  Backend/content owners must agree these models before adding those sections.
- Route Planner and Interactive Map are placeholder routes; the Mapbox provider is
  unimplemented. No preselection/action contract is agreed, so no guessed query
  parameters or external directions URLs are introduced. A working provider and
  visibility-safe position are prerequisites for those actions.
- Saved Places has no public save/unsave API or saved-state contract. Existing auth
  uses `/login?returnTo=...`; use that when a functioning save action is supplied.
  No identity-sensitive mutation was added.
- ReviewModerationItem is an admin governance queue, not an agreed public review,
  factual-report, attribution or submission API. Public pagination/write/report-abuse
  contracts are pending; no moderation data or fabricated aggregate is exposed.
- Weather/AI providers are no-ops; no destination-specific nearby-service or alert
  contract exists. No optional network calls are made to speculative endpoints.
- There is no agreed related-destination relation/order/pagination contract. Related
  cards are omitted instead of labelling unrelated Home highlights as related.
- Screen 02's full listing API remains pending; its labelled development-only preview
  is unchanged except for canonical links. Details now use the real endpoint.

## Changed files

- `apps/web/src/features/destination-details/`: page, gallery, share controls, trust
  panel, language copy, typed service, query hook, tests and this handoff.
- `packages/shared-types/src/index.ts`: DestinationDetailsDto contract.
- Destination controller/service: public profile, selective serialization, gallery
  constraints; Search/Map services: canonical destination detail links.
- AppRouter, LegacyExploreRedirect, Screen 02 fixture links and navigation tests:
  canonical route and legacy compatibility. Existing Home components consume API
  detailRoute and need no separate link implementation.
- Admin query hooks/media upload component: invalidate destination detail cache
  after publication, visibility and media changes within the application.
- `apps/api/test/destination-details.e2e-spec.ts`: actual AppModule HTTP/guard/
  validation/serialization tests with mocked Prisma; existing Home gallery test
  updated to assert the stricter media contract.

## Verification

On 15 December 2026: `pnpm lint`, workspace typecheck and full production build
passed. All 159 tests pass (75 web, 37 API unit, 47 API HTTP), including 28 new
Screen 03 tests. Scoped Prettier and `git diff --check` pass. Repository-wide
formatting reports 207 untouched files, including checkout line-ending differences;
unrelated formatting was left unchanged. The build retains the large-chunk advisory.

New tests: 14 frontend and 14 backend HTTP cases. Cover canonical/legacy links and
return state, guest loading, unavailable/private responses, retry without fake data,
partial data, gallery controls/image errors, canonical copy/native share cancellation,
clipboard denial, language/theme preferences, API language/cancellation, visibility,
unsafe source links, association checks and coordinate/private-field omission.

Run root `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:api:e2e`, `pnpm build`,
and `pnpm format:check`; scoped Prettier plus `git diff --check` verify changed files.
Final command results and untouched formatting failures are listed in the chat handoff.

Live probes on ports 4000 and 5173 timed out. Another Vite process already owns the
project lock, and the API server reported port 4000 already in use. Existing
processes were left untouched. The API/database environment was not changed.
HTTP tests mock Prisma and do not establish successful execution against populated
PostgreSQL or real Cloudinary. Live backend transport, deployed refresh handling and
visual desktop/tablet/mobile checks remain unverified here. Responsive implementation
uses shared theme/font tokens, one-column mobile, desktop overview/fact columns,
wrapped labelled actions, 44px controls, short mobile hero and reduced-motion states.

## Follow-up audit — 16 December 2026

Rechecked the existing route, legacy links, API projection, gallery, sharing and integration contracts against the previously read Screen 03 specifications. The working tree was clean. Fixed image-error recovery when approved media retains its ID but receives a replacement URL; added a regression test. Long captions/source names now wrap. Existing behaviors were retained rather than rewritten. Save, planner/map, public reviews/reports, related records and structured visitor facts still lack the previously documented contracts. Live frontend/API probes now return connection refused on ports 5173/4000; real API and responsive visual verification remain unavailable. Scoped formatting passes; repository-wide formatting still reports 207 untouched files. See the chat handoff for current test/build results.
