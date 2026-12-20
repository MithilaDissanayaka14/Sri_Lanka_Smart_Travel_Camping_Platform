import { z } from 'zod';

const optionalNonEmptyString = z
  .string()
  .trim()
  .transform((val) => (val === '' ? undefined : val))
  .optional();

export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  FRONTEND_URL: z.string().url().default('http://localhost:5173'),

  DATABASE_URL: z
    .string()
    .min(1, 'DATABASE_URL is required')
    .refine(
      (value) => value.startsWith('postgresql://') || value.startsWith('postgres://'),
      'DATABASE_URL must be a PostgreSQL connection string',
    ),

  JWT_ACCESS_SECRET: z.string().min(32, 'JWT_ACCESS_SECRET must be at least 32 characters'),
  JWT_REFRESH_SECRET: z.string().min(32, 'JWT_REFRESH_SECRET must be at least 32 characters'),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),

  REDIS_URL: optionalNonEmptyString,
  SENTRY_DSN: optionalNonEmptyString,

  CLOUDINARY_CLOUD_NAME: optionalNonEmptyString,
  CLOUDINARY_API_KEY: optionalNonEmptyString,
  CLOUDINARY_API_SECRET: optionalNonEmptyString,
  CLOUDINARY_MAX_FILE_BYTES: z.coerce.number().int().min(102400).max(26214400).default(10485760),
  CLOUDINARY_MAX_FILES_PER_REQUEST: z.coerce.number().int().min(1).max(20).default(5),

  OPENROUTESERVICE_API_KEY: optionalNonEmptyString,
  OPENROUTESERVICE_BASE_URL: z.string().url().default('https://api.heigit.org/openrouteservice/v2'),
  OVERPASS_API_URL: z.string().url().default('https://overpass-api.de/api/interpreter'),
  MAP_PROVIDER_CACHE_TTL_SECONDS: z.coerce.number().int().min(30).max(3600).default(300),
  WEATHER_API_KEY: optionalNonEmptyString,
  AI_PROVIDER_API_KEY: optionalNonEmptyString,

  ADMIN_BOOTSTRAP_EMAIL: optionalNonEmptyString,
  ADMIN_BOOTSTRAP_PASSWORD: optionalNonEmptyString,
});

export type AppEnv = z.infer<typeof envSchema>;

export function validateEnv(config: Record<string, unknown>): AppEnv {
  const result = envSchema.safeParse(config);
  if (!result.success) {
    const formatted = result.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Environment validation failed: ${formatted}`);
  }
  return result.data;
}
