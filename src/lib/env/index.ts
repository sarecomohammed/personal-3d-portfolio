import { z } from "zod";

/**
 * Server-side environment schema.
 *
 * Loaded once at boot. Every variable used in server code MUST be declared
 * here; accessing `process.env.X` directly is a code-review red flag.
 *
 * Until Task 2.1 (Prisma) and Task 2.3 (Auth) ship, the only required vars
 * are the public site URL and a couple of optional integrations. Auth,
 * database, email and storage providers land in their respective phases.
 */

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  NEXT_PUBLIC_SITE_URL: z
    .string()
    .url()
    .optional()
    .or(z.literal(""))
    .transform((v) => v || undefined),

  // Phase 2 — declared now so env validation does not crash when these are set.
  DATABASE_URL: z.string().url().optional(),
  AUTH_SECRET: z.string().min(32).optional(),
  ADMIN_EMAIL: z.string().email().optional(),
  ADMIN_BOOTSTRAP_PASSWORD: z.string().min(12).optional(),

  // Phase 4
  EMAIL_FROM: z.string().email().optional(),
  CONTACT_NOTIFICATION_EMAIL: z.string().email().optional(),
  EMAIL_API_KEY: z.string().optional(),

  // Phase 1 chatbot (optional in MVP)
  REX_AI_API_KEY: z.string().optional(),
  REX_AI_ENDPOINT: z.string().url().optional(),
  REX_AI_MODEL: z.string().optional(),

  // Phase 3
  STORAGE_ENDPOINT: z.string().url().optional(),
  STORAGE_BUCKET: z.string().optional(),
  STORAGE_ACCESS_KEY: z.string().optional(),
  STORAGE_SECRET_KEY: z.string().optional(),

  ANALYTICS_SECRET: z.string().optional(),
});

export type ServerEnv = z.infer<typeof envSchema>;

let cached: ServerEnv | undefined;

export function getServerEnv(): ServerEnv {
  if (cached) return cached;
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    // Surface a readable error without leaking values.
    const issues = parsed.error.issues
      .map((issue) => `${issue.path.join(".") || "(root)"}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid environment: ${issues}`);
  }
  cached = parsed.data;
  return cached;
}

/**
 * Client env (read by `NEXT_PUBLIC_*` vars). Anything in here MUST be safe
 * to ship to the browser.
 */
const clientEnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.string().url().optional(),
});

export type ClientEnv = z.infer<typeof clientEnvSchema>;

export function getClientEnv(): ClientEnv {
  const parsed = clientEnvSchema.safeParse({
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  });
  if (!parsed.success) {
    throw new Error(`Invalid client environment: ${parsed.error.message}`);
  }
  return parsed.data;
}