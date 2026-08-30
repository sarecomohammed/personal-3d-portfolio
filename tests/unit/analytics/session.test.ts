import { describe, expect, it } from "vitest";
import {
  ANALYTICS_COOKIE_NAME,
  formatAnalyticsCookie,
  mintSession,
  parseAnalyticsCookie,
} from "@/domains/analytics/session";

describe("mintSession", () => {
  it("mints a fresh token when no existing token", () => {
    const r = mintSession(null, { salt: "S", random: () => "abcdef0123456789" });
    expect(r.fresh).toBe(true);
    expect(r.token).toMatch(/^[a-f0-9]{16}\.[a-f0-9]{8}$/);
    expect(r.expiresAt).toBeGreaterThan(Date.now());
  });

  it("rotates when an existing token is provided", () => {
    const r = mintSession("0123456789abcdef", {
      salt: "S",
      random: () => "0123456789abcdef",
    });
    expect(r.fresh).toBe(false);
    expect(r.token).toMatch(/^[a-f0-9]{16}\.[a-f0-9]{8}$/);
  });

  it("produces different tokens when the salt changes", () => {
    const a = mintSession(null, {
      salt: "saltA",
      random: () => "abcdef0123456789",
    });
    const b = mintSession(null, {
      salt: "saltB",
      random: () => "abcdef0123456789",
    });
    expect(a.token).not.toBe(b.token);
  });

  it("uses the injected clock when provided", () => {
    let now = 1_700_000_000_000;
    const r = mintSession(null, {
      salt: "S",
      random: () => "abcdef0123456789",
      now: () => now,
    });
    expect(r.expiresAt).toBe(now + 30 * 60 * 1000);
  });
});

describe("formatAnalyticsCookie", () => {
  it("includes the canonical cookie name and required flags", () => {
    const header = formatAnalyticsCookie("tok", {
      expiresAt: Date.now() + 60_000,
      secure: true,
    });
    expect(header).toContain(`${ANALYTICS_COOKIE_NAME}=tok`);
    expect(header).toContain("Path=/");
    expect(header).toContain("SameSite=Lax");
    expect(header).toContain("HttpOnly");
    expect(header).toContain("Secure");
  });

  it("omits the Secure flag when not requested", () => {
    const header = formatAnalyticsCookie("tok", {
      expiresAt: Date.now() + 60_000,
      secure: false,
    });
    expect(header).not.toContain("Secure");
  });
});

describe("parseAnalyticsCookie", () => {
  it("extracts the token from a real Cookie header", () => {
    expect(
      parseAnalyticsCookie(`${ANALYTICS_COOKIE_NAME}=abc; Path=/; HttpOnly`),
    ).toBe("abc");
  });

  it("returns null when the cookie is absent", () => {
    expect(parseAnalyticsCookie(null)).toBeNull();
    expect(parseAnalyticsCookie("other=x")).toBeNull();
  });
});