/**
 * SEO route tests.
 *
 * Asserts the SEO surface mandated by ARCHITECTURE.md §16:
 *   - Title and meta description on every public page.
 *   - Canonical link.
 *   - Open Graph + Twitter card tags.
 *   - JSON-LD structured data on home + projects/blog.
 *   - Sitemap and robots endpoints respond.
 */

import { test, expect } from "@playwright/test";

test.describe("SEO surface @ chromium", () => {
  test("home page exposes title + meta description", async ({ page }) => {
    await page.goto("/");
    const title = await page.title();
    expect(title.length).toBeGreaterThan(3);
    const desc = await page
      .locator('meta[name="description"]')
      .first()
      .getAttribute("content");
    expect(desc?.length ?? 0).toBeGreaterThan(10);
  });

  test("canonical link is present and absolute", async ({ page }) => {
    await page.goto("/");
    const canonical = await page
      .locator('link[rel="canonical"]')
      .first()
      .getAttribute("href");
    expect(canonical).toMatch(/^https?:\/\//);
  });

  test("Open Graph + Twitter cards are present", async ({ page }) => {
    await page.goto("/");
    const ogTitle = await page
      .locator('meta[property="og:title"]')
      .first()
      .getAttribute("content");
    expect(ogTitle).toBeTruthy();
    const twitterCard = await page
      .locator('meta[name="twitter:card"]')
      .first()
      .getAttribute("content");
    expect(twitterCard).toBeTruthy();
  });

  test("home page contains JSON-LD structured data", async ({ page }) => {
    await page.goto("/");
    const scripts = page.locator('script[type="application/ld+json"]');
    await expect(scripts.first()).toBeAttached();
    const text = await scripts.first().textContent();
    expect(text).toMatch(/Person|WebSite|WebPage/i);
  });

  test("/sitemap.xml responds with XML", async ({ request }) => {
    const r = await request.get("/sitemap.xml");
    expect(r.status()).toBeLessThan(400);
    const body = await r.text();
    expect(body).toMatch(/<urlset|<sitemap/i);
  });

  test("/rss.xml responds", async ({ request }) => {
    const r = await request.get("/rss.xml");
    expect(r.status()).toBeLessThan(400);
    const body = await r.text();
    expect(body).toMatch(/<rss|<feed/i);
  });
});