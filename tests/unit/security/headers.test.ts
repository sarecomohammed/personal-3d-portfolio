import { describe, expect, it } from "vitest";
import {
  buildSecurityHeaders,
  CSP_DIRECTIVES,
  toNextHeaderEntries,
} from "@/server/security/headers";

describe("buildSecurityHeaders", () => {
  it("includes the mandatory baseline headers in production", () => {
    const headers = buildSecurityHeaders({ environment: "production" });

    expect(headers["X-Content-Type-Options"]).toBe("nosniff");
    expect(headers["X-Frame-Options"]).toBe("DENY");
    expect(headers["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["Permissions-Policy"]).toBe(
      "camera=(), microphone=(), geolocation=()",
    );
    expect(headers["Cross-Origin-Opener-Policy"]).toBe("same-origin");
    expect(headers["Cross-Origin-Resource-Policy"]).toBe("same-origin");
    expect(headers["Cross-Origin-Embedder-Policy"]).toBe("unsafe-none");
  });

  it("emits HSTS only in production by default", () => {
    const prod = buildSecurityHeaders({ environment: "production" });
    const dev = buildSecurityHeaders({ environment: "development" });
    expect(prod["Strict-Transport-Security"]).toBe(
      "max-age=31536000; includeSubDomains",
    );
    expect(dev["Strict-Transport-Security"]).toBeUndefined();
  });

  it("respects explicit HSTS override for staging", () => {
    const staging = buildSecurityHeaders({
      environment: "development",
      enableHsts: true,
    });
    expect(staging["Strict-Transport-Security"]).toBe(
      "max-age=31536000; includeSubDomains",
    );
  });

  it("builds a CSP that forbids object-src and frame ancestors", () => {
    const headers = buildSecurityHeaders({ environment: "production" });
    const csp = headers["Content-Security-Policy"] ?? "";
    expect(csp).toMatch(/object-src 'none'/);
    expect(csp).toMatch(/frame-ancestors 'none'/);
    expect(csp).toMatch(/base-uri 'self'/);
    expect(csp).toMatch(/form-action 'self'/);
  });

  it("forbids unsafe-eval but allows unsafe-inline for Next.js RSC inline scripts", () => {
    const csp =
      buildSecurityHeaders({ environment: "production" })[
        "Content-Security-Policy"
      ] ?? "";
    const scriptSrc = csp
      .split(";")
      .map((s) => s.trim())
      .find((s) => s.startsWith("script-src"))!;
    // Next.js App Router hydration requires inline scripts (self.__next_f).
    // A nonce-based policy replaces unsafe-inline with the auth milestone.
    expect(scriptSrc).toMatch(/'self'/);
    expect(scriptSrc).toMatch(/'unsafe-inline'/);
    expect(scriptSrc).not.toMatch(/unsafe-eval/);
  });

  it("allows 'unsafe-eval' for script-src in development only", () => {
    const csp =
      buildSecurityHeaders({ environment: "development" })[
        "Content-Security-Policy"
      ] ?? "";
    expect(csp).toMatch(/script-src[^;]*'unsafe-eval'/);
  });

  it("merges custom img-src and connect-src entries", () => {
    const headers = buildSecurityHeaders({
      environment: "production",
      imgSrc: ["https://cdn.example.com"],
      connectSrc: ["https://analytics.example.com"],
    });
    const csp = headers["Content-Security-Policy"] ?? "";
    expect(csp).toMatch(/img-src[^;]*https:\/\/cdn\.example\.com/);
    expect(csp).toMatch(/connect-src[^;]*https:\/\/analytics\.example\.com/);
  });

  it("uses the documented baseline in CSP_DIRECTIVES", () => {
    expect(CSP_DIRECTIVES.production["frame-ancestors"]).toEqual(["'none'"]);
    expect(CSP_DIRECTIVES.production["object-src"]).toEqual(["'none'"]);
  });
});

describe("toNextHeaderEntries", () => {
  it("serialises to the Next.js headers() shape", () => {
    const headers = buildSecurityHeaders({ environment: "production" });
    const entries = toNextHeaderEntries(headers);
    const csp = entries.find((e) => e.key === "Content-Security-Policy");
    expect(csp).toBeDefined();
    expect(typeof csp?.value).toBe("string");
    expect(csp?.value).toContain("default-src 'self'");
  });

  it("skips undefined values when serialising", () => {
    const headers = buildSecurityHeaders({ environment: "development" });
    const entries = toNextHeaderEntries(headers);
    expect(entries.some((e) => e.key === "Strict-Transport-Security")).toBe(
      false,
    );
  });
});