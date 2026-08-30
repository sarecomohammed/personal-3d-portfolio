import { afterEach, beforeEach, describe, expect, it } from "vitest";

import {
  __resetServerEnvForTests,
  getServerEnv,
} from "@/lib/env/server";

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

describe("getServerEnv", () => {
  beforeEach(() => {
    __resetServerEnvForTests();
    setEnv({ DATABASE_URL: "postgresql://user:pass@localhost:5432/db" });
  });

  afterEach(() => {
    for (const key of Object.keys(process.env)) {
      if (!(key in ORIGINAL_ENV)) delete process.env[key];
    }
    for (const [key, value] of Object.entries(ORIGINAL_ENV)) {
      process.env[key] = value;
    }
    __resetServerEnvForTests();
  });

  it("returns a typed ServerEnv on a minimal valid environment", () => {
    setEnv({ NODE_ENV: "test" });
    const env = getServerEnv();
    expect(env.NODE_ENV).toBe("test");
    expect(env.DATABASE_URL).toBe(
      "postgresql://user:pass@localhost:5432/db",
    );
    expect(env.AUTH_SECRET).toBeUndefined();
    expect(env.ADMIN_EMAIL).toBeUndefined();
  });

  it("throws when DATABASE_URL is missing", () => {
    setEnv({ DATABASE_URL: undefined });
    expect(() => getServerEnv()).toThrow(/DATABASE_URL/);
  });

  it("throws when DATABASE_URL is not a PostgreSQL URL", () => {
    setEnv({ DATABASE_URL: "mysql://user:pass@localhost:3306/db" });
    expect(() => getServerEnv()).toThrow(/PostgreSQL/);
  });

  it("requires AUTH_SECRET in production", () => {
    setEnv({
      NODE_ENV: "production",
      DATABASE_URL: "postgresql://u:p@h:5432/d",
      AUTH_SECRET: undefined,
    });
    expect(() => getServerEnv()).toThrow(/AUTH_SECRET/);
  });

  it("accepts AUTH_SECRET in production when provided", () => {
    setEnv({
      NODE_ENV: "production",
      DATABASE_URL: "postgresql://u:p@h:5432/d",
      AUTH_SECRET: "a".repeat(32),
    });
    const env = getServerEnv();
    expect(env.AUTH_SECRET).toBe("a".repeat(32));
  });

  it("rejects AUTH_SECRET shorter than 32 characters", () => {
    setEnv({
      NODE_ENV: "development",
      DATABASE_URL: "postgresql://u:p@h:5432/d",
      AUTH_SECRET: "too-short",
    });
    expect(() => getServerEnv()).toThrow(/AUTH_SECRET/);
  });

  it("caches the parsed value across calls", () => {
    setEnv({ NODE_ENV: "test" });
    const first = getServerEnv();
    setEnv({ NODE_ENV: "production" });
    const second = getServerEnv();
    expect(second).toBe(first);
    expect(second.NODE_ENV).toBe("test");
  });

  it("re-parses after __resetServerEnvForTests", () => {
    setEnv({ NODE_ENV: "test" });
    const first = getServerEnv();
    expect(first.NODE_ENV).toBe("test");
    __resetServerEnvForTests();
    setEnv({ NODE_ENV: "development" });
    const second = getServerEnv();
    expect(second.NODE_ENV).toBe("development");
    expect(second).not.toBe(first);
  });

  it("coerces NODE_ENV default when missing", () => {
    setEnv({ NODE_ENV: undefined });
    const env = getServerEnv();
    expect(env.NODE_ENV).toBe("development");
  });

  it("rejects invalid NODE_ENV values", () => {
    setEnv({ NODE_ENV: "staging" });
    expect(() => getServerEnv()).toThrow(/NODE_ENV/);
  });

  it("accepts ADMIN_EMAIL as a valid email", () => {
    setEnv({ ADMIN_EMAIL: "admin@example.com" });
    const env = getServerEnv();
    expect(env.ADMIN_EMAIL).toBe("admin@example.com");
  });

  it("rejects malformed ADMIN_EMAIL", () => {
    setEnv({ ADMIN_EMAIL: "not-an-email" });
    expect(() => getServerEnv()).toThrow(/ADMIN_EMAIL/);
  });

  it("treats empty NEXT_PUBLIC_SITE_URL as undefined", () => {
    setEnv({ NEXT_PUBLIC_SITE_URL: "" });
    const env = getServerEnv();
    expect(env.NEXT_PUBLIC_SITE_URL).toBeUndefined();
  });
});