import { describe, expect, it } from "vitest";
import {
  createRateLimiter,
  deriveRateLimitKey,
  getDefaultPolicies,
} from "@/server/security/rate-limit";

describe("createRateLimiter", () => {
  it("allows requests under the limit and reports remaining", () => {
    let now = 1_000_000;
    const limiter = createRateLimiter({ now: () => now });
    for (let i = 0; i < 5; i++) {
      const d = limiter.hit("login", "ip:1.2.3.4");
      expect(d.allowed).toBe(true);
      expect(d.limit).toBe(5);
      expect(d.remaining).toBe(4 - i);
    }
    expect(limiter.size()).toBe(1);
  });

  it("blocks requests over the limit and returns retryAfterSeconds", () => {
    let now = 1_000_000;
    const limiter = createRateLimiter({ now: () => now });
    for (let i = 0; i < 5; i++) limiter.hit("login", "ip:1.2.3.4");
    const blocked = limiter.hit("login", "ip:1.2.3.4");
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
    expect(blocked.retryAfterSeconds).toBeLessThanOrEqual(60);
  });

  it("resets after the configured window elapses", () => {
    let now = 1_000_000;
    const limiter = createRateLimiter({ now: () => now });
    for (let i = 0; i < 5; i++) limiter.hit("login", "ip:1.2.3.4");
    expect(limiter.hit("login", "ip:1.2.3.4").allowed).toBe(false);
    now += 60_001;
    expect(limiter.hit("login", "ip:1.2.3.4").allowed).toBe(true);
  });

  it("keeps scopes independent", () => {
    let now = 1_000_000;
    const limiter = createRateLimiter({ now: () => now });
    for (let i = 0; i < 5; i++) limiter.hit("login", "ip:1.2.3.4");
    expect(limiter.hit("login", "ip:1.2.3.4").allowed).toBe(false);
    expect(limiter.hit("contact", "ip:1.2.3.4").allowed).toBe(true);
  });

  it("keeps keys independent within a scope", () => {
    let now = 1_000_000;
    const limiter = createRateLimiter({ now: () => now });
    for (let i = 0; i < 5; i++) limiter.hit("login", "ip:1.2.3.4");
    expect(limiter.hit("login", "ip:9.9.9.9").allowed).toBe(true);
  });

  it("uses a sliding window — oldest hit decides retry", () => {
    let now = 1_000_000;
    const limiter = createRateLimiter({ now: () => now });
    limiter.hit("login", "ip:1.2.3.4");
    now += 30_000;
    for (let i = 0; i < 4; i++) limiter.hit("login", "ip:1.2.3.4");
    expect(limiter.hit("login", "ip:1.2.3.4").allowed).toBe(false);
    now += 31_000;
    expect(limiter.hit("login", "ip:1.2.3.4").allowed).toBe(true);
  });

  it("evicts least-recently-touched buckets when over capacity", () => {
    let now = 1_000_000;
    const limiter = createRateLimiter({ now: () => now, maxKeys: 2 });
    limiter.hit("login", "k1");
    limiter.hit("login", "k2");
    limiter.hit("login", "k3");
    expect(limiter.size()).toBe(2);
    limiter.reset("login", "k1");
    expect(limiter.size()).toBeLessThanOrEqual(2);
  });

  it("reset() removes a bucket", () => {
    let now = 1_000_000;
    const limiter = createRateLimiter({ now: () => now });
    for (let i = 0; i < 5; i++) limiter.hit("login", "ip:1.2.3.4");
    limiter.reset("login", "ip:1.2.3.4");
    expect(limiter.hit("login", "ip:1.2.3.4").allowed).toBe(true);
  });
});

describe("getDefaultPolicies", () => {
  it("exposes independent policies per scope", () => {
    const policies = getDefaultPolicies();
    expect(policies.login.limit).toBe(5);
    expect(policies.contact.limit).toBe(5);
    expect(policies.contact.windowMs).toBeGreaterThan(policies.login.windowMs);
    expect(policies.analytics.limit).toBe(60);
    expect(policies.upload.limit).toBe(10);
    expect(policies.global.limit).toBeGreaterThan(policies.analytics.limit);
  });

  it("returns a defensive copy so callers cannot mutate defaults", () => {
    const a = getDefaultPolicies();
    const b = getDefaultPolicies();
    expect(a).not.toBe(b);
    expect(a.login).not.toBe(b.login);
  });
});

describe("deriveRateLimitKey", () => {
  it("prefers ip when present", () => {
    expect(
      deriveRateLimitKey({ ip: "1.2.3.4", sessionId: "s", userAgent: "u" }),
    ).toBe("ip:1.2.3.4");
  });

  it("falls back to sessionId when ip is missing", () => {
    expect(deriveRateLimitKey({ sessionId: "abc", userAgent: "u" })).toBe(
      "sid:abc",
    );
  });

  it("falls back to userAgent when ip and sessionId are missing", () => {
    expect(deriveRateLimitKey({ userAgent: "Mozilla/5.0" })).toBe(
      "ua:Mozilla/5.0",
    );
  });

  it("returns 'anon' when nothing is provided", () => {
    expect(deriveRateLimitKey({})).toBe("anon");
  });
});