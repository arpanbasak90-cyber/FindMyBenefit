import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  FRONTEND_URL: z.string().url().default('http://localhost:5173'),
  AUTH_SECRET: z
    .string()
    .min(16, 'AUTH_SECRET must be at least 16 characters')
    .default('dev-only-change-before-production-32chars'),
  DATABASE_URL: z.string().optional(),
  DIRECT_URL: z.string().optional(),
});

const parsed = EnvSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid backend environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

if (
  parsed.data.NODE_ENV === 'production' &&
  parsed.data.AUTH_SECRET === 'dev-only-change-before-production-32chars'
) {
  throw new Error('AUTH_SECRET must be configured with a secure random value in production.');
}

export const env = {
  ...parsed.data,
  isProd: parsed.data.NODE_ENV === 'production',
  hasDatabaseUrl: Boolean(parsed.data.DATABASE_URL && parsed.data.DATABASE_URL.trim().length > 0),
};

export const AUTH_COOKIE_NAME = 'fmb_session';
