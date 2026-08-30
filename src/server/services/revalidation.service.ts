import { db } from "@/lib/db/client";
import type { Prisma } from "@prisma/client";

import type { CacheTagName } from "@/server/cache/tags";
import { tagsForExperience, tagsForPublishedPost, tagsForSiteSettings, tagsForUpdatedProject } from "@/server/cache/tags";
import { revalidateTags, revalidateRoute } from "@/server/cache/revalidation";
import {
  type ClaimedJob,
  type EnqueueRevalidationInput,
  claimNextBatch,
  countJobsByStatus,
  enqueueRevalidation,
  findJobById,
  markJobFailed,
  markJobSucceeded,
  requeueJob,
} from "@/server/repositories/prisma/revalidation.repository";

/**
 * Revalidation outbox service.
 *
 * Combines the outbox repository with the cache module. The mutation
 * layer (Post/Project/Settings services) calls `enqueuePostRevalidation`
 * etc. inside the same DB transaction as the content update, then
 * `processBatch` runs at commit time (or in a worker) to drain the
 * outbox and call Next.js's `revalidateTag`.
 *
 * Failure handling:
 *   - A failed revalidation marks the job FAILED with a short error code
 *     and lets the worker retry on the next pass with exponential back-off.
 *   - The data row was already committed before the job failed; the cache
 *     simply lags until the next successful pass.
 */

export type PostRevalidationInput = {
  oldSlug?: string | null;
  newSlug: string;
  entityVersion: Date;
  categorySlugs?: readonly (string | null)[];
  tagSlugs?: readonly (string | null)[];
  mediaIds?: readonly string[];
};

/**
 * Enqueue a revalidation for a post mutation. Call this from inside the
 * same `db.$transaction(...)` that writes the post itself.
 */
export async function enqueuePostRevalidation(
  tx: Prisma.TransactionClient,
  input: PostRevalidationInput,
): Promise<void> {
  const tags = tagsForPublishedPost({
    oldSlug: input.oldSlug,
    newSlug: input.newSlug,
    categorySlugs: input.categorySlugs,
    tagSlugs: input.tagSlugs,
    mediaIds: input.mediaIds,
  });

  await enqueueRevalidation(tx, {
    entityType: "POST",
    entityKey: input.newSlug,
    entityVersion: input.entityVersion,
    payload: {
      tags,
      oldSlug: input.oldSlug ?? null,
    } as Prisma.InputJsonValue,
  });
}

export type ProjectRevalidationInput = {
  oldSlug?: string | null;
  newSlug: string;
  entityVersion: Date;
  mediaIds?: readonly string[];
};

export async function enqueueProjectRevalidation(
  tx: Prisma.TransactionClient,
  input: ProjectRevalidationInput,
): Promise<void> {
  const tags = tagsForUpdatedProject({
    oldSlug: input.oldSlug,
    newSlug: input.newSlug,
    mediaIds: input.mediaIds,
  });

  await enqueueRevalidation(tx, {
    entityType: "PROJECT",
    entityKey: input.newSlug,
    entityVersion: input.entityVersion,
    payload: {
      tags,
      oldSlug: input.oldSlug ?? null,
    } as Prisma.InputJsonValue,
  });
}

export async function enqueueSiteSettingsRevalidation(
  tx: Prisma.TransactionClient,
  entityVersion: Date,
): Promise<void> {
  const tags = tagsForSiteSettings();
  await enqueueRevalidation(tx, {
    entityType: "SITE_SETTINGS",
    entityKey: "SITE",
    entityVersion,
    payload: { tags } as Prisma.InputJsonValue,
  });
}

export async function enqueueExperienceRevalidation(
  tx: Prisma.TransactionClient,
  entityVersion: Date,
): Promise<void> {
  const tags = tagsForExperience();
  await enqueueRevalidation(tx, {
    entityType: "EXPERIENCE",
    entityKey: "ALL",
    entityVersion,
    payload: { tags } as Prisma.InputJsonValue,
  });
}

export type ProcessBatchInput = {
  batchSize?: number;
  lockTimeoutMs?: number;
  /** Test/operational hook: inject a custom "execute tags" function. */
  execute?: (
    tags: readonly string[],
    paths: readonly string[],
  ) => Promise<void> | void;
};

export type ProcessBatchResult = {
  claimed: number;
  succeeded: number;
  failed: number;
};

/**
 * Drain a batch of pending jobs. Each job's payload is expected to be
 * `{ tags: string[], paths?: string[] }`. The default executor calls
 * the Next.js revalidation helpers; tests can pass a custom executor.
 *
 * This function does NOT throw on individual failures — they are
 * persisted to the job row and the loop continues.
 */
export async function processBatch(
  input: ProcessBatchInput = {},
): Promise<ProcessBatchResult> {
  const execute =
    input.execute ??
    ((tags, paths) => {
      if (tags.length > 0) revalidateTags(tags);
      for (const p of paths) revalidateRoute(p);
    });

  const claimed: ClaimedJob[] = await claimNextBatch(db, {
    batchSize: input.batchSize,
    lockTimeoutMs: input.lockTimeoutMs,
  });

  let succeeded = 0;
  let failed = 0;

  for (const job of claimed) {
    const row = await findJobById(db, job.id);
    if (!row) {
      failed++;
      continue;
    }

    try {
      const payload = row.payload as { tags?: string[]; paths?: string[] };
      const tags = Array.isArray(payload.tags) ? payload.tags : [];
      const paths = Array.isArray(payload.paths) ? payload.paths : [];
      await execute(tags, paths);
      await markJobSucceeded(db, job.id);
      succeeded++;
    } catch (err) {
      await markJobFailed(db, {
        id: job.id,
        errorCode: classifyError(err),
      });
      failed++;
    }
  }

  return { claimed: claimed.length, succeeded, failed };
}

/**
 * Map a thrown error to a short, safe-to-store classification code. We
 * never write the full error or stack to the DB — DATABASE.md §5.8 says
 * notification/revalidation error codes are categorical only.
 */
export function classifyError(err: unknown): string {
  if (err instanceof Error) {
    if (err.message.includes("ENOTFOUND")) return "DNS_LOOKUP_FAILED";
    if (err.message.includes("ECONNREFUSED")) return "CONNECTION_REFUSED";
    if (err.message.includes("timeout")) return "TIMEOUT";
    if (err.message.includes("rate limit")) return "RATE_LIMITED";
    return "EXECUTION_ERROR";
  }
  return "UNKNOWN_ERROR";
}

/**
 * Administrative requeue — moves a FAILED job back to PENDING so the
 * next `processBatch` picks it up. The admin UI calls this when a
 * transient failure has been resolved.
 */
export async function adminRequeueJob(id: string): Promise<void> {
  await requeueJob(db, id);
}

/**
 * Read-only helper for monitoring dashboards.
 */
export async function getJobStats(): Promise<
  Record<"PENDING" | "PROCESSING" | "SUCCEEDED" | "FAILED", number>
> {
  return countJobsByStatus(db);
}

/**
 * Re-export repository-level types for callers that need them.
 */
export type {
  EnqueueRevalidationInput,
  ClaimedJob,
  RevalidationJobRow,
} from "@/server/repositories/prisma/revalidation.repository";

export type { CacheTagName };