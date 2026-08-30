import { Prisma } from "@prisma/client";

import type { PrismaTx } from "@/server/repositories/prisma/_shared";

type AnalyticsEventRow = Prisma.AnalyticsEventGetPayload<true>;

/**
 * Analytics repository.
 *
 * Writes are append-only and originate from a public endpoint.
 * Reads are admin-only and operate on time-bounded windows.
 */

export type RecordPageViewInput = {
  sessionIdHash: string;
  path: string;
  referrerHost?: string | null;
};

export async function recordPageView(
  db: PrismaTx,
  input: RecordPageViewInput,
): Promise<AnalyticsEventRow> {
  return db.analyticsEvent.create({
    data: {
      eventType: "PAGE_VIEW",
      sessionIdHash: input.sessionIdHash,
      path: input.path,
      referrerHost: input.referrerHost ?? null,
    },
  });
}

export async function countUniqueSessionsInWindow(
  db: PrismaTx,
  window: { from: Date; to: Date },
): Promise<number> {
  // Prisma's `findMany` with `distinct` returns ids; we only need the
  // count, so use `count` over a subquery.
  const rows = await db.analyticsEvent.findMany({
    where: {
      createdAt: { gte: window.from, lte: window.to },
    },
    select: { sessionIdHash: true },
    distinct: ["sessionIdHash"],
  });
  return rows.length;
}

export async function topPathsInWindow(
  db: PrismaTx,
  window: { from: Date; to: Date },
  limit = 20,
): Promise<{ path: string; count: bigint }[]> {
  const rows = await db.analyticsEvent.groupBy({
    by: ["path"],
    where: {
      createdAt: { gte: window.from, lte: window.to },
    },
    _count: { _all: true },
    orderBy: { _count: { path: "desc" } },
    take: Math.min(Math.max(limit, 1), 100),
  });
  return rows.map((r) => ({ path: r.path, count: BigInt(r._count._all) }));
}

export type AnalyticsBucket = {
  day: Date;
  pageViews: bigint;
  uniqueSessions: bigint;
};

export async function dailyRollupInWindow(
  db: PrismaTx,
  window: { from: Date; to: Date },
): Promise<AnalyticsBucket[]> {
  const rows = await db.$queryRaw<
    { day: Date; page_views: bigint; unique_sessions: bigint }[]
  >(Prisma.sql`
    SELECT
      date_trunc('day', "createdAt") AS day,
      COUNT(*)::bigint AS page_views,
      COUNT(DISTINCT "sessionIdHash")::bigint AS unique_sessions
    FROM "analytics_events"
    WHERE "createdAt" BETWEEN ${window.from} AND ${window.to}
    GROUP BY day
    ORDER BY day ASC
  `);
  return rows.map((r) => ({
    day: r.day,
    pageViews: r.page_views,
    uniqueSessions: r.unique_sessions,
  }));
}

export const analyticsRepository = {
  recordPageView,
  countUniqueSessionsInWindow,
  topPathsInWindow,
  dailyRollupInWindow,
};

export type AnalyticsRepository = typeof analyticsRepository;