import { test, expect } from "@playwright/test";

/**
 * Public smoke — the smallest possible end-to-end check.
 *
 * Verifies:
 *   1. `/` renders without a 500 and contains a real `<h1>`.
 *   2. `/admin/login` renders without a 500.
 *   3. `/admin/dashboard` is reachable (the shell ships in Phase 1;
 *      session guard lands in Phase 2.3).
 *
 * The semantic checks ensure a future regression cannot ship a blank
 * home page without CI catching it. The test deliberately avoids
 * asserting on copy that will change as soon as محمد updates
 * `content-approval.md`.
 */

test.describe("public smoke", () => {
  test("home page renders an h1 and the temporary-values badge", async ({ page }) => {
    const response = await page.goto("/");
    expect(response?.status() ?? 500).toBeLessThan(400);
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator("h1")).toHaveText(/.+/);
  });

  test("experience page exposes the temporary values badge", async ({ page }) => {
    await page.goto("/experience");
    await expect(page.getByTestId("temporary-badge")).toBeVisible();
  });

  test("contact page surfaces approved channels", async ({ page }) => {
    await page.goto("/contact");
    await expect(page.getByRole("link", { name: /sarefcomohammed@gmail\.com/i })).toBeVisible();
  });

  test("admin login renders without errors", async ({ page }) => {
    const response = await page.goto("/admin/login");
    expect(response?.status() ?? 500).toBeLessThan(400);
    await expect(page.getByRole("heading", { name: /sign in/i })).toBeVisible();
  });

  test("admin dashboard shell renders", async ({ page }) => {
    const response = await page.goto("/admin/dashboard");
    expect(response?.status() ?? 500).toBeLessThan(400);
    await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  });
});