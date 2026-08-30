import { afterAll, beforeEach, describe, expect, it } from "vitest";

import {
  disconnectTestDb,
  getTestDb,
  truncateAll,
} from "../fixtures/database";

import {
  type ClaimedJob,
  claimNextBatch,
  countJobsByStatus,
  enqueueRevalidation,
  findJobById,
  markJobFailed,
  markJobSucceeded,
  requeueJob,
} from "@/server/repositories/prisma/revalidation.repository";

const db = getTestDb();

beforeEach(async () => {
  await truncateAll();
});

afterAll(async () => {
  await disconnectTestDb();
});

describe("revalidation outbox (integration)", () => {
  it("enqueue is idempotent on (entityType, entityKey, entityVersion)", async () => {
    const v = new Date("2026-01-01T00:00:00Z");
    const first = await enqueueRevalidation(db, {
      entityType: "POST",
      entityKey: "hello",
      entityVersion: v,
      payload: { tags: ["posts"] },
    });
    const second = await enqueueRevalidation(db, {
      entityType: "POST",
      entityKey: "hello",
      entityVersion: v,
      payload: { tags: ["posts"] },
    });
    expect(first.id).toBe(second.id);
  });

  it("creates separate rows for distinct versions", async () => {
    const v1 = new Date("2026-01-01T00:00:00Z");
    const v2 = new Date("2026-01-02T00:00:00Z");
    const a = await enqueueRevalidation(db, {
      entityType: "POST",
      entityKey: "hello",
      entityVersion: v1,
      payload: { tags: ["post:hello"] },
    });
    const b = await enqueueRevalidation(db, {
      entityType: "POST",
      entityKey: "hello",
      entityVersion: v2,
      payload: { tags: ["post:hello"] },
    });
    expect(a.id).not.toBe(b.id);
  });

  it("respects availableAt delay", async () => {
    const future = new Date(Date.now() + 60_000);
    await enqueueRevalidation(db, {
      entityType: "POST",
      entityKey: "later",
      entityVersion: new Date(),
      payload: { tags: [] },
      availableAt: future,
    });

    const claimed = await claimNextBatch(db, { batchSize: 10 });
    expect(claimed).toEqual([]);
  });

  it("claimNextBatch transitions PENDING rows to PROCESSING", async () => {
    await enqueueRevalidation(db, {
      entityType: "POST",
      entityKey: "x",
      entityVersion: new Date(),
      payload: { tags: [] },
    });

    const claimed: ClaimedJob[] = await claimNextBatch(db, { batchSize: 5 });
    expect(claimed).toHaveLength(1);
    expect(claimed[0]?.attempts).toBe(1);

    const row = await findJobById(db, claimed[0]!.id);
    expect(row?.status).toBe("PROCESSING");
    expect(row?.lockedAt).not.toBeNull();
  });

  it("markJobSucceeded finalizes a job", async () => {
    const job = await enqueueRevalidation(db, {
      entityType: "POST",
      entityKey: "x",
      entityVersion: new Date(),
      payload: { tags: [] },
    });
    await claimNextBatch(db, { batchSize: 1 });
    await markJobSucceeded(db, job.id);

    const row = await findJobById(db, job.id);
    expect(row?.status).toBe("SUCCEEDED");
    expect(row?.completedAt).not.toBeNull();
    expect(row?.lockedAt).toBeNull();
  });

  it("markJobFailed records an error code and unlocks", async () => {
    const job = await enqueueRevalidation(db, {
      entityType: "POST",
      entityKey: "x",
      entityVersion: new Date(),
      payload: { tags: [] },
    });
    await claimNextBatch(db, { batchSize: 1 });
    await markJobFailed(db, { id: job.id, errorCode: "TIMEOUT" });

    const row = await findJobById(db, job.id);
    expect(row?.status).toBe("FAILED");
    expect(row?.lastErrorCode).toBe("TIMEOUT");
    expect(row?.lockedAt).toBeNull();
  });

  it("requeueJob moves FAILED back to PENDING with no delay", async () => {
    const job = await enqueueRevalidation(db, {
      entityType: "POST",
      entityKey: "x",
      entityVersion: new Date(),
      payload: { tags: [] },
    });
    await claimNextBatch(db, { batchSize: 1 });
    await markJobFailed(db, { id: job.id, errorCode: "EXECUTION_ERROR" });

    await requeueJob(db, job.id);
    const row = await findJobById(db, job.id);
    expect(row?.status).toBe("PENDING");
    expect(row?.lastErrorCode).toBeNull();
  });

  it("countJobsByStatus buckets correctly", async () => {
    const v1 = new Date();
    await enqueueRevalidation(db, {
      entityType: "POST",
      entityKey: "p",
      entityVersion: v1,
      payload: {},
    });
    await enqueueRevalidation(db, {
      entityType: "POST",
      entityKey: "q",
      entityVersion: v1,
      payload: {},
    });
    await enqueueRevalidation(db, {
      entityType: "PROJECT",
      entityKey: "r",
      entityVersion: v1,
      payload: {},
    });

    // Succeed one
    const claimed = await claimNextBatch(db, { batchSize: 1 });
    await markJobSucceeded(db, claimed[0]!.id);

    // Fail one
    const claimed2 = await claimNextBatch(db, { batchSize: 1 });
    await markJobFailed(db, {
      id: claimed2[0]!.id,
      errorCode: "EXECUTION_ERROR",
    });

    const stats = await countJobsByStatus(db);
    expect(stats.SUCCEEDED).toBe(1);
    expect(stats.FAILED).toBe(1);
    expect(stats.PENDING).toBe(1);
  });
});