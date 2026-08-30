import { describe, expect, it, beforeEach, afterEach } from "vitest";

/**
 * Tests for the /api/analytics route handler.
 *
 * We construct a Request object manually and pass it to the exported POST
 * function. The handler creates its own rate-limiter at module load, so
 * tests share state across runs; we deliberately use unique IPs to keep
 * buckets independent.
 */

import { POST, GET } from "@/app/api/analytics/route";

function makeRequest(
  body: string | null,
  options: { ip?: string; contentLength?: number } = {},
): Request {
  const headers = new Headers();
  headers.set("content-type", "application/json");
  if (options.ip) headers.set("x-forwarded-for", options.ip);
  if (options.contentLength !== undefined) {
    headers.set("content-length", String(options.contentLength));
  }
  return new Request("http://localhost/api/analytics", {
    method: "POST",
    headers,
    body,
  });
}

describe("POST /api/analytics", () => {
  beforeEach(() => {
    process.env.ANALYTICS_SALT = "test-salt";
  });
  afterEach(() => {
    delete process.env.ANALYTICS_SALT;
  });

  it("accepts a valid pageview and returns 202", async () => {
    const r = await POST(makeRequest(JSON.stringify({ path: "/blog/post-1" }), { ip: "10.0.0.1" }));
    expect(r.status).toBe(202);
    const json = (await r.json()) as { ok: boolean; path: string; sessionFresh: boolean };
    expect(json.ok).toBe(true);
    expect(json.path).toBe("/blog/post-1");
  });

  it("drops admin paths to /", async () => {
    const r = await POST(makeRequest(JSON.stringify({ path: "/admin/posts" }), { ip: "10.0.0.2" }));
    const json = (await r.json()) as { path: string };
    expect(json.path).toBe("/");
  });

  it("rejects payloads larger than the cap", async () => {
    const r = await POST(makeRequest("x".repeat(2048), { ip: "10.0.0.3", contentLength: 2048 }));
    expect(r.status).toBe(413);
  });

  it("rejects malformed JSON", async () => {
    const r = await POST(makeRequest("not json", { ip: "10.0.0.4" }));
    expect(r.status).toBe(400);
  });

  it("returns 429 after the rate limit is exhausted", async () => {
    const ip = "10.0.0.5";
    for (let i = 0; i < 60; i++) {
      const r = await POST(makeRequest(JSON.stringify({ path: "/x" }), { ip }));
      expect(r.status).toBe(202);
    }
    const blocked = await POST(makeRequest(JSON.stringify({ path: "/x" }), { ip }));
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get("Retry-After")).toBeDefined();
  });

  it("sets the analytics cookie on every response", async () => {
    const r = await POST(makeRequest(JSON.stringify({ path: "/" }), { ip: "10.0.0.6" }));
    const setCookie = r.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain("p3d_sid=");
    expect(setCookie).toContain("HttpOnly");
  });
});

describe("GET /api/analytics", () => {
  it("is a no-state probe that returns 200", async () => {
    const r = await GET();
    expect(r.status).toBe(200);
    const json = (await r.json()) as { ok: boolean; cookie: string };
    expect(json.ok).toBe(true);
    expect(json.cookie).toBe("p3d_sid");
  });
});