# Docker Infrastructure

Local development containers are orchestrated from the root `docker-compose.yml`:

- `postgres`: `postgis/postgis:16-3.4-alpine` with persistent volume `sl_travel_postgres_data` and init scripts in `postgres/init/`.
- `redis`: `redis:7-alpine` with AOF persistence (`sl_travel_redis_data`) ready for future BullMQ background queues and caching.

Production Dockerfiles for `apps/api` and `apps/web` should be added under this directory when deployment pipelines are finalized.
