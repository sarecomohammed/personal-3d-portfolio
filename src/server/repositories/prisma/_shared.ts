import type { Prisma, PrismaClient } from "@prisma/client";

/**
 * Repository type aliases.
 *
 * Every repository takes a Prisma transaction client so it can be composed
 * inside a service-layer `db.$transaction(...)` call. The wider
 * `PrismaClient` is also accepted because the helpers are sometimes called
 * outside a transaction (e.g. read-only fetches).
 */
export type PrismaTx = PrismaClient | Prisma.TransactionClient;

/**
 * Pagination result envelope shared by list-style repository methods.
 */
export type Page<T> = {
  items: T[];
  nextCursor?: string | null;
};

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;