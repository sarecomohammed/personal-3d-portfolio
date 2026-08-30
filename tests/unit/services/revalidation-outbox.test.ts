import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Unit test for the revalidation outbox service.
 *
 * The service depends on `@/lib/db/client`, which loads `DATABASE_URL`
 * at module evaluation. We mock the repository module so the service
 * can be exercised without touching a real database.
 */

const revalidationRepositoryMock = {
  enqueueRevalidation: vi.fn(),
  claimNextBatch: vi.fn(),
  findJobById: vi.fn(),
  markJobSucceeded: vi.fn(),
  markJobFailed: vi.fn(),
  requeueJob: vi.fn(),
  countJobsByStatus: vi.fn(),
};

vi.mock("@/server/repositories/prisma/revalidation.repository", () => ({
  enqueueRevalidation: revalidationRepositoryMock.enqueueRevalidation,
  claimNextBatch: revalidationRepositoryMock.claimNextBatch,
  findJobById: revalidationRepositoryMock.findJobById,
  markJobSucceeded: revalidationRepositoryMock.markJobSucceeded,
  markJobFailed: revalidationRepositoryMock.markJobFailed,
  requeueJob: revalidationRepositoryMock.requeueJob,
  countJobsByStatus: revalidationRepositoryMock.countJobsByStatus,
}));

// The service imports `@/lib/db/client` which transitively imports the
// server env schema. We satisfy DATABASE_URL so the import chain
// doesn't crash under test.
process.env.DATABASE_URL ??= "postgresql://test:test@localhost:5432/test_db";

// `next/cache` is only used by `revalidateTags` inside the default
// executor, and we pass a custom executor below — but importing the
// service module still pulls the helper. Stub both functions.
const revalidateTagMock = vi.fn();
const revalidatePathMock = vi.fn();
vi.mock("next/cache", () => ({
  revalidateTag: revalidateTagMock,
  revalidatePath: revalidatePathMock,
}));

// Import after mocks are wired.
const revalidationService = await import("@/server/services/revalidation.service");
const {
  classifyError,
  processBatch,
  enqueuePostRevalidation,
  enqueueProjectRevalidation,
  enqueueSiteSettingsRevalidation,
  enqueueExperienceRevalidation,
  adminRequeueJob,
  getJobStats,
} = revalidationService;

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  vi.clearAllMocks();
});

describe("classifyError", () => {
  it("maps ENOTFOUND to DNS_LOOKUP_FAILED", () => {
    expect(
      classifyError(new Error("getaddrinfo ENOTFOUND host")),
    ).toBe("DNS_LOOKUP_FAILED");
  });

  it("maps ECONNREFUSED to CONNECTION_REFUSED", () => {
    expect(
      classifyError(new Error("connect ECONNREFUSED")),
    ).toBe("CONNECTION_REFUSED");
  });

  it("maps timeout errors to TIMEOUT", () => {
    expect(classifyError(new Error("request timeout"))).toBe(
      "TIMEOUT",
    );
  });

  it("maps rate limit errors to RATE_LIMITED", () => {
    expect(classifyError(new Error("rate limit exceeded"))).toBe(
      "RATE_LIMITED",
    );
  });

  it("falls back to EXECUTION_ERROR for unknown Error subclasses", () => {
    expect(classifyError(new Error("boom"))).toBe(
      "EXECUTION_ERROR",
    );
  });

  it("falls back to UNKNOWN_ERROR for non-Error throws", () => {
    expect(classifyError("plain string")).toBe(
      "UNKNOWN_ERROR",
    );
    expect(classifyError(undefined)).toBe("UNKNOWN_ERROR");
  });
});

describe("processBatch", () => {
  it("claims jobs, executes the tags, marks them succeeded", async () => {
    revalidationRepositoryMock.claimNextBatch.mockResolvedValueOnce([
      { id: "job-1", attempts: 1 },
      { id: "job-2", attempts: 1 },
    ]);
    revalidationRepositoryMock.findJobById
      .mockResolvedValueOnce({
        id: "job-1",
        entityType: "POST",
        entityKey: "hello",
        entityVersion: new Date(),
        payload: { tags: ["post:hello", "posts"] },
        status: "PROCESSING",
        attempts: 1,
        availableAt: new Date(),
        lockedAt: new Date(),
        completedAt: null,
        lastErrorCode: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .mockResolvedValueOnce({
        id: "job-2",
        entityType: "PROJECT",
        entityKey: "p1",
        entityVersion: new Date(),
        payload: { tags: ["project:p1", "projects"] },
        status: "PROCESSING",
        attempts: 1,
        availableAt: new Date(),
        lockedAt: new Date(),
        completedAt: null,
        lastErrorCode: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

    const execute = vi.fn().mockResolvedValue(undefined);
    const result = await processBatch({ execute });

    expect(result).toEqual({ claimed: 2, succeeded: 2, failed: 0 });
    expect(execute).toHaveBeenCalledTimes(2);
    expect(execute).toHaveBeenNthCalledWith(1, ["post:hello", "posts"], []);
    expect(execute).toHaveBeenNthCalledWith(2, ["project:p1", "projects"], []);
    expect(revalidationRepositoryMock.markJobSucceeded).toHaveBeenCalledTimes(2);
    expect(revalidationRepositoryMock.markJobFailed).not.toHaveBeenCalled();
  });

  it("records failures without throwing the loop", async () => {
    revalidationRepositoryMock.claimNextBatch.mockResolvedValueOnce([
      { id: "job-fail", attempts: 1 },
    ]);
    revalidationRepositoryMock.findJobById.mockResolvedValueOnce({
      id: "job-fail",
      entityType: "POST",
      entityKey: "x",
      entityVersion: new Date(),
      payload: { tags: ["posts"] },
      status: "PROCESSING",
      attempts: 1,
      availableAt: new Date(),
      lockedAt: new Date(),
      completedAt: null,
      lastErrorCode: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const execute = vi.fn().mockRejectedValueOnce(new Error("boom"));
    const result = await processBatch({ execute });

    expect(result).toEqual({ claimed: 1, succeeded: 0, failed: 1 });
    expect(revalidationRepositoryMock.markJobSucceeded).not.toHaveBeenCalled();
    expect(revalidationRepositoryMock.markJobFailed).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ id: "job-fail", errorCode: "EXECUTION_ERROR" }),
    );
  });

  it("counts a missing row as a failure", async () => {
    revalidationRepositoryMock.claimNextBatch.mockResolvedValueOnce([
      { id: "ghost", attempts: 1 },
    ]);
    revalidationRepositoryMock.findJobById.mockResolvedValueOnce(null);

    const result = await processBatch({
      execute: vi.fn(),
    });

    expect(result).toEqual({ claimed: 1, succeeded: 0, failed: 1 });
    expect(revalidationRepositoryMock.markJobSucceeded).not.toHaveBeenCalled();
    expect(revalidationRepositoryMock.markJobFailed).not.toHaveBeenCalled();
  });

  it("falls back to an empty tags list when payload is malformed", async () => {
    revalidationRepositoryMock.claimNextBatch.mockResolvedValueOnce([
      { id: "job-x", attempts: 1 },
    ]);
    revalidationRepositoryMock.findJobById.mockResolvedValueOnce({
      id: "job-x",
      entityType: "POST",
      entityKey: "x",
      entityVersion: new Date(),
      // @ts-expect-error -- intentionally malformed payload
      payload: { wrong: "shape" },
      status: "PROCESSING",
      attempts: 1,
      availableAt: new Date(),
      lockedAt: new Date(),
      completedAt: null,
      lastErrorCode: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const execute = vi.fn();
    await processBatch({ execute });

    expect(execute).toHaveBeenCalledWith([], []);
  });
});

describe("enqueue helpers", () => {
  it("calls the repository with the computed tag list for posts", async () => {
    revalidationRepositoryMock.enqueueRevalidation.mockResolvedValueOnce({});
    const tx = {} as never;
    await enqueuePostRevalidation(tx, {
      oldSlug: "old",
      newSlug: "new",
      entityVersion: new Date("2026-01-01T00:00:00Z"),
      categorySlugs: ["frontend"],
      tagSlugs: ["react"],
      mediaIds: ["m1"],
    });

    expect(revalidationRepositoryMock.enqueueRevalidation).toHaveBeenCalledWith(
      tx,
      expect.objectContaining({
        entityType: "POST",
        entityKey: "new",
        payload: expect.objectContaining({
          tags: expect.arrayContaining([
            "posts",
            "post:old",
            "post:new",
            "category:frontend",
            "tag:react",
            "media:m1",
            "sitemap",
            "rss",
          ]),
        }),
      }),
    );
  });

  it("calls the repository with the computed tag list for projects", async () => {
    revalidationRepositoryMock.enqueueRevalidation.mockResolvedValueOnce({});
    const tx = {} as never;
    await enqueueProjectRevalidation(tx, {
      oldSlug: null,
      newSlug: "p",
      entityVersion: new Date(),
    });

    expect(revalidationRepositoryMock.enqueueRevalidation).toHaveBeenCalledWith(
      tx,
      expect.objectContaining({
        entityType: "PROJECT",
        entityKey: "p",
      }),
    );
  });

  it("enqueues site-settings with the singleton key", async () => {
    revalidationRepositoryMock.enqueueRevalidation.mockResolvedValueOnce({});
    const tx = {} as never;
    await enqueueSiteSettingsRevalidation(
      tx,
      new Date(),
    );

    expect(revalidationRepositoryMock.enqueueRevalidation).toHaveBeenCalledWith(
      tx,
      expect.objectContaining({
        entityType: "SITE_SETTINGS",
        entityKey: "SITE",
      }),
    );
  });

  it("enqueues experience revalidation with the ALL key", async () => {
    revalidationRepositoryMock.enqueueRevalidation.mockResolvedValueOnce({});
    const tx = {} as never;
    await enqueueExperienceRevalidation(tx, new Date());

    expect(revalidationRepositoryMock.enqueueRevalidation).toHaveBeenCalledWith(
      tx,
      expect.objectContaining({
        entityType: "EXPERIENCE",
        entityKey: "ALL",
      }),
    );
  });
});

describe("admin helpers", () => {
  it("requeueJob delegates to the repository", async () => {
    revalidationRepositoryMock.requeueJob.mockResolvedValueOnce(undefined);
    await adminRequeueJob("job-1");
    expect(revalidationRepositoryMock.requeueJob).toHaveBeenCalledWith(
      expect.anything(),
      "job-1",
    );
  });

  it("getJobStats delegates to the repository", async () => {
    revalidationRepositoryMock.countJobsByStatus.mockResolvedValueOnce({
      PENDING: 1,
      PROCESSING: 0,
      SUCCEEDED: 5,
      FAILED: 2,
    });
    const stats = await getJobStats();
    expect(stats).toEqual({
      PENDING: 1,
      PROCESSING: 0,
      SUCCEEDED: 5,
      FAILED: 2,
    });
  });
});