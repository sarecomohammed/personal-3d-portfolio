import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

import { getServerEnv } from "@/lib/env/server";

/**
 * Singleton Prisma client.
 *
 * Prisma 7 requires an explicit driver adapter. We use `@prisma/adapter-pg`
 * with `node-postgres` because it is the standard, vendor-neutral driver
 * for self-hosted PostgreSQL. Swap to `@prisma/adapter-neon` or similar
 * only when the deployment target is approved.
 *
 * The client is cached on `globalThis` so Next.js dev-server hot reloads
 * (and Vitest module reloads) do not spawn a new connection pool per
 * request. In production, the module is loaded once and the cache lookup
 * is a single property read.
 */

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

function buildClient(): PrismaClient {
  const env = getServerEnv();
  const adapter = new PrismaPg({ connectionString: env.DATABASE_URL });
  return new PrismaClient({
    adapter,
    // We log only at error level to avoid spamming the console during
    // ordinary query traffic; raise to `["query", "info", "warn", "error"]`
    // temporarily when debugging a specific request.
    log: ["error"],
  });
}

export const db: PrismaClient =
  globalForPrisma.prisma ??
  (process.env.NODE_ENV === "production"
    ? buildClient()
    : (globalForPrisma.prisma = buildClient()));

/**
 * Test-only helper. Forces the next import of `db` to construct a new
 * instance. Use sparingly — most tests should share the singleton and
 * rely on transaction rollback for isolation.
 */
export function __resetDbClientForTests(): void {
  if (globalForPrisma.prisma) {
    void globalForPrisma.prisma.$disconnect();
    globalForPrisma.prisma = undefined;
  }
}