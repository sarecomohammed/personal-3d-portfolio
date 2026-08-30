import { test, expect } from "@playwright/test";

/**
 * Public skeleton — full route walk.
 *
 * Verifies every public route renders, has an `<h1>`, and that the
 * navigation between them works without a server crash. The checks are
 * intentionally tolerant of placeholder copy so reviewers can land on
 * every page during the foundation phase.
 */

const ROUTES = ["/", "/about", "/experience", "/projects", "/blog", "/contact", "/privacy"] as const;

test.describe("public skeleton", () => {
  for (const route of ROUTES) {
    test(`${route} renders`, async ({ page }) => {
      const response = await page.goto(route);
      expect(response?.status() ?? 500).toBeLessThan(400);
      await expect(page.locator("h1")).toBeVisible();
    });
  }

  test("project slug placeholder renders without 500", async ({ page }) => {
    const response = await page.goto("/projects/example-slug");
    expect(response?.status() ?? 500).toBeLessThan(400);
  });

  test("blog slug placeholder renders without 500", async ({ page }) => {
    const response = await page.goto("/blog/example-slug");
    expect(response?.status() ?? 500).toBeLessThan(400);
  });

  test("404 route returns the not-found page", async ({ page }) => {
    const response = await page.goto("/this-route-does-not-exist");
    expect(response?.status() ?? 500).toBe(404);
  });
});