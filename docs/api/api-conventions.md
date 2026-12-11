# API Conventions

## Base URL & Versioning

All endpoints are served under the global prefix:

```text
/api/v1
```

Interactive OpenAPI documentation is served at `/api/docs` when `NODE_ENV !== 'production'`.

## Response Envelope

Successful responses are wrapped consistently by `ResponseInterceptor`:

```json
{
  "success": true,
  "data": {},
  "timestamp": "2026-12-11T18:00:00.000Z"
}
```

## Error Envelope

All exceptions pass through `AllExceptionsFilter` and return:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": ["email must be an email"]
  },
  "path": "/api/v1/auth/register",
  "timestamp": "2026-12-11T18:00:00.000Z"
}
```

Standard error codes include `BAD_REQUEST`, `VALIDATION_ERROR`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`, `RATE_LIMIT_EXCEEDED`, `SERVICE_UNAVAILABLE`, and `INTERNAL_SERVER_ERROR`.

## Authentication & Authorization

- All routes require a valid `Authorization: Bearer <accessToken>` header by default (`JwtAuthGuard`), unless decorated with `@Public()`.
- Refresh tokens are issued in an `HttpOnly`, `SameSite=Lax` cookie scoped to `/api/v1/auth` (with optional body fallback for non-browser clients) and rotated on `/api/v1/auth/refresh`.
- Role-restricted endpoints use `@Roles(UserRole.ADMIN)` enforced by `RolesGuard`.

## Initial Endpoints

| Method | Path                    | Access        | Description                                     |
| ------ | ----------------------- | ------------- | ----------------------------------------------- |
| `GET`  | `/api/v1/health`        | Public        | API & PostgreSQL connectivity status            |
| `POST` | `/api/v1/auth/register` | Public        | Register a new user account                     |
| `POST` | `/api/v1/auth/login`    | Public        | Authenticate and issue tokens                   |
| `POST` | `/api/v1/auth/refresh`  | Public        | Rotate refresh token and issue new access token |
| `POST` | `/api/v1/auth/logout`   | Authenticated | Revoke current session and clear cookie         |
| `GET`  | `/api/v1/users/me`      | Authenticated | Get current user profile                        |
| `GET`  | `/api/v1/users`         | Admin         | List users                                      |
