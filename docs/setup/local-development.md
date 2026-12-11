# Local Development Setup

## 1. Install Dependencies

From the repository root:

```bash
pnpm install
```

## 2. Configure Environment Files

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

Edit `apps/api/.env` and ensure `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` are set to distinct strings of at least 32 characters.

## 3. Start Docker Services (PostgreSQL + PostGIS & Redis)

```bash
pnpm docker:up
```

Verify containers are healthy:

```bash
docker compose ps
```

Verify PostGIS is active inside the PostgreSQL container:

```bash
docker compose exec postgres psql -U sltravel -d sl_travel -c "SELECT PostGIS_Full_Version();"
```

## 4. Generate Prisma Client & Apply Migrations

```bash
pnpm db:generate
pnpm db:migrate:deploy
```

## 5. Build Shared Types & Start Apps

```bash
pnpm build:shared
pnpm dev
```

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
