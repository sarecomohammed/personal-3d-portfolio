import { z } from "zod";

/**
 * Server-side environment schema.
 *
 * Loaded once at boot via `getServerEnv()`. Every server-side variable used
 * in runtime code MUST be declared here; accessing `process.env.X` directly
 * outside this module is a code-review red flag.
 *
 * DATABASE_URL is required because the runtime (Prisma client, repositories,
 * revalidation outbox) depends on it. AUTH_SECRET is required only when
 * NODE_ENV === "production" — development/test environments may not need a
 * stable secret.
 *
 * This file is intentionally separate from `src/lib/env/client.ts` so the
 * client bundle never imports the server-only secrets. Keep the boundary
 * tight; do not re-export server types from the client file.
 */

const baseSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),

  // Required in every environment — Prisma client construction and the
  // revalidation worker both fail fast without it.
  DATABASE_URL: z
    .string()
    .min(1, "DATABASE_URL is required")
    .refine(
      (v) => v.startsWith("postgres://") || v.startsWith("postgresql://"),
      "DATABASE_URL must be a PostgreSQL connection string",
    ),

  // Auth.js session signing — required in production, optional elsewhere so
  // local unit tests and `pnpm typecheck` don't depend on a vault.
  AUTH_SECRET: z.string().min(32).optional(),

  // Admin bootstrap: required by `prisma/seed.ts` (Task 2.6). Optional
  // in the schema because not every runtime path needs it; the seed fails
  // loudly when it's missing.
  ADMIN_EMAIL: z.string().email().optional(),
  ADMIN_BOOTSTRAP_PASSWORD: z.string().min(12).optional(),
  ADMIN_NAME: z.string().min(1).max(120).optional(),

  // Email provider
  EMAIL_API_KEY: z.string().optional(),
  EMAIL_FROM: z.string().email().optional(),
  CONTACT_NOTIFICATION_EMAIL: z.string().email().optional(),

  // AI provider (Phase 1 chatbot, optional in MVP)
  REX_AI_API_KEY: z.string().optional(),
  REX_AI_ENDPOINT: z.string().url().optional(),
  REX_AI_MODEL: z.string().optional(),

  // Object Storage
  STORAGE_ENDPOINT: z.string().url().optional(),
  STORAGE_BUCKET: z.string().optional(),
  STORAGE_ACCESS_KEY: z.string().optional(),
  STORAGE_SECRET_KEY: z.string().optional(),

  // Analytics
  ANALYTICS_SECRET: z.string().min(16).optional(),

  // Public site URL — optional, used for canonical link construction.
  NEXT_PUBLIC_SITE_URL: z
    .string()
    .url()
    .optional()
    .or(z.literal(""))
    .transform((v) => (v ? v : undefined)),
});

const serverSchema = baseSchema.superRefine((env, ctx) => {
  if (env.NODE_ENV === "production" && !env.AUTH_SECRET) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["AUTH_SECRET"],
      message: "AUTH_SECRET is required in production",
    });
  }
});

export type ServerEnv = z.infer<typeof baseSchema>;

let cached: ServerEnv | undefined;

/**
 * Parse and return the server environment. Throws on the first boot with
 * a precise error message that lists every invalid key, but never leaks
 * the actual values (we only print the key path + reason).
 *
 * Subsequent calls hit a module-level cache so we don't pay the Zod cost
 * on every request.
 */
export function getServerEnv(): ServerEnv {
  if (cached) return cached;

  const result = serverSchema.safeParse(process.env);
  if (!result.success) {
    const issues = result.error.issues
      .map((issue) => `${issue.path.join(".") || "(root)"}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid server environment: ${issues}`);
  }
  cached = result.data;
  return cached;
}

/**
 * Test-only helper: clear the cached env so `process.env` mutations made
 * inside test cases take effect on the next `getServerEnv()` call.
 */
export function __resetServerEnvForTests(): void {
  cached = undefined;
}