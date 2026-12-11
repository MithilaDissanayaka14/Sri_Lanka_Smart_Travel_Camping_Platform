-- Enable PostGIS and cryptographic UUID helpers for local development containers.
-- Note: The Prisma SQL migration also executes CREATE EXTENSION IF NOT EXISTS postgis
-- so managed or non-Docker PostgreSQL databases receive the extension as well.

CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

