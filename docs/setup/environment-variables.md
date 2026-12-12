# Environment Variables Reference

Never commit `.env` files. Only `.env.example` templates are tracked in Git.
The backend validates all environment variables at startup via Zod (`apps/api/src/config/env.schema.ts`), and the frontend validates public variables in `apps/web/src/config/env.ts`.

## Backend (`apps/api/.env`)

| Variable                           | Required  | Default                 | Description                                                                                                                                                 |
| ---------------------------------- | --------- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NODE_ENV`                         | No        | `development`           | `development`, `test`, or `production`                                                                                                                      |
| `PORT`                             | No        | `4000`                  | HTTP port for NestJS API                                                                                                                                    |
| `FRONTEND_URL`                     | No        | `http://localhost:5173` | Allowed CORS origin for browser requests                                                                                                                    |
| `DATABASE_URL`                     | **Yes**   | —                       | PostgreSQL connection string (`postgresql://...`)                                                                                                           |
| `JWT_ACCESS_SECRET`                | **Yes**   | —                       | Access token signing secret (min 32 chars)                                                                                                                  |
| `JWT_REFRESH_SECRET`               | **Yes**   | —                       | Refresh token signing secret (min 32 chars)                                                                                                                 |
| `JWT_ACCESS_EXPIRES_IN`            | No        | `15m`                   | Access token TTL (`15m`, `1h`, etc.)                                                                                                                        |
| `JWT_REFRESH_EXPIRES_IN`           | No        | `7d`                    | Refresh token TTL (`7d`, `30d`, etc.)                                                                                                                       |
| `REDIS_URL`                        | No        | —                       | Optional Redis URL for future BullMQ workers                                                                                                                |
| `SENTRY_DSN`                       | No        | —                       | Optional Sentry DSN for error tracking                                                                                                                      |
| `CLOUDINARY_CLOUD_NAME`            | No        | —                       | Cloudinary cloud name (required for signed uploads)                                                                                                         |
| `CLOUDINARY_API_KEY`               | No        | —                       | Cloudinary API key (required for signed uploads)                                                                                                            |
| `CLOUDINARY_API_SECRET`            | No        | —                       | Cloudinary API secret (backend-only; never expose to frontend)                                                                                              |
| `CLOUDINARY_MAX_FILE_BYTES`        | No        | `10485760`              | Maximum image size per upload (default 10 MB)                                                                                                               |
| `CLOUDINARY_MAX_FILES_PER_REQUEST` | No        | `5`                     | Maximum number of images signed/uploaded per batch request                                                                                                  |
| `MAPBOX_ACCESS_TOKEN`              | No        | —                       | Server-side Mapbox token (required when Maps module is active)                                                                                              |
| `WEATHER_API_KEY`                  | No        | —                       | Weather provider API key                                                                                                                                    |
| `AI_PROVIDER_API_KEY`              | No        | —                       | AI provider API key                                                                                                                                         |
| `ADMIN_BOOTSTRAP_EMAIL`            | Boot-only | —                       | Protected initial Admin email used strictly by `pnpm admin:bootstrap`                                                                                       |
| `ADMIN_BOOTSTRAP_PASSWORD`         | Boot-only | —                       | Strong password (12+ chars, upper/lower/digit/symbol) for initial Admin bootstrap; rotate via `/admin/settings` after first login and unset after bootstrap |

## Frontend (`apps/web/.env`)

> **Security Rule**: Only non-sensitive public values belong in `VITE_*` variables because Vite embeds them in browser bundles.

| Variable                   | Required | Default                        | Description                                                     |
| -------------------------- | -------- | ------------------------------ | --------------------------------------------------------------- |
| `VITE_API_BASE_URL`        | No       | `http://localhost:4000/api/v1` | Backend API base URL                                            |
| `VITE_MAPBOX_PUBLIC_TOKEN` | No       | —                              | Optional public Mapbox token (`pk.*`) for browser map rendering |
