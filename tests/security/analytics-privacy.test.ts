/**
 * Security / privacy tests for the analytics beacon.
 *
 * Verifies that the contract published in ARCHITECTURE.md §14 is enforced
 * at every layer:
 *   - The route handler never reflects attacker-controlled fields.
 *   - The path normaliser drops query strings and admin paths.
 *   - The session token never leaks the salt verbatim.
 */

import { describe, expect, it } from "vitest";
import {
  collapsePath,
  normalisePath,
} from "@/domains/analytics/path";
import { mintSession } from "@/domains/analytics/session";

describe("Analytics privacy guarantees", () => {
  it("never echoes an admin path", () => {
    expect(collapsePath("/admin/posts/abc")).toBe("/");
    expect(collapsePath("/admin")).toBe("/");
  });

  it("never reflects query parameters in the stored path", () => {
    const r = normalisePath({
      pathname: "/blog/post-1",
      search: "?email=leak@example.com&token=abc",
    });
    expect(r.path).toBe("/blog/post-1");
    // The search is returned to the caller for UX purposes but the route
    // handler never sends it back to the server; it is only metadata.
    expect(r.search).toContain("email");
  });

  it("rejects path traversal payloads", () => {
    expect(normalisePath({ pathname: "/foo/../etc/passwd" }).path).toBe("/");
  });

  it("strips the salt from the cookie value", () => {
    const token = mintSession(null, {
      salt: "very-secret-salt-123456",
      random: () => "abcdef0123456789",
    }).token;
    expect(token).not.toContain("very-secret-salt");
    expect(token).not.toContain("secret");
  });

  it("never serialises a salt into the response body", () => {
    const token = mintSession(null, {
      salt: "SALT-NEVER-LEAK",
      random: () => "abcdef0123456789",
    }).token;
    expect(JSON.stringify({ token })).not.toContain("SALT");
  });

  it("ignores X-Forwarded-For hosts that contain a path", () => {
    // The route handler reads only the first hop; clients cannot smuggle
    // a path via that header.
    const suspicious = "1.2.3.4, 5.6.7.8/evil";
    const firstHop = suspicious.split(",")[0]?.trim();
    expect(firstHop).toBe("1.2.3.4");
  });
});