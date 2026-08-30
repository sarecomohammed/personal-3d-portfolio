import { afterEach, beforeEach, describe, expect, it } from "vitest";

import {
  __resetClientEnvForTests,
  getClientEnv,
} from "@/lib/env/client";

const ORIGINAL_ENV = { ...process.env };

function setEnv(patch: Record<string, string | undefined>): void {
  for (const [key, value] of Object.entries(patch)) {
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
}

describe("getClientEnv", () => {
  beforeEach(() => {
    __resetClientEnvForTests();
  });

  afterEach(() => {
    for (const key of Object.keys(process.env)) {
      if (!(key in ORIGINAL_ENV)) delete process.env[key];
    }
    for (const [key, value] of Object.entries(ORIGINAL_ENV)) {
      process.env[key] = value;
    }
    __resetClientEnvForTests();
  });

  it("returns an object with no public URL when NEXT_PUBLIC_SITE_URL is unset", () => {
    setEnv({ NEXT_PUBLIC_SITE_URL: undefined });
    const env = getClientEnv();
    expect(env.NEXT_PUBLIC_SITE_URL).toBeUndefined();
  });

  it("returns the configured public URL when valid", () => {
    setEnv({ NEXT_PUBLIC_SITE_URL: "https://example.com" });
    const env = getClientEnv();
    expect(env.NEXT_PUBLIC_SITE_URL).toBe("https://example.com");
  });

  it("treats an empty string as undefined", () => {
    setEnv({ NEXT_PUBLIC_SITE_URL: "" });
    const env = getClientEnv();
    expect(env.NEXT_PUBLIC_SITE_URL).toBeUndefined();
  });

  it("rejects an invalid URL", () => {
    setEnv({ NEXT_PUBLIC_SITE_URL: "not a url" });
    expect(() => getClientEnv()).toThrow(/NEXT_PUBLIC_SITE_URL/);
  });

  it("caches the parsed value across calls", () => {
    setEnv({ NEXT_PUBLIC_SITE_URL: "https://example.com" });
    const first = getClientEnv();
    setEnv({ NEXT_PUBLIC_SITE_URL: "https://other.com" });
    const second = getClientEnv();
    expect(second).toBe(first);
  });

  it("re-parses after __resetClientEnvForTests", () => {
    setEnv({ NEXT_PUBLIC_SITE_URL: "https://a.example" });
    expect(getClientEnv().NEXT_PUBLIC_SITE_URL).toBe("https://a.example");
    __resetClientEnvForTests();
    setEnv({ NEXT_PUBLIC_SITE_URL: "https://b.example" });
    expect(getClientEnv().NEXT_PUBLIC_SITE_URL).toBe("https://b.example");
  });
});