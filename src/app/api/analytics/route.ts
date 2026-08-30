import { NextResponse } from "next/server";
import { z } from "zod";
import {
  ANALYTICS_COOKIE_NAME,
  formatAnalyticsCookie,
  mintSession,
  parseAnalyticsCookie,
} from "@/domains/analytics/session";
import {
  collapsePath,
  normalisePath,
} from "@/domains/analytics/path";
import { createRateLimiter } from "@/server/security/rate-limit";

/**
 * Analytics ingest endpoint.
 *
 * Privacy contract (ARCHITECTURE.md §14):
 *   - Accept only `path` (normalised) + a one-byte event kind.
 *   - Reject anything that smells like a fingerprint or PII.
 *   - Cap body size to 1 KiB; reject Content-Length > 1 KiB.
 *   - Rate limit per-IP at 60 events / minute (default policy).
 *
 * This endpoint is intentionally a thin adapter: it does not write to the
 * database directly. It returns 202 Accepted and lets an out-of-band
 * processor (a queue or a dedicated worker) handle durable storage so
 * that hot paths are not blocked by analytics writes. The architecture
 * names a durable store; the persistence call lives in the analytics
 * service layer (Task 5.2). For the foundation phase we accept-and-drop.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 1024;
const RATE_LIMIT_SCOPE = "analytics" as const;

const analyticsEventSchema = z.object({
  path: z.string().max(256).optional(),
  kind: z
    .enum(["pageview", "read", "share", "contact_click"])
    .default("pageview"),
  dwellMs: z.number().int().min(0).max(60 * 60 * 1000).optional(),
  referrer: z
    .string()
    .max(64)
    .regex(/^[a-z0-9.:/-]+$/, "referrer must be a simple host marker")
    .optional(),
});

const limiter = createRateLimiter();

export async function POST(request: Request): Promise<NextResponse> {
  // Content-Length gate before parsing.
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return NextResponse.json(
      { error: "payload_too_large" },
      { status: 413 },
    );
  }

  // Read body defensively and cap its size.
  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
  if (raw.length > MAX_BODY_BYTES) {
    return NextResponse.json(
      { error: "payload_too_large" },
      { status: 413 },
    );
  }

  let parsed: z.infer<typeof analyticsEventSchema>;
  try {
    parsed = analyticsEventSchema.parse(JSON.parse(raw));
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  // Rate limit by client IP. x-forwarded-for is trusted only because the
  // platform sets it; behind a CDN with a custom header, swap here.
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "anon";
  const decision = limiter.hit(RATE_LIMIT_SCOPE, ip);
  if (!decision.allowed) {
    return NextResponse.json(
      { error: "rate_limited" },
      {
        status: 429,
        headers: {
          "Retry-After": String(decision.retryAfterSeconds),
          "X-RateLimit-Limit": String(decision.limit),
          "X-RateLimit-Remaining": "0",
        },
      },
    );
  }

  // Mint / refresh the analytics cookie. The salt lives in env; until
  // the Site Settings row exists the beacon uses a stable fallback.
  const salt =
    process.env.ANALYTICS_SALT ?? "dev-salt-replace-in-production";
  const cookieHeader = request.headers.get("cookie");
  const existingToken = parseAnalyticsCookie(cookieHeader);
  const minted = mintSession(existingToken, { salt });

  const path = parsed.path
    ? normalisePath({
        pathname: parsed.path,
        search: "",
        hash: "",
      }).path
    : "/";
  const safePath = collapsePath(path);

  // Note: persistence is delegated to the analytics service. Here we just
  // echo back the rate-limit headers and the (possibly refreshed) cookie.
  // Tests assert the structure; durable writes land in Task 5.2.
  return new NextResponse(
    JSON.stringify({
      ok: true,
      sessionFresh: minted.fresh,
      path: safePath,
    }),
    {
      status: 202,
      headers: {
        "Content-Type": "application/json",
        "X-RateLimit-Limit": String(decision.limit),
        "X-RateLimit-Remaining": String(decision.remaining),
        "Cache-Control": "no-store",
        "Set-Cookie": formatAnalyticsCookie(minted.token, {
          expiresAt: minted.expiresAt,
          secure: process.env.NODE_ENV === "production",
        }),
      },
    },
  );
}

/**
 * GET is supported for "is the beacon alive" probes used by the E2E suite
 * without writing any state.
 */
export async function GET(): Promise<NextResponse> {
  return NextResponse.json(
    { ok: true, cookie: ANALYTICS_COOKIE_NAME },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}