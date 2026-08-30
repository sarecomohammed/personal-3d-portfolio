import { z } from "zod";

/**
 * Client-side environment schema.
 *
 * Only variables prefixed with `NEXT_PUBLIC_` are safe to ship to the
 * browser; everything else stays server-side. The parser runs lazily on
 * the first access and is cached for the rest of the session.
 *
 * Keep this file dependency-free (Zod is fine — it's tree-shaken) and
 * side-effect free so it can be imported from layout/page modules without
 * dragging server secrets into the client bundle.
 */

const clientEnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z
    .string()
    .url()
    .optional()
    .or(z.literal(""))
    .transform((v) => (v ? v : undefined)),
});

export type ClientEnv = z.infer<typeof clientEnvSchema>;

let cached: ClientEnv | undefined;

/**
 * Read `process.env` once and return the typed client env. Subsequent
 * calls are served from the module-level cache.
 *
 * On invalid input we throw with the parse error so the failure surfaces
 * at boot, not deep inside a render path.
 */
export function getClientEnv(): ClientEnv {
  if (cached) return cached;

  const result = clientEnvSchema.safeParse({
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  });

  if (!result.success) {
    const issues = result.error.issues
      .map((issue) => `${issue.path.join(".") || "(root)"}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid client environment: ${issues}`);
  }

  cached = result.data;
  return cached;
}

/**
 * Test-only helper — see server counterpart.
 */
export function __resetClientEnvForTests(): void {
  cached = undefined;
}