# Feature Modules

Each product domain should live in its own directory under `src/features/` (for example: `destinations`, `camping`, `trip-planner`, `auth`, `reviews`, `admin`).

Recommended structure inside each feature:

- `api/` — TanStack Query hooks and endpoint wrappers
- `components/` — Feature-specific UI components
- `schemas/` — Zod validation schemas for React Hook Form
- `types/` — Feature-local TypeScript types
- `pages/` — Route-level page components
