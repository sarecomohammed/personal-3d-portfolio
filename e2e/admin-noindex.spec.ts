/**
 * Admin noindex / robots guards.
 *
 * Enforces ARCHITECTURE.md §16 + §17: admin routes MUST NOT be
 * indexable by search engines, MUST NOT be reachable by anonymous users
 * without a session, and MUST NOT show up in the public sitemap.
 *
 * Until the auth layer ships (Task 2.3) the admin pages simply 404;
 * this test asserts the *header policy* instead, which is independent of
 * the route handler.
 */

import { test, expect } from "@playwright/test";

test.describe("Admin noindex @ chromium", () => {
  test("/admin/* routes carry X-Robots-Tag: noindex", async ({ request }) => {
    // Probe /admin and any sub-route via the request fixture (no browser
    // navigation required). 200/302/401/403 are all acceptable; what
    // matters is the header.
    const candidates = ["/admin", "/admin/login", "/admin/posts"];
    for (const path of candidates) {
      const res = await request.get(path, { maxRedirects: 0 });
      const robots = res.headers()["x-robots-tag"] ?? "";
      expect(
        robots.toLowerCase(),
        `expected X-Robots-Tag: noindex on ${path}, got ${robots}`,
      ).toContain("noindex");
    }
  });

  test("public pages do NOT carry the noindex header", async ({ request }) => {
    const r = await request.get("/");
    const robots = (r.headers()["x-robots-tag"] ?? "").toLowerCase();
    expect(robots).not.toContain("noindex");
  });

  test("/sitemap.xml does not list admin URLs", async ({ request }) => {
    const r = await request.get("/sitemap.xml");
    expect(r.status()).toBeLessThan(400);
    const body = await r.text();
    expect(body).not.toMatch(/\/admin/i);
  });

  test("/robots.txt disallows /admin", async ({ request }) => {
    const r = await request.get("/robots.txt");
    expect(r.status()).toBeLessThan(400);
    const body = await r.text();
    expect(body.toLowerCase()).toMatch(/disallow:\s*\/admin/i);
  });
});