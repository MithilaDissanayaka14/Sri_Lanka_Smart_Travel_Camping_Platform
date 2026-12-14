# Sri Lanka Smart Travel & Camping Platform

A pnpm monorepo for discovering destinations and camping experiences across Sri Lanka.

## Quick start (Docker + Windows PowerShell)

Install **Node.js 24 LTS**, **pnpm 12.29.0**, and **Docker Desktop** with the Linux
engine running. Run these commands from the repository root. Copy the example files
only on the first setup; keep any existing local configuration.

```powershell
Copy-Item apps/api/.env.example apps/api/.env
Copy-Item apps/web/.env.example apps/web/.env
```

In `apps/api/.env`, replace `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` with two
different random values of at least 32 characters. Run this command twice:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Then run each command in order, continuing only after it succeeds:

```powershell
pnpm install --frozen-lockfile
pnpm docker:up
# Wait until PostgreSQL is healthy; repeat this status check if necessary.
docker compose ps
pnpm db:generate
pnpm db:migrate:deploy
pnpm db:seed
pnpm dev
```

Open [the frontend](http://localhost:5173), [Swagger](http://localhost:4000/api/docs),
and [API health](http://localhost:4000/api/v1/health).
The health response should contain `data.status: "ok"` and `data.checks.database: "up"`.

**Docker PostgreSQL uses host port `5433`**, mapped to container port `5432`, to avoid
conflicts with native PostgreSQL installations. The API example environment matches
these Docker defaults. Redis runs on `6379` and is optional for current features.

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Technology Stack](#2-technology-stack)
3. [Repository Structure](#3-repository-structure)
4. [Prerequisites](#4-prerequisites)
5. [Clone the Repository](#5-clone-the-repository)
6. [Configure the Local Environment](#6-configure-the-local-environment)
7. [Set Up PostgreSQL and PostGIS](#7-set-up-postgresql-and-postgis)
8. [Install Dependencies and Prepare the Database](#8-install-dependencies-and-prepare-the-database)
9. [Run the Applications](#9-run-the-applications)
10. [API Documentation and Health Check](#10-api-documentation-and-health-check)
11. [Git and GitHub Team Workflow](#11-git-and-github-team-workflow)
12. [Branch and Commit Naming](#12-branch-and-commit-naming)
13. [Pull Request and Code Review Rules](#13-pull-request-and-code-review-rules)
14. [Database and Prisma Guidelines](#14-database-and-prisma-guidelines)
15. [Environment and Secret Management](#15-environment-and-secret-management)
16. [Before Committing](#16-before-committing)
17. [Troubleshooting](#17-troubleshooting)
18. [Important Team Rules](#18-important-team-rules)

## 1. Project Overview

The current implementation includes a database-backed homepage, destination and
camping previews, search suggestions, English/Sinhala content, JWT authentication,
user accounts, an admin dashboard, content moderation, and a Cloudinary media workflow.

Some product routes still display placeholders. AI and weather use no-op providers;
external integrations require their own credentials and implementation. A successful
startup does not mean every planned travel-planning feature is complete.

## 2. Technology Stack

| Area                     | Technology                                              |
| ------------------------ | ------------------------------------------------------- |
| Workspace                | pnpm workspaces, TypeScript                             |
| Frontend                 | React 19, Vite, Tailwind CSS v4, React Router           |
| Data and forms           | TanStack Query, Axios, React Hook Form, Zod             |
| Backend                  | Node.js, NestJS modular monolith, REST                  |
| Database                 | PostgreSQL 16 + PostGIS, Prisma 6                       |
| Authentication           | JWT access/refresh tokens, Argon2                       |
| Integrations             | Cloudinary, Mapbox abstraction, AI/weather abstractions |
| Documentation and checks | Swagger, ESLint, Prettier, Vitest, Jest, GitHub Actions |

## 3. Repository Structure

```text
Sri_Lanka_Smart_Travel_Camping_Platform/
├── apps/
│   ├── web/                   # React frontend
│   └── api/                   # NestJS backend
│       └── prisma/            # Schema, migrations, seed and admin bootstrap
├── packages/shared-types/     # Shared runtime constants and TypeScript contracts
├── infrastructure/            # Database initialization and infrastructure notes
├── docs/
│   ├── setup/                 # Local setup and environment reference
│   ├── api/                   # API conventions
│   └── architecture/          # System overview
├── .github/workflows/         # CI checks
├── docker-compose.yml         # PostgreSQL/PostGIS and Redis
├── package.json               # Root commands
└── pnpm-workspace.yaml
```

## 4. Prerequisites

- Git.
- **Node.js 24 LTS**, matching CI and the verified local setup. Older Node 22
  installations need at least 22.13 to satisfy the toolchain.
- **pnpm 12.29.0**, pinned in `package.json`.
- Docker Desktop / Docker Engine with Compose v2, or a native PostgreSQL installation
  with PostGIS available.

```bash
node --version
pnpm --version
docker compose version
```

If pnpm is unavailable, install the pinned version:

```bash
npm install --global pnpm@12.29.0
```

If your Node installation includes Corepack, `corepack enable` is another option;
Corepack uses the repository's `packageManager` pin.

## 5. Clone the Repository

```bash
git clone <GITHUB_REPOSITORY_URL>
cd <REPOSITORY_FOLDER>
```

Use the actual team repository URL. For an existing checkout, start from its root;
you do not need to clone again.

## 6. Configure the Local Environment

For PowerShell, use the copy commands in [Quick start](#quick-start-docker--windows-powershell).
For macOS, Linux, or Git Bash:

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

The API requires these values (Docker development defaults shown):

```env
NODE_ENV=development
PORT=4000
FRONTEND_URL=http://localhost:5173
DATABASE_URL=postgresql://sltravel:sltravel_local_dev_pw@localhost:5433/sl_travel?schema=public
JWT_ACCESS_SECRET=replace_with_your_own_random_access_secret_at_least_32_characters
JWT_REFRESH_SECRET=replace_with_a_different_random_refresh_secret_at_least_32_characters
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
```

Generate your own distinct JWT secrets using the command in Quick start. The database
credentials above are for local Docker development only. For native PostgreSQL, set
your actual username, password, database, and port instead; URL-encode reserved
characters in credentials.

The frontend uses:

```env
VITE_API_BASE_URL=http://localhost:4000/api/v1
```

Cloudinary, Mapbox, weather, AI, and Sentry variables can remain empty for basic
startup. Cloudinary uploads need valid backend Cloudinary credentials. Only public,
browser-safe values belong in `VITE_*` variables.

See [the environment reference](docs/setup/environment-variables.md) for all variables.
Restart the applications after changing environment files.

## 7. Set Up PostgreSQL and PostGIS

### Docker (recommended)

```bash
pnpm docker:up
docker compose ps
docker compose exec -T postgres psql -U sltravel -d sl_travel -c "SELECT PostGIS_Full_Version();"
```

Wait until PostgreSQL reports `healthy` before migrating. To start only the required
database and wait automatically, use `docker compose up -d --wait postgres`.

Docker stores database files in a named volume. `pnpm docker:down` stops the containers
and preserves that volume. To use a different host port, set `POSTGRES_PORT` in your
shell or a root `.env` file before starting Compose, then set the same port in the
API's `DATABASE_URL`. Compose does **not** read `apps/api/.env` for port overrides.

### Native PostgreSQL alternative

Create a local database and enable PostGIS using a database administrator account:

```sql
CREATE DATABASE smart_traveller;
-- Connect to smart_traveller before the following command.
CREATE EXTENSION IF NOT EXISTS postgis;
SELECT PostGIS_Full_Version();
```

Set `apps/api/.env` to the native database's credentials and port (usually `5432`).
Skip Docker if using this option. Migrations also enable PostGIS and pgcrypto, so the
migration account needs the appropriate extension privileges.

See [local development details](docs/setup/local-development.md).

## 8. Install Dependencies and Prepare the Database

From the repository root, after configuring the environment and starting PostgreSQL:

Stop any running API or `pnpm dev` process with `Ctrl+C` before generating Prisma
Client. On Windows, the running API locks Prisma's query-engine DLL.

```bash
pnpm install --frozen-lockfile
pnpm db:generate
pnpm db:migrate:deploy
pnpm db:seed
```

These commands install locked dependencies, generate Prisma Client, apply the four
committed migrations, and populate homepage content. A fresh seed creates 6 categories,
14 destinations, 6 camping sites, and 4 responsible-tourism tips. It preserves existing
admin-edited content when run again. Seeding does not create a login account.

Use `pnpm db:migrate:deploy` after pulling new migrations. Use `pnpm db:migrate` only
when intentionally authoring a new migration. Do not reset an existing database to
work around a migration error.

## 9. Run the Applications

Start both applications with one command:

```bash
pnpm dev
```

This builds shared types and starts both the NestJS watcher and Vite. Alternatively,
run `pnpm dev:api` and `pnpm dev:web` in separate terminals; each prepares shared types.
If you edit shared contracts while the servers are running, rebuild them with
`pnpm build:shared` and restart the affected application.

| Application                | URL                                 |
| -------------------------- | ----------------------------------- |
| Frontend                   | http://localhost:5173               |
| Backend API                | http://localhost:4000/api/v1        |
| Swagger (development only) | http://localhost:4000/api/docs      |
| API/database health        | http://localhost:4000/api/v1/health |
| Admin login                | http://localhost:5173/admin/login   |

Keep the terminal open; stop the applications with `Ctrl+C`.

### Optional admin access

Register a normal user through `/register`. For admin access, set
`ADMIN_BOOTSTRAP_EMAIL` and `ADMIN_BOOTSTRAP_PASSWORD` in `apps/api/.env`, then run:

```bash
pnpm admin:bootstrap
```

The admin password must be 12-128 characters and include uppercase, lowercase, a digit,
and a symbol. Bootstrap preserves an existing admin account and refuses to overwrite
a normal user. Remove the bootstrap values from your environment after provisioning.

### Run the compiled applications locally

```bash
pnpm build
```

Then use two terminals:

```bash
# Terminal 1: API; reads apps/api/.env
pnpm --filter @sl-travel/api start:prod
```

```bash
# Terminal 2: preview the frontend build on http://localhost:4173
pnpm --filter @sl-travel/web preview --port 4173 --strictPort
```

For this preview, set `FRONTEND_URL=http://localhost:4173` in `apps/api/.env` and restart
the API so CORS permits the preview origin. Restore `5173` when returning to development.
`start:prod` runs compiled code; set `NODE_ENV=production` explicitly for production
behavior (including disabling Swagger). Vite preview is a local preview server.

## 10. API Documentation and Health Check

```bash
curl http://localhost:4000/api/v1/health
curl "http://localhost:4000/api/v1/home?lang=en"
```

In PowerShell, use `Invoke-RestMethod http://localhost:4000/api/v1/health`.
A working database returns `data.status: "ok"` and `data.checks.database: "up"`.
The health endpoint can return HTTP 200 with `status: "degraded"` when PostgreSQL is
down, so inspect its body. The seeded home endpoint should return populated sections.

API routes use `/api/v1` and a common success/error envelope. Routes require JWT
authentication unless marked public; admin routes additionally require the admin role.
See [API conventions](docs/api/api-conventions.md) before changing endpoints.

## 11. Git and GitHub Team Workflow

### Main rule

- `main` is the shared stable integration branch.
- Do not push feature work directly to `main`.
- Implement each assigned task in its own feature branch.
- Submit changes through a Pull Request (PR).
- The team leader or assigned reviewer reviews and merges PRs.

### A. First-time setup

Clone once:

```bash
git clone <GITHUB_REPOSITORY_URL>
cd <REPOSITORY_FOLDER>
```

Check the current branch:

```bash
git branch
```

### B. Before starting a new task

Update local `main`:

```bash
git switch main
git pull origin main
```

Create a branch from the latest `main`:

```bash
git switch -c feature/your-feature-name
```

Examples:

```bash
git switch -c feature/destinations
git switch -c feature/camping-sites
git switch -c feature/trip-planner
```

### C. While working

Check changed files:

```bash
git status
```

Stage only relevant files:

```bash
git add <file-or-folder>
```

Commit with a clear message:

```bash
git commit -m "feat: implement destination listing"
```

Push your branch:

```bash
git push -u origin feature/your-feature-name
```

For later pushes on the same branch:

```bash
git push
```

### D. Create a Pull Request

1.  Open the repository on GitHub.
2.  Select **Compare & pull request**, or create a PR from the Pull
    Requests tab.
3.  Set the base branch to `main`.
4.  Set the compare branch to your feature branch.
5.  Explain what you implemented, how it was tested, and any known
    limitations.
6.  Link the relevant task or issue if one exists.
7.  Request review from the team leader or assigned reviewer.
8.  Wait for approval before merging.

Do not merge your own PR unless the team leader explicitly assigns that
responsibility.

### E. After your PR is merged

Update your local `main`:

```bash
git switch main
git pull origin main
```

Create your next feature branch from the updated `main`.

If an existing feature branch is still in progress and needs the latest
`main` changes:

```bash
git switch main
git pull origin main

git switch feature/your-feature-name
git merge main
```

Resolve conflicts, run relevant tests, and push the updated branch:

```bash
git push
```

**Important:** `git pull` pulls from the current branch's configured
upstream. To bring `main` changes into a feature branch, explicitly
update `main` and merge it as shown above.

### F. If Git reports a merge conflict

1.  Run `git status` to identify conflicted files.
2.  Open each file and resolve the conflict markers.
3.  Ensure the final code retains the intended changes from both
    branches.
4.  Run formatting, type checks, and relevant tests.
5.  Stage resolved files and complete the merge if Git requires it.
6.  Push the branch and update the PR.

If unsure, ask the team leader before choosing one version and
discarding the other.

## 12. Branch and Commit Naming

### Branch names

Purpose Example

---

New feature `feature/destinations`
Bug fix `fix/login-validation`
Documentation `docs/update-readme`
Refactoring `refactor/auth-module`
Tests `test/destination-service`

### Commit message examples

```text
feat: add destination listing endpoint
feat: implement camping site cards
fix: resolve login validation issue
docs: update local setup instructions
test: add auth service unit tests
refactor: simplify destination repository
```

Keep commits focused. Avoid messages such as `update`, `changes`, or
`final code`.

## 13. Pull Request and Code Review Rules

Every PR should:

- Have a clear title and description.
- Address one feature, fix, or closely related task.
- Avoid unrelated formatting or generated-file changes.
- Include tests where appropriate.
- Pass relevant lint, typecheck, test, and build checks.
- Avoid `.env` files, credentials, local database files, and build
  output.
- Explain database schema changes and migration impact.
- Include screenshots for meaningful UI changes where useful.

Reviewers should check correctness, security, architecture consistency,
and possible effects on other developers' work. Keep PRs reasonably
small.

## 14. Database and Prisma Guidelines

The project uses Prisma with PostgreSQL and PostGIS.

When changing the Prisma schema:

1.  Discuss shared or cross-module schema changes with the team before
    implementing them.
2.  Update `apps/api/prisma/schema.prisma`.
3.  Create a migration using the team's agreed workflow.
4.  Review the generated SQL migration before committing it.
5.  Commit both the schema and migration files.
6.  Tell the team what migration needs to be applied.

Do not edit an already-applied shared migration to rewrite its history.
Create a new migration instead.

Use `pnpm db:migrate:deploy` to apply committed migrations to a local
database.

### PostGIS note

Prisma does not provide full native support for all PostGIS spatial
types and operators. The project architecture uses reviewed SQL
migrations and parameterized raw SQL repository methods for spatial
operations. Follow [the system overview](docs/architecture/system-overview.md); do not store coordinates
as arbitrary strings or bypass the agreed spatial strategy.

### Database collaboration

Use a separate local database for normal development. Coordinate schema
changes through Git migrations. Do not share local database passwords or
overwrite another developer's data.

## 15. Environment and Secret Management

- Never commit `.env` or local `.env.*` files, credentials, tokens, or
  private keys.
- Commit `.env.example` templates with placeholder values only.
- Never put private secrets in `VITE_*` frontend variables.
- Keep Cloudinary API secrets and JWT signing secrets on the backend.
- Do not paste secrets into GitHub Issues, PR descriptions,
  screenshots, or chat messages.
- If a secret is accidentally committed, treat it as exposed: notify
  the team leader and rotate it. Removing it in a later commit does
  not make the exposed secret safe again.

## 16. Before Committing

Run the checks relevant to your changes:

```bash
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test
pnpm test:api:e2e
pnpm build
```

If a command is unavailable or fails, report that accurately in your PR.
Do not claim tests passed if they were not run.

For frontend changes, check relevant pages at desktop and mobile sizes.
For backend changes, test endpoints through automated tests or Swagger
where appropriate.

## 17. Troubleshooting

### `pnpm` is not recognized

Check Node.js and Corepack availability, enable Corepack if available,
and use the package manager version declared by the repository. Reopen
the terminal after installation or configuration.

### Database connection error

Check that PostgreSQL is running, the database exists, credentials are
correct, port `5433` (Docker) or your native PostgreSQL port is correct, and `DATABASE_URL` points to the
intended database. Ensure PostGIS is installed and enabled if required
by the migration.

If upgrading an existing checkout from the old Docker port `5432`, update the port in
`apps/api/.env` to `5433` and run `docker compose up -d --wait postgres` to recreate
the container with its existing volume. A healthy Docker container on a conflicting
port can still leave the API connecting to a different native PostgreSQL server.
Changing Compose credentials does not change passwords already stored in a database
volume; use the existing credentials or intentionally manage the database user.

Do not share your `.env` file when asking for help. Share the error
after removing passwords, tokens, and secrets.

### Prisma Client or migration issue

Stop the API first, then run:

```bash
pnpm db:generate
pnpm --filter @sl-travel/api exec prisma migrate status
```

Inspect the migration state. Do not delete migration folders or run a
database reset command without team-leader approval.

### Windows `EPERM` when generating Prisma Client

An error renaming `query_engine-windows.dll.node.tmp...` to
`query_engine-windows.dll.node` usually means a running API or Prisma Studio process
has the DLL open. Stop `pnpm dev`, `pnpm dev:api`, any compiled API server, and Prisma
Studio with `Ctrl+C` in their terminals. Keep PostgreSQL running, then run:

```bash
pnpm db:generate
pnpm db:migrate:deploy
pnpm db:seed
pnpm dev
```

If a project process remains after closing its terminal, use Task Manager to end only
that project's Node.js process and retry generation. The `package.json#prisma`
deprecation warning is separate from the DLL lock and does not block Prisma 6 generation.

### Port already in use

Another application may be using port `4000` or `5173`. Stop the other
process or coordinate a port change with the team. Keep frontend and
backend environment settings consistent.

Vite uses `strictPort` so it fails clearly when `5173` is occupied. If you choose a
different frontend port, also update the API's `FRONTEND_URL` and restart it.

### Frontend cannot reach backend

Check that the backend is running at `http://localhost:4000`,
`VITE_API_BASE_URL` is `http://localhost:4000/api/v1`, `FRONTEND_URL` is
`http://localhost:5173`, and there are no CORS or network errors in the
browser console or backend terminal.

### Git says the branch is behind

Update local `main` using `git pull origin main`, then integrate `main`
into your feature branch as described above. Resolve conflicts and run
tests before pushing.

## 18. Important Team Rules

1.  Always pull the latest `main` before creating a new feature branch.
2.  Never develop directly on `main`.
3.  Never push directly to `main`.
4.  Use a separate feature branch for each assigned task.
5.  Create a Pull Request for every feature or fix.
6.  Do not merge without review and required checks.
7.  Never commit `.env` files, secrets, `node_modules`, or build output.
8.  Coordinate database schema changes and commit migrations.
9.  Do not change shared architecture, dependencies, API conventions, or
    common types without team discussion.
10. Communicate blockers, breaking changes, and shared-file edits early.
11. Keep long-running feature branches updated with `main`.
12. Test your changes before requesting review.

---

## Need Help?

If setup fails, share the command you ran and the relevant error output
with the team leader. Remove passwords, access tokens, and other secrets
before sharing logs.

**Start here:** clone the repository, configure your own environment,
prepare your local PostgreSQL/PostGIS database, install dependencies,
apply migrations, run the frontend and backend, and create a feature
branch for your assigned task.
