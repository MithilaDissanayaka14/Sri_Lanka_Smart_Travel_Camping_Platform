# System Architecture Overview

## 1. Architectural Style

The platform is structured as a **pnpm monorepo** containing:

- **`apps/web`**: Feature-oriented React SPA (Vite, Tailwind CSS v4, TanStack Query, React Router).
- **`apps/api`**: **NestJS modular monolith** organized around domain modules (`auth`, `users`, `health`, and future `destinations`, `camping`, `routes`, `reviews`, `trips`, `notifications`, `admin`) plus isolated external integration boundaries (`integrations/*`).
- **`packages/shared-types`**: Shared TypeScript contracts (API envelopes, roles, supported languages, common geometry types) consumed by both frontend and backend.

A modular monolith was chosen over microservices for the initial phase to keep transactions, schema evolution, local development, and deployments simple while maintaining strict module boundaries.

## 2. Database & PostGIS Geospatial Strategy

The database engine is **PostgreSQL 16 with PostGIS 3.4**.

- The `postgis` extension is explicitly enabled in the initial reviewed SQL migration (`apps/api/prisma/migrations/20261211000000_init_foundation/migration.sql`) and in the Docker container init script (`infrastructure/docker/postgres/init/01-enable-postgis.sql`).
- **Important Prisma Limitation**: Standard Prisma scalar fields (`Float`, `Decimal`, `Json`) do not give native spatial indexing or PostGIS distance/containment operators.
- **Planned Geospatial Implementation**:
  1. Future spatial tables (such as `destinations`, `camping_sites`, `essential_services`, `routes`) will declare `location Unsupported("geography(Point, 4326)")` or `path Unsupported("geography(LineString, 4326)")` in `schema.prisma`, paired with reviewed SQL migrations that add `GIST` indexes (`CREATE INDEX ... USING GIST (location)`).
  2. Spatial queries (nearest camping sites via `ST_DWithin`, distance calculations via `ST_Distance`, bounding-box map viewport queries via `ST_MakeEnvelope`) will be encapsulated inside dedicated repository/query methods using `prisma.$queryRaw` with parameterized tagged templates.

## 3. Authentication & Security Baseline

- **Password Hashing**: `argon2` (`argon2id` default) via `AuthService`. Plaintext passwords are never logged or stored.
- **Access Tokens**: Short-lived signed JWT (`15m` default) validated by `JwtStrategy` and enforced globally by `JwtAuthGuard` (routes opt out explicitly via `@Public()`).
- **Refresh Tokens**: Signed JWT carrying a `jti` UUID stored in `refresh_tokens` as an `argon2` hash (`token_hash`). Refresh endpoints rotate the token on every use and revoke all user sessions if a previously revoked refresh token is replayed.
- **RBAC**: `@Roles(UserRole.ADMIN)` metadata enforced by `RolesGuard`.
- **HTTP Hardening**: `helmet`, strict `CORS` (`FRONTEND_URL` + credentials), `@nestjs/throttler` rate limiting, and global `ValidationPipe` (`whitelist: true`, `forbidNonWhitelisted: true`).

## 4. Media Storage (Cloudinary)

- `CloudinaryService` lives strictly on the backend and reads `CLOUDINARY_*` credentials from validated environment variables.
- The frontend never receives `CLOUDINARY_API_SECRET`.
- Uploads use backend-generated **signed upload parameters** (`createSignedUploadParams`), returning `signature`, `timestamp`, `apiKey`, `cloudName`, and `uploadUrl` so clients upload directly to Cloudinary.
- **Planned PostgreSQL Media Schema**: Future `media_assets` table will store only metadata (`id`, `public_id`, `secure_url`, `resource_type`, `width`, `height`, `bytes`, `format`, `uploaded_by_id`, entity foreign keys) — binary media files are never stored in PostgreSQL.

## 5. External Integration Boundaries & Future Readiness

- **Maps (`integrations/maps`)**: `MAP_PROVIDER_TOKEN` interface with `MapboxProvider` skeleton.
- **Weather (`integrations/weather`)**: `WEATHER_PROVIDER_TOKEN` interface with `NoopWeatherProvider` until weather vendor is finalized.
- **AI (`integrations/ai`)**: `AI_PROVIDER_TOKEN` interface with `NoopAiProvider` until LLM provider is finalized.
- **Background Jobs (Redis / BullMQ)**: `docker-compose.yml` provisions Redis and `REDIS_URL` is configured as optional in env validation so BullMQ queues (weather sync, notifications, AI trip generation) can be added without breaking base startup.
- **Error Monitoring (Sentry)**: `SENTRY_DSN` is reserved in backend environment validation for wiring `@sentry/node` into `AllExceptionsFilter` in staging/production.

## 6. Known Foundation Limitations

- Business domain modules (`destinations`, `camping`, `routes`, `reviews`, `trips`, `notifications`, `admin`) are intentionally not implemented yet.
- `MapboxProvider`, `NoopWeatherProvider`, and `NoopAiProvider` throw `503 ServiceUnavailableException` when invoked until vendor API clients are implemented.
- End-to-end tests in `apps/api/test/app.e2e-spec.ts` mock `PrismaService` so CI runs without a live database; full DB-backed integration tests should be added alongside domain migrations.
