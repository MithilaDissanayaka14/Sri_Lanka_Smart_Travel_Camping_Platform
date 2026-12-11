import { z } from 'zod';

const envSchema = z.object({
  VITE_API_BASE_URL: z
    .string()
    .url('VITE_API_BASE_URL must be a valid URL')
    .default('http://localhost:4000/api/v1'),
  VITE_MAPBOX_PUBLIC_TOKEN: z.string().optional(),
});

const parsed = envSchema.safeParse({
  VITE_API_BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api/v1',
  VITE_MAPBOX_PUBLIC_TOKEN: import.meta.env.VITE_MAPBOX_PUBLIC_TOKEN || undefined,
});

if (!parsed.success) {
  console.error('Invalid frontend environment configuration:', parsed.error.flatten().fieldErrors);
  throw new Error('Frontend environment validation failed. Check your .env file.');
}

export const env = parsed.data;
