# Docker Infrastructure

Local development containers are orchestrated from the root `docker-compose.yml`:

- `postgres`: `postgis/postgis:16-3.4-alpine` with persistent volume `sl_travel_postgres_data` and init scripts in `postgres/init/`.
- `redis`: `redis:7-alpine` with AOF persistence (`sl_travel_redis_data`) ready for future BullMQ background queues and caching.

PostgreSQL is exposed at `localhost:5433` by default; its container port remains `5432`.
Override the host port with `POSTGRES_PORT` in your shell or a root `.env` file and
keep `apps/api/.env`'s `DATABASE_URL` in sync. Existing database volumes are preserved
when containers are recreated. Redis is optional for the current application.

Production Dockerfiles for `apps/api` and `apps/web` should be added under this directory when deployment pipelines are finalized.
