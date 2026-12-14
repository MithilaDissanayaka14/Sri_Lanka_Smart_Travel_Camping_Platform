# Local Development Setup

## 1. Install Dependencies

From the repository root:

```bash
pnpm install --frozen-lockfile
```

## 2. Configure Environment Files

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

Edit `apps/api/.env` and ensure `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` are set to distinct strings of at least 32 characters.

On Windows PowerShell, use `Copy-Item` instead of `cp`. Do not overwrite existing `.env` files.
Use Node.js 24 LTS and the pinned pnpm 12.29.0 release.

## 3. Start Docker Services (PostgreSQL + PostGIS & Redis)

```bash
pnpm docker:up
```

Verify containers are healthy:

```bash
docker compose ps
```

PostgreSQL is exposed on host port **5433**, mapped to port 5432 inside the container,
to avoid conflicting with native PostgreSQL. The API `.env.example` uses this port.
To override it, set `POSTGRES_PORT` in the shell or a root `.env` file and update
`DATABASE_URL` in `apps/api/.env` to match. Compose does not read `apps/api/.env`.

Verify PostGIS is active inside the PostgreSQL container:

```bash
docker compose exec postgres psql -U sltravel -d sl_travel -c "SELECT PostGIS_Full_Version();"
```

## 4. Generate Prisma Client & Apply Migrations

```bash
pnpm db:generate
pnpm db:migrate:deploy
pnpm db:seed
```

## 5. Build Shared Types & Start Apps

```bash
pnpm dev
```

`pnpm dev` builds shared types, then starts both the API and frontend watchers.
The seed populates categories, destinations, camping sites, and responsible-tourism tips.

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:4000/api/v1`
- Swagger UI: `http://localhost:4000/api/docs`
- Health check: `http://localhost:4000/api/v1/health`

## 6. Running Checks Before Committing

```bash
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test
pnpm test:api:e2e
pnpm build
```
