import { describe, expect, it } from "vitest";
import { checkOrigin, getAllowedHostsFromEnv } from "@/server/security/origin";

describe("checkOrigin", () => {
  const allowed = ["example.com", "staging.example.com"];

  it("passes safe methods without checking origin", () => {
    expect(
      checkOrigin({ method: "GET", origin: null, allowedHosts: allowed }).ok,
    ).toBe(true);
    expect(
      checkOrigin({ method: "HEAD", origin: null, allowedHosts: allowed }).ok,
    ).toBe(true);
  });

  it("accepts POST from an allowed host", () => {
    const result = checkOrigin({
      method: "POST",
      origin: "https://example.com/login",
      allowedHosts: allowed,
    });
    expect(result.ok).toBe(true);
  });

  it("accepts POST from a sub-host listed in allowedHosts", () => {
    const result = checkOrigin({
      method: "POST",
      origin: "https://staging.example.com/x",
      allowedHosts: allowed,
    });
    expect(result.ok).toBe(true);
  });

  it("rejects POST from an unknown host", () => {
    const result = checkOrigin({
      method: "POST",
      origin: "https://attacker.example/x",
      allowedHosts: allowed,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toBe("origin-not-allowed");
  });

  it("rejects POST without an origin on API paths", () => {
    const result = checkOrigin({
      method: "POST",
      origin: null,
      path: "/api/contact",
      allowedHosts: allowed,
    });
    expect(result.ok).toBe(false);
  });

  it("accepts POST without an origin on Server Action paths", () => {
    const result = checkOrigin({
      method: "POST",
      origin: null,
      path: "/_action/submit",
      allowedHosts: allowed,
    });
    expect(result.ok).toBe(true);
  });

  it("falls back to referer when origin is absent", () => {
    const result = checkOrigin({
      method: "POST",
      origin: null,
      referer: "https://example.com/page",
      allowedHosts: allowed,
    });
    expect(result.ok).toBe(true);
  });

  it("rejects when both origin and referer point elsewhere", () => {
    const result = checkOrigin({
      method: "POST",
      origin: "https://attacker.example",
      referer: "https://attacker.example",
      allowedHosts: allowed,
    });
    expect(result.ok).toBe(false);
  });

  it("matches host case-insensitively", () => {
    const result = checkOrigin({
      method: "POST",
      origin: "https://EXAMPLE.COM/x",
      allowedHosts: ["example.com"],
    });
    expect(result.ok).toBe(true);
  });
});

describe("getAllowedHostsFromEnv", () => {
  it("collects unique hosts across env vars", () => {
    const hosts = getAllowedHostsFromEnv({
      SITE_URL: "https://example.com/",
      NEXT_PUBLIC_SITE_URL: "https://example.com",
      STAGING_URL: "https://staging.example.com",
    });
    expect(hosts).toEqual(["example.com", "staging.example.com"]);
  });

  it("ignores malformed values", () => {
    const hosts = getAllowedHostsFromEnv({
      SITE_URL: "not-a-url",
      STAGING_URL: "",
    });
    expect(hosts).toEqual([]);
  });

  it("returns [] when nothing is configured", () => {
    expect(getAllowedHostsFromEnv({})).toEqual([]);
  });
});