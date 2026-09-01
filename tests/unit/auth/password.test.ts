import { describe, expect, it } from "vitest";
import {
  hashPassword,
  verifyPassword,
} from "@/lib/auth/password";

describe("verifyPassword", () => {
  it("verifies a hash produced by hashPassword (seed-compatible)", () => {
    const hash = hashPassword("AdminDev!2026");
    const result = verifyPassword("AdminDev!2026", hash);
    expect(result.ok).toBe(true);
    expect(result.malformed).toBe(false);
  });

  it("rejects a wrong password", () => {
    const hash = hashPassword("correct horse battery staple");
    const result = verifyPassword("wrong", hash);
    expect(result.ok).toBe(false);
    expect(result.malformed).toBe(false);
  });

  it("flags malformed stored hashes as failures", () => {
    for (const bad of ["", "plaintext", "scrypt$1$2$3", "scrypt$16384$8$1$!!$$", "bcrypt$2$…"]) {
      const result = verifyPassword("x", bad);
      expect(result.ok).toBe(false);
      expect(result.malformed).toBe(true);
    }
  });

  it("uses the exact expected format parameters on round-trip", () => {
    const hash = hashPassword("p");
    const parts = hash.split("$");
    expect(parts[0]).toBe("scrypt");
    expect(Number(parts[1])).toBe(16384);
    expect(Number(parts[2])).toBe(8);
    expect(Number(parts[3])).toBe(1);
  });
});
