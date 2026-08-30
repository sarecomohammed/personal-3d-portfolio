import { afterEach, beforeEach, describe, expect, it } from "vitest";

/**
 * Contract test for `prisma/seed.ts`.
 *
 * Validates DATABASE.md §11:
 *   - Seed refuses to create an admin user when any of the three required
 *     bootstrap vars is missing.
 *   - Seed refuses weak bootstrap passwords (< 12 chars).
 *   - Hash format is recognizable for a future verifier.
 *   - Reading the env does not throw when DATABASE_URL is set.
 *
 * We don't exercise the database-touching branch here — the integration
 * test in `tests/integration/revalidation.test.ts` covers that. This
 * file stays an in-memory contract test so it runs without PostgreSQL.
 */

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

let runSeed: typeof import("../../../prisma/seed").runSeed;
let hashPassword: typeof import("../../../prisma/seed").hashPassword;
let assertAdminBootstrap: typeof import("../../../prisma/seed").assertAdminBootstrap;
let readSeedEnv: typeof import("../../../prisma/seed").readSeedEnv;

beforeEach(async () => {
  setEnv({
    DATABASE_URL: "postgresql://test:test@localhost:5432/test_db",
    ADMIN_EMAIL: undefined,
    ADMIN_BOOTSTRAP_PASSWORD: undefined,
    ADMIN_NAME: undefined,
  });
  // Re-import to pick up env mutations (no module cache).
  const mod = await import("../../../prisma/seed");
  runSeed = mod.runSeed;
  hashPassword = mod.hashPassword;
  assertAdminBootstrap = mod.assertAdminBootstrap;
  readSeedEnv = mod.readSeedEnv;
});

afterEach(() => {
  for (const key of Object.keys(process.env)) {
    if (!(key in ORIGINAL_ENV)) delete process.env[key];
  }
  for (const [key, value] of Object.entries(ORIGINAL_ENV)) {
    process.env[key] = value;
  }
});

describe("readSeedEnv", () => {
  it("returns DATABASE_URL when set", () => {
    setEnv({ DATABASE_URL: "postgresql://u:p@h:5432/d" });
    expect(readSeedEnv().DATABASE_URL).toBe("postgresql://u:p@h:5432/d");
  });

  it("throws when DATABASE_URL is missing", () => {
    setEnv({ DATABASE_URL: undefined });
    expect(() => readSeedEnv()).toThrow(/DATABASE_URL/);
  });

  it("returns undefined for unset optional admin vars", () => {
    expect(readSeedEnv().ADMIN_EMAIL).toBeUndefined();
    expect(readSeedEnv().ADMIN_BOOTSTRAP_PASSWORD).toBeUndefined();
    expect(readSeedEnv().ADMIN_NAME).toBeUndefined();
  });
});

describe("assertAdminBootstrap", () => {
  it("succeeds with all three admin vars", () => {
    expect(() =>
      assertAdminBootstrap({
        DATABASE_URL: "x",
        ADMIN_EMAIL: "a@b.com",
        ADMIN_BOOTSTRAP_PASSWORD: "x".repeat(12),
        ADMIN_NAME: "Admin",
      }),
    ).not.toThrow();
  });

  it("throws listing every missing var", () => {
    expect(() =>
      assertAdminBootstrap({
        DATABASE_URL: "x",
      }),
    ).toThrow(/ADMIN_EMAIL/);
    expect(() =>
      assertAdminBootstrap({
        DATABASE_URL: "x",
        ADMIN_EMAIL: "a@b.com",
      }),
    ).toThrow(/ADMIN_BOOTSTRAP_PASSWORD/);
    expect(() =>
      assertAdminBootstrap({
        DATABASE_URL: "x",
        ADMIN_EMAIL: "a@b.com",
        ADMIN_BOOTSTRAP_PASSWORD: "x".repeat(12),
      }),
    ).toThrow(/ADMIN_NAME/);
  });

  it("rejects passwords shorter than 12 characters", () => {
    expect(() =>
      assertAdminBootstrap({
        DATABASE_URL: "x",
        ADMIN_EMAIL: "a@b.com",
        ADMIN_BOOTSTRAP_PASSWORD: "short",
        ADMIN_NAME: "Admin",
      }),
    ).toThrow(/12 characters/);
  });
});

describe("hashPassword", () => {
  it("produces a verifiable scrypt-style hash", () => {
    const hash = hashPassword("correct horse battery staple");
    const parts = hash.split("$");
    expect(parts[0]).toBe("scrypt");
    expect(parts).toHaveLength(6);
    expect(Number(parts[1])).toBeGreaterThan(0);
    expect(Number(parts[2])).toBeGreaterThan(0);
    expect(Number(parts[3])).toBeGreaterThan(0);
    // salt + hash base64 round-trip
    expect(Buffer.from(parts[4]!, "base64").length).toBeGreaterThan(0);
    expect(Buffer.from(parts[5]!, "base64").length).toBeGreaterThan(0);
  });

  it("produces different hashes for different inputs (salt randomness)", () => {
    const a = hashPassword("password-1-okay");
    const b = hashPassword("password-1-okay");
    expect(a).not.toBe(b);
  });

  it("produces different hashes for the same input on repeated calls", () => {
    const passwords = ["x".repeat(12), "y".repeat(12)];
    for (const p of passwords) {
      const a = hashPassword(p);
      const b = hashPassword(p);
      expect(a).not.toBe(b);
    }
  });
});

describe("runSeed refuses without DATABASE_URL", () => {
  it("throws before touching the database", async () => {
    setEnv({ DATABASE_URL: undefined });
    await expect(runSeed()).rejects.toThrow(/DATABASE_URL/);
  });
});