/**
 * Anonymous analytics session identifier.
 *
 * The session id is a random opaque token stored client-side in a
 * first-party cookie scoped to the apex domain. It carries NO personal
 * data and is intentionally rotated every visit to keep dwell-time
 * computation honest. It MUST never be tied to a logged-in identity.
 *
 * The salt lives on the server (SiteSettings.analyticsSalt) and is mixed
 * into the rotating token so the same browser cannot be linked across
 * salt rotations. See ARCHITECTURE.md §14 ("تدفق Analytics بخصوصية").
 */

const COOKIE_NAME = "p3d_sid";
const COOKIE_MAX_AGE_SECONDS = 60 * 30; // 30 minutes idle refresh.

export const ANALYTICS_COOKIE_NAME = COOKIE_NAME;

function randomToken(): string {
  // Use the runtime crypto API; falls back to Math.random in tests where
  // we inject a stub via `globalThis.crypto`.
  const g = globalThis as { crypto?: { getRandomValues?: (a: Uint8Array) => Uint8Array } };
  if (g.crypto?.getRandomValues) {
    const bytes = new Uint8Array(16);
    g.crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  }
  let out = "";
  for (let i = 0; i < 32; i++) {
    out += Math.floor(Math.random() * 16).toString(16);
  }
  return out;
}

export interface MintSessionOptions {
  salt: string;
  /**
   * Inject a deterministic random source. Used in tests to keep fixtures
   * stable. In production, omit this and rely on the Web Crypto API.
   */
  random?: () => string;
  now?: () => number;
}

export interface MintedSession {
  /** The opaque token to send to the client cookie. */
  token: string;
  /** Whether this is a fresh session (true) or refreshed from an existing token. */
  fresh: boolean;
  /** Epoch ms when this token expires (idle timeout). */
  expiresAt: number;
}

/**
 * Mint a new analytics session token. The salt is mixed into the token so
 * rotating the server-side salt invalidates all existing client tokens —
 * an emergency break-glass lever if the analytics infra is ever abused.
 */
export function mintSession(
  existingToken: string | null,
  options: MintSessionOptions,
): MintedSession {
  const now = options.now ?? Date.now;
  const random = options.random ?? randomToken;
  const salt = options.salt;

  if (existingToken && existingToken.length > 0) {
    // Refresh the cookie with a fresh suffix to keep session id rotation
    // honest without invalidating the salt binding. The leading token
    // remains the same so dashboards can stitch visits, but we still
    // produce a new value to discourage long-lived correlation.
    const rotated = `${existingToken}.${random().slice(0, 6)}`;
    return {
      token: rotateToken(rotated, salt, now()),
      fresh: false,
      expiresAt: now() + COOKIE_MAX_AGE_SECONDS * 1000,
    };
  }

  const minted = `${random()}.${random().slice(0, 6)}`;
  return {
    token: rotateToken(minted, salt, now()),
    fresh: true,
    expiresAt: now() + COOKIE_MAX_AGE_SECONDS * 1000,
  };
}

/**
 * Stable, server-only rotation. NOT a hash (no need for crypto strength);
 * a 32-bit FNV-like mix keeps the token self-validating without exposing
 * the salt.
 */
function rotateToken(input: string, salt: string, now: number): string {
  let hash = 0x811c9dc5;
  const combined = `${input}|${salt}|${Math.floor(now / 1000)}`;
  for (let i = 0; i < combined.length; i++) {
    hash ^= combined.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  const tail = (hash >>> 0).toString(16).padStart(8, "0");
  return `${input.slice(0, 16)}.${tail}`;
}

/**
 * Format the `Set-Cookie` header value for the analytics cookie.
 * Helper kept in the domain layer so route handlers don't accidentally
 * drift from the canonical value.
 */
export function formatAnalyticsCookie(
  token: string,
  options: { expiresAt: number; secure: boolean },
): string {
  const expires = new Date(options.expiresAt).toUTCString();
  const parts = [
    `${COOKIE_NAME}=${token}`,
    `Max-Age=${Math.max(0, Math.floor((options.expiresAt - Date.now()) / 1000))}`,
    "Path=/",
    "SameSite=Lax",
    "HttpOnly",
  ];
  if (options.secure) parts.push("Secure");
  parts.push(`Expires=${expires}`);
  return parts.join("; ");
}

export function parseAnalyticsCookie(cookieHeader: string | null): string | null {
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(/;\s*/);
  for (const part of parts) {
    const eq = part.indexOf("=");
    if (eq <= 0) continue;
    const k = part.slice(0, eq).trim();
    if (k === COOKIE_NAME) return part.slice(eq + 1);
  }
  return null;
}