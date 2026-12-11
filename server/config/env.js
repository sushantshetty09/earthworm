/**
 * Loads and validates environment variables once at startup.
 * The app fails fast with a clear message if something required is missing.
 */
import 'dotenv/config';
import { z } from 'zod';

const isTest = process.env.NODE_ENV === 'test';

const schema = z
  .object({
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    PORT: z.coerce.number().int().positive().default(5000),
    MONGODB_URI: isTest ? z.string().optional() : z.string().min(1, 'MONGODB_URI is required'),
    JWT_SECRET: isTest
      ? z.string().default('test-secret-test-secret-test-secret!!')
      : z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
    CLIENT_URL: z.string().default('http://localhost:5173'),

    CLOUDINARY_CLOUD_NAME: isTest ? z.string().optional() : z.string().min(1, 'CLOUDINARY_CLOUD_NAME is required'),
    CLOUDINARY_API_KEY: isTest ? z.string().optional() : z.string().min(1, 'CLOUDINARY_API_KEY is required'),
    CLOUDINARY_API_SECRET: isTest ? z.string().optional() : z.string().min(1, 'CLOUDINARY_API_SECRET is required'),

    // Free AI providers. At least one key is required.
    AI_PROVIDER: z.enum(['gemini', 'openrouter']).default('gemini'),
    GEMINI_API_KEY: z.string().optional(),
    GEMINI_MODEL: z.string().default('gemini-3.5-flash-lite'),
    OPENROUTER_API_KEY: z.string().optional(),
    OPENROUTER_MODEL: z.string().default('meta/muse-ember-1.1:free'),
    AI_TIMEOUT_MS: z.coerce.number().int().positive().default(45000),
  })
  .refine((v) => isTest || v.GEMINI_API_KEY || v.OPENROUTER_API_KEY, {
    message: 'Set GEMINI_API_KEY or OPENROUTER_API_KEY (both are free)',
  });

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  const issues = parsed.error.issues.map((i) => `  - ${i.path.join('.') || 'env'}: ${i.message}`).join('\n');
  process.stderr.write(`\nInvalid environment configuration:\n${issues}\n\nSee server/.env.example\n\n`);
  process.exit(1);
}

const raw = parsed.data;

export const env = Object.freeze({
  ...raw,
  isProduction: raw.NODE_ENV === 'production',
  // CLIENT_URL may be a comma separated list of allowed origins.
  clientOrigins: raw.CLIENT_URL.split(',')
    .map((o) => o.trim().replace(/\/$/, ''))
    .filter(Boolean),
});
