import { Prisma } from "@prisma/client";

import type { RevalidationEntityType } from "@prisma/client";

import type { PrismaTx } from "@/server/repositories/prisma/_shared";

/**
 * Revalidation outbox repository.
 *
 * Owns reads/writes against the `revalidation_jobs` table. The service
 * layer (services/revalidation.service.ts) is the only place that
 * interprets payloads and decides which tags to invalidate; this
 * repository is a pure data-access layer.
 *
 * Locking model:
 *   - `claimNextBatch` selects jobs with `status IN (PENDING, FAILED)` and
 *     `availableAt <= now()`, marks them PROCESSING inside the same
 *     transaction, and returns the rows. The actual row lock is provided
 *     by `FOR UPDATE SKIP LOCKED` so concurrent workers do not pick the
 *     same job.
 */

export type RevalidationJobRow = {
  id: string;
  entityType: string;
  entityKey: string;
  entityVersion: Date;
  payload: Prisma.JsonValue;
  status: string;
  attempts: number;
  availableAt: Date;
  lockedAt: Date | null;
  completedAt: Date | null;
  lastErrorCode: string | null;
  createdAt: Date;
  updatedAt: Date;
};

const JOB_SELECT = {
  id: true,
  entityType: true,
  entityKey: true,
  entityVersion: true,
  payload: true,
  status: true,
  attempts: true,
  availableAt: true,
  lockedAt: true,
  completedAt: true,
  lastErrorCode: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.RevalidationJobSelect;

export type EnqueueRevalidationInput = {
  entityType: RevalidationEntityType;
  entityKey: string;
  entityVersion: Date;
  payload: Prisma.InputJsonValue;
  /** Optional initial delay (defaults to now()). */
  availableAt?: Date;
};

/**
 * Enqueue a job. Idempotent on `(entityType, entityKey, entityVersion)`:
 * a second call for the same version returns the existing row.
 */
export async function enqueueRevalidation(
  db: PrismaTx,
  input: EnqueueRevalidationInput,
): Promise<RevalidationJobRow> {
  return db.revalidationJob.upsert({
    where: {
      entityType_entityKey_entityVersion: {
        entityType: input.entityType,
        entityKey: input.entityKey,
        entityVersion: input.entityVersion,
      },
    },
    create: {
      entityType: input.entityType,
      entityKey: input.entityKey,
      entityVersion: input.entityVersion,
      payload: input.payload,
      status: "PENDING",
      availableAt: input.availableAt ?? new Date(),
    },
    update: {}, // No-op for an existing version
    select: JOB_SELECT,
  });
}

export type ClaimedJob = {
  id: string;
  attempts: number;
};

/**
 * Claim a batch of jobs by transitioning them to PROCESSING. Returns
 * only the minimal info the worker needs to do its job; the worker can
 * call `findJobById` later if it needs the payload.
 *
 * Uses raw SQL with `FOR UPDATE SKIP LOCKED` so multiple workers do not
 * race for the same row.
 */
export async function claimNextBatch(
  db: PrismaTx,
  input: { batchSize?: number; lockTimeoutMs?: number } = {},
): Promise<ClaimedJob[]> {
  const batchSize = Math.min(Math.max(input.batchSize ?? 10, 1), 50);
  const lockTimeoutMs = input.lockTimeoutMs ?? 5 * 60 * 1000; // 5 min

  // First reclaim stale locks (PROCESSING rows past the timeout) back
  // to PENDING so they can be re-claimed. Done in the same query so
  // workers see a consistent view.
  await db.$executeRaw(Prisma.sql`
    UPDATE "revalidation_jobs"
    SET "status" = 'PENDING', "lockedAt" = NULL
    WHERE "status" = 'PROCESSING'
      AND "lockedAt" IS NOT NULL
      AND "lockedAt" < (now() - (${lockTimeoutMs}::text || ' milliseconds')::interval)
  `);

  // Now claim up to batchSize jobs.
  const rows = await db.$queryRaw<{ id: string; attempts: number }[]>(Prisma.sql`
    WITH picked AS (
      SELECT "id"
      FROM "revalidation_jobs"
      WHERE "status" IN ('PENDING', 'FAILED')
        AND "availableAt" <= now()
      ORDER BY "availableAt" ASC, "createdAt" ASC
      FOR UPDATE SKIP LOCKED
      LIMIT ${batchSize}
    )
    UPDATE "revalidation_jobs" j
    SET "status" = 'PROCESSING',
        "lockedAt" = now(),
        "attempts" = j."attempts" + 1
    FROM picked
    WHERE j."id" = picked."id"
    RETURNING j."id", j."attempts"
  `);
  return rows;
}

export async function findJobById(
  db: PrismaTx,
  id: string,
): Promise<RevalidationJobRow | null> {
  return db.revalidationJob.findUnique({
    where: { id },
    select: JOB_SELECT,
  });
}

export async function markJobSucceeded(
  db: PrismaTx,
  id: string,
): Promise<void> {
  await db.revalidationJob.update({
    where: { id },
    data: { status: "SUCCEEDED", completedAt: new Date(), lockedAt: null },
  });
}

export type MarkJobFailedInput = {
  id: string;
  errorCode: string;
  /** Optional back-off. Defaults to no delay (worker chooses). */
  retryAt?: Date | null;
};

export async function markJobFailed(
  db: PrismaTx,
  input: MarkJobFailedInput,
): Promise<void> {
  await db.revalidationJob.update({
    where: { id: input.id },
    data: {
      status: "FAILED",
      lastErrorCode: input.errorCode,
      lockedAt: null,
      availableAt: input.retryAt ?? new Date(),
    },
  });
}

/**
 * Move a job back to PENDING for a manual retry by an admin.
 * Resets the back-off so it can be picked up immediately.
 */
export async function requeueJob(
  db: PrismaTx,
  id: string,
): Promise<void> {
  await db.revalidationJob.update({
    where: { id },
    data: {
      status: "PENDING",
      lockedAt: null,
      availableAt: new Date(),
      lastErrorCode: null,
    },
  });
}

export async function countJobsByStatus(
  db: PrismaTx,
): Promise<Record<"PENDING" | "PROCESSING" | "SUCCEEDED" | "FAILED", number>> {
  const rows = await db.revalidationJob.groupBy({
    by: ["status"],
    _count: { _all: true },
  });
  const result: Record<
    "PENDING" | "PROCESSING" | "SUCCEEDED" | "FAILED",
    number
  > = { PENDING: 0, PROCESSING: 0, SUCCEEDED: 0, FAILED: 0 };
  for (const row of rows) {
    if (row.status in result) {
      result[row.status as keyof typeof result] = row._count._all;
    }
  }
  return result;
}

export const revalidationRepository = {
  enqueueRevalidation,
  claimNextBatch,
  findJobById,
  markJobSucceeded,
  markJobFailed,
  requeueJob,
  countJobsByStatus,
};

export type RevalidationRepository = typeof revalidationRepository;