/**
 * Password hashing and verification for the single admin account.
 *
 * Format (written by prisma/seed.ts):
 *   scrypt$N$r$p$saltB64$hashB64
 *
 * DATABASE.md §5.1 allows scrypt for the bootstrap; production auth
 * verification accepts the same format so the seeded account works on
 * first sign-in. Timing-safe comparison throughout.
 */
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const SCRYPT = "scrypt";
const N = 16384;
const R = 8;
const P = 1;
const KEYLEN = 64;

export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const derived = scryptSync(password, salt, KEYLEN, { N, r: R, p: P });
  return [SCRYPT, N, R, P, salt.toString("base64"), derived.toString("base64")].join("$");
}

export interface VerifyResult {
  ok: boolean;
  /** True when the stored hash is present but malformed — treat as failure. */
  malformed: boolean;
}

export function verifyPassword(password: string, stored: string): VerifyResult {
  const parts = stored.split("$");
  if (parts.length !== 6 || parts[0] !== SCRYPT) {
    return { ok: false, malformed: true };
  }
  const n = Number(parts[1]);
  const r = Number(parts[2]);
  const p = Number(parts[3]);
  if (!Number.isFinite(n) || !Number.isFinite(r) || !Number.isFinite(p) || n < 2 || r < 1 || p < 1) {
    return { ok: false, malformed: true };
  }
  let salt: Buffer;
  let expected: Buffer;
  try {
    salt = Buffer.from(parts[4] ?? "", "base64");
    expected = Buffer.from(parts[5] ?? "", "base64");
  } catch {
    return { ok: false, malformed: true };
  }
  if (salt.length === 0 || expected.length === 0) {
    return { ok: false, malformed: true };
  }
  const derived = scryptSync(password, salt, expected.length, { N: n, r, p });
  // timingSafeEqual requires equal lengths; derive with expected length above.
  const ok = derived.length === expected.length && timingSafeEqual(derived, expected);
  return { ok, malformed: false };
}
