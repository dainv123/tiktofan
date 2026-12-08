import { config } from 'dotenv';
import { z } from 'zod';

config({ path: '.env.local' });
config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  APP_BASE_URL: z.string().url().default('http://localhost:3000'),
  SESSION_SECRET: z.string().min(32),
  TOKEN_ENCRYPTION_KEY: z.string().min(32),
  OPERATOR_EMAIL: z.string().email().default('operator@example.com'),
  OPERATOR_PASSWORD: z.string().min(1),
  DATABASE_URL: z.string().min(1),
  REDIS_URL: z.string().default('redis://localhost:6379'),
  STORAGE_DRIVER: z.enum(['local', 's3']).default('local'),
  STORAGE_LOCAL_DIR: z.string().default('./.data/assets'),
  S3_ENDPOINT: z.string().optional(),
  S3_REGION: z.string().optional(),
  S3_BUCKET: z.string().optional(),
  S3_ACCESS_KEY_ID: z.string().optional(),
  S3_SECRET_ACCESS_KEY: z.string().optional(),
  ASSET_TTL_HOURS: z.coerce.number().int().positive().default(24),
  FACEBOOK_APP_ID: z.string().optional().default(''),
  FACEBOOK_APP_SECRET: z.string().optional().default(''),
  FACEBOOK_REDIRECT_URI: z
    .string()
    .optional()
    .default('http://localhost:3000/api/v1/facebook/oauth/callback'),
  FACEBOOK_SCOPES: z
    .string()
    .optional()
    .default('pages_show_list,pages_manage_posts,pages_read_engagement'),
  TIKTOK_PROVIDER: z.string().default('tikwm'),
  TIKTOK_PROVIDER_API_BASE: z
    .string()
    .optional()
    .default('https://www.tikwm.com'),
  TIKTOK_PROVIDER_API_KEY: z.string().optional().default(''),
  MAX_VIDEO_BYTES: z.coerce.number().int().positive().default(524288000),
  JOB_RATE_LIMIT_PER_HOUR: z.coerce.number().int().positive().default(30),
});

export type Env = z.infer<typeof envSchema>;

let cached: Env | null = null;

export function getEnv(): Env {
  if (cached) return cached;
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((i) => `${i.path.join('.')}: ${i.message}`)
      .join('; ');
    throw new Error(`Invalid environment: ${details}`);
  }
  cached = parsed.data;
  return cached;
}

export function getFacebookScopes(): string[] {
  return getEnv()
    .FACEBOOK_SCOPES.split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}
