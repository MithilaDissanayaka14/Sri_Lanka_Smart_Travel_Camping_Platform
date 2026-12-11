# Sri Lanka Smart Travel & Camping Platform

A team-built travel intelligence platform focused on discovering
destinations, planning routes, and finding camping experiences across
Sri Lanka.

> **Project status:** Initial development foundation. The repository
> currently contains the monorepo scaffold, frontend and backend
> applications, shared types, database foundation, authentication
> baseline, API health endpoint, and developer documentation. Product
> features are being developed incrementally.

## Table of Contents

1.  [Project Overview](#1-project-overview)
2.  [Technology Stack](#2-technology-stack)
3.  [Repository Structure](#3-repository-structure)
4.  [Prerequisites](#4-prerequisites)
5.  [Clone the Repository](#5-clone-the-repository)
6.  [Configure the Local
    Environment](#6-configure-the-local-environment)
7.  [Set Up PostgreSQL and PostGIS](#7-set-up-postgresql-and-postgis)
8.  [Install Dependencies and Prepare the
    Database](#8-install-dependencies-and-prepare-the-database)
9.  [Run the Applications](#9-run-the-applications)
10. [API Documentation and Health
    Check](#10-api-documentation-and-health-check)
11. [Git and GitHub Team Workflow](#11-git-and-github-team-workflow)
12. [Branch and Commit Naming](#12-branch-and-commit-naming)
13. [Pull Request and Code Review
    Rules](#13-pull-request-and-code-review-rules)
14. [Database and Prisma Guidelines](#14-database-and-prisma-guidelines)
15. [Environment and Secret
    Management](#15-environment-and-secret-management)
16. [Before Committing](#16-before-committing)
17. [Troubleshooting](#17-troubleshooting)
18. [Important Team Rules](#18-important-team-rules)

## 1. Project Overview

The Sri Lanka Smart Travel & Camping Platform aims to help local and
international travellers explore Sri Lanka and make better-informed
travel and camping decisions.

Planned platform capabilities include destination discovery, camping
site discovery, interactive maps, route and travel information,
AI-assisted trip planning, budget estimation, weather and
travel-readiness information, reviews and community reports, information
verification, saved places, and administrative tools.

**Important:** These are product goals. Not every feature is implemented
in the current initial scaffold. Check the current codebase, assigned
task, and project specifications before assuming a feature or endpoint
already exists.

## 2. Technology Stack

  -----------------------------------------------------------------------
  Area                                Technology
  ----------------------------------- -----------------------------------
  Monorepo                            pnpm workspaces

  Frontend                            React, TypeScript, Vite

  Styling                             Tailwind CSS v4

  Routing                             React Router

  Server state                        TanStack Query

  Forms and validation                React Hook Form, Zod

  Backend                             Node.js, NestJS

  API style                           REST API

  Database                            PostgreSQL

  Geospatial support                  PostGIS

  ORM                                 Prisma

  Authentication                      JWT access and refresh tokens

  API documentation                   Swagger / OpenAPI

  Shared contracts                    TypeScript shared-types package

  Media integration                   Cloudinary integration foundation

  Maps integration                    Provider abstraction / Mapbox
                                      foundation

  Weather and AI                      Provider abstractions; provider
                                      implementations may be pending

  Quality checks                      ESLint, formatting, TypeScript,
                                      tests

  CI                                  GitHub Actions
  -----------------------------------------------------------------------

The backend is designed as a **modular monolith**. Keep domain logic
within the relevant NestJS modules rather than introducing microservices
without team agreement.

## 3. Repository Structure

``` text
Smart_traveller/
├── apps/
│   ├── web/                 # React frontend
│   └── api/                 # NestJS backend
│       └── prisma/          # Prisma schema and migrations
├── packages/
│   └── shared-types/        # Shared TypeScript contracts
├── infrastructure/          # Local infrastructure configuration
├── docs/                    # Project and technical documentation
├── .github/                 # GitHub Actions and repository config
├── docker-compose.yml       # Optional Docker services
├── package.json             # Root scripts and workspace config
├── pnpm-workspace.yaml
└── README.md
```

Folders will grow as features are implemented. Follow the existing
structure and module conventions.

## 4. Prerequisites

Install:

1.  **Git**.
2.  **Node.js** --- use an active LTS release compatible with this
    repository.
3.  **pnpm** --- use the version specified by the root `package.json`
    `packageManager` field, if present.
4.  **PostgreSQL with PostGIS**.
5.  **Visual Studio Code or Antigravity** (recommended).

Check versions:

``` bash
git --version
node --version
pnpm --version
```

If Corepack is available:

``` bash
corepack enable
```

Use the package manager version declared by the repository. Do not
independently upgrade dependencies or the package manager without team
agreement.

### Optional: Docker

Docker Compose configuration is included. Docker is optional if
PostgreSQL and PostGIS are already installed locally. The Compose
configuration may use a different database name, username, password, and
PostgreSQL image version from your local installation. If using Docker,
follow `docker-compose.yml` and `docs/local-development.md`. Do not mix
Docker credentials with a separately installed local PostgreSQL
instance.

## 5. Clone the Repository

Clone the team's GitHub repository once:

``` bash
git clone <GITHUB_REPOSITORY_URL>
cd <REPOSITORY_FOLDER>
```

Replace the placeholder with the URL shared by the team leader. It will
look similar to:

``` text
https://github.com/ORGANIZATION_OR_USERNAME/REPOSITORY_NAME.git
```

Do not clone again every time the project changes. After the first
clone, use `git pull` to receive updates.

## 6. Configure the Local Environment

Environment files are local to each developer's machine and must never
be committed.

From the repository root, create both environment files.

**Windows PowerShell:**

``` powershell
Copy-Item apps/api/.env.example apps/api/.env
Copy-Item apps/web/.env.example apps/web/.env
```

**macOS / Linux / Git Bash:**

``` bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

### Backend: `apps/api/.env`

Configure at least:

``` env
NODE_ENV=development
PORT=4000
FRONTEND_URL=http://localhost:5173

DATABASE_URL=postgresql://YOUR_DB_USER:YOUR_DB_PASSWORD@localhost:5432/YOUR_DB_NAME?schema=public

JWT_ACCESS_SECRET=replace_with_a_unique_random_secret_at_least_32_characters
JWT_REFRESH_SECRET=replace_with_a_different_unique_random_secret_at_least_32_characters

JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
```

Each developer should create their **own local database** and use their
own credentials.

Generate two different strong secrets locally. For example:

``` bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Run it twice. Use one output for `JWT_ACCESS_SECRET` and the other for
`JWT_REFRESH_SECRET`.

Other integrations such as Cloudinary, Mapbox, weather, AI, Redis, and
Sentry may have optional variables. Configure them only when your
assigned feature requires them and the team has provided setup
instructions.

### Frontend: `apps/web/.env`

The example file normally contains:

``` env
VITE_API_BASE_URL=http://localhost:4000/api/v1
```

Only public browser-safe values may use the `VITE_` prefix. **Never put
database credentials, JWT signing secrets, Cloudinary API secrets, or
other private credentials in frontend variables.**

See `docs/environment-variables.md` for the project's environment
variable reference.

## 7. Set Up PostgreSQL and PostGIS

Each developer should use a local PostgreSQL database for normal
development.

1.  Install and start PostgreSQL.
2.  Ensure PostGIS is available for that PostgreSQL installation.
3.  Create a separate project database, for example:

``` sql
CREATE DATABASE smart_traveller;
```

4.  Connect to that database and enable PostGIS:

``` sql
CREATE EXTENSION IF NOT EXISTS postgis;
```

5.  Verify PostGIS:

``` sql
SELECT PostGIS_Full_Version();
```

6.  Set the correct connection string in `apps/api/.env`:

``` env
DATABASE_URL=postgresql://YOUR_DB_USER:YOUR_DB_PASSWORD@localhost:5432/smart_traveller?schema=public
```

Replace the username and password with the credentials configured on
your machine. URL-encode reserved characters in the password if needed.

**Do not use another developer's local database credentials.** Do not
point several developers at one shared development database unless the
team leader has explicitly arranged it and defined data and migration
rules.

### Docker alternative

If using Docker, inspect `docker-compose.yml` and
`docs/local-development.md` first. Start services with:

``` bash
pnpm docker:up
```

Verify them with:

``` bash
docker compose ps
```

Use either the Docker database or your local PostgreSQL database in your
`.env`. Do not assume their connection strings are interchangeable.

## 8. Install Dependencies and Prepare the Database

Run these commands from the repository root:

``` bash
pnpm install
pnpm db:generate
pnpm db:migrate:deploy
pnpm build:shared
```

-   `pnpm install` installs workspace dependencies.
-   `pnpm db:generate` generates Prisma Client.
-   `pnpm db:migrate:deploy` applies committed Prisma migrations to the
    configured database.
-   `pnpm build:shared` builds the shared types package.

If a command fails, inspect the complete error and check your
environment configuration. Do not delete migrations or reset the
database to make an error disappear.

## 9. Run the Applications

Start both applications from the repository root:

``` bash
pnpm dev
```

Or use two terminals:

**Terminal 1 --- Backend:**

``` bash
pnpm dev:api
```

**Terminal 2 --- Frontend:**

``` bash
pnpm dev:web
```

  Application             URL
  ----------------------- -------------------------------------
  Frontend                http://localhost:5173
  Backend API base        http://localhost:4000/api/v1
  Swagger documentation   http://localhost:4000/api/docs
  Health check            http://localhost:4000/api/v1/health

Keep the development terminals open while using the applications. Stop a
process with `Ctrl + C`.

## 10. API Documentation and Health Check

Open Swagger:

``` text
http://localhost:4000/api/docs
```

Check API and database health:

``` text
http://localhost:4000/api/v1/health
```

A healthy response should indicate that the service is running and the
database check is up.

API conventions:

-   API routes use the `/api/v1` prefix.
-   Successful responses use the common response envelope.
-   Errors use the common error envelope.
-   Routes require JWT authentication by default unless explicitly
    marked public.
-   Role-restricted routes use the project's role guard.

Read `docs/api-conventions.md` before adding or changing endpoints.
Follow the existing response, authentication, and authorization
conventions.

## 11. Git and GitHub Team Workflow

### Main rule

-   `main` is the shared stable integration branch.
-   Do not push feature work directly to `main`.
-   Implement each assigned task in its own feature branch.
-   Submit changes through a Pull Request (PR).
-   The team leader or assigned reviewer reviews and merges PRs.

### A. First-time setup

Clone once:

``` bash
git clone <GITHUB_REPOSITORY_URL>
cd <REPOSITORY_FOLDER>
```

Check the current branch:

``` bash
git branch
```

### B. Before starting a new task

Update local `main`:

``` bash
git switch main
git pull origin main
```

Create a branch from the latest `main`:

``` bash
git switch -c feature/your-feature-name
```

Examples:

``` bash
git switch -c feature/destinations
git switch -c feature/camping-sites
git switch -c feature/trip-planner
```

### C. While working

Check changed files:

``` bash
git status
```

Stage only relevant files:

``` bash
git add <file-or-folder>
```

Commit with a clear message:

``` bash
git commit -m "feat: implement destination listing"
```

Push your branch:

``` bash
git push -u origin feature/your-feature-name
```

For later pushes on the same branch:

``` bash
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

``` bash
git switch main
git pull origin main
```

Create your next feature branch from the updated `main`.

If an existing feature branch is still in progress and needs the latest
`main` changes:

``` bash
git switch main
git pull origin main

git switch feature/your-feature-name
git merge main
```

Resolve conflicts, run relevant tests, and push the updated branch:

``` bash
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

  Purpose         Example
  --------------- ----------------------------
  New feature     `feature/destinations`
  Bug fix         `fix/login-validation`
  Documentation   `docs/update-readme`
  Refactoring     `refactor/auth-module`
  Tests           `test/destination-service`

### Commit message examples

``` text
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

-   Have a clear title and description.
-   Address one feature, fix, or closely related task.
-   Avoid unrelated formatting or generated-file changes.
-   Include tests where appropriate.
-   Pass relevant lint, typecheck, test, and build checks.
-   Avoid `.env` files, credentials, local database files, and build
    output.
-   Explain database schema changes and migration impact.
-   Include screenshots for meaningful UI changes where useful.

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
operations. Follow `docs/system-overview.md`; do not store coordinates
as arbitrary strings or bypass the agreed spatial strategy.

### Database collaboration

Use a separate local database for normal development. Coordinate schema
changes through Git migrations. Do not share local database passwords or
overwrite another developer's data.

## 15. Environment and Secret Management

-   Never commit `.env` or local `.env.*` files, credentials, tokens, or
    private keys.
-   Commit `.env.example` templates with placeholder values only.
-   Never put private secrets in `VITE_*` frontend variables.
-   Keep Cloudinary API secrets and JWT signing secrets on the backend.
-   Do not paste secrets into GitHub Issues, PR descriptions,
    screenshots, or chat messages.
-   If a secret is accidentally committed, treat it as exposed: notify
    the team leader and rotate it. Removing it in a later commit does
    not make the exposed secret safe again.

## 16. Before Committing

Run the checks relevant to your changes:

``` bash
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
correct, port `5432` is correct, and `DATABASE_URL` points to the
intended database. Ensure PostGIS is installed and enabled if required
by the migration.

Do not share your `.env` file when asking for help. Share the error
after removing passwords, tokens, and secrets.

### Prisma Client or migration issue

Run:

``` bash
pnpm db:generate
pnpm --filter api exec prisma migrate status
```

Inspect the migration state. Do not delete migration folders or run a
database reset command without team-leader approval.

### Port already in use

Another application may be using port `4000` or `5173`. Stop the other
process or coordinate a port change with the team. Keep frontend and
backend environment settings consistent.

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

------------------------------------------------------------------------

## Need Help?

If setup fails, share the command you ran and the relevant error output
with the team leader. Remove passwords, access tokens, and other secrets
before sharing logs.

**Start here:** clone the repository, configure your own environment,
prepare your local PostgreSQL/PostGIS database, install dependencies,
apply migrations, run the frontend and backend, and create a feature
branch for your assigned task.
