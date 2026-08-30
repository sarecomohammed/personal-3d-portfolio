/**
 * Origin / CSRF helpers for state-changing requests.
 *
 * Implements the same-origin policy required by ARCHITECTURE.md §17.
 */

export interface OriginCheckInput {
  origin: string | null;
  referer?: string | null;
  method: string;
  path?: string;
  allowedHosts: string[];
}

export type OriginCheckOutcome =
  | { ok: true }
  | { ok: false; reason: "origin-not-allowed" };

const STATE_CHANGING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

function constantTimeEquals(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

function safeUrl(input: string | null | undefined): URL | null {
  if (!input) return null;
  try {
    return new URL(input);
  } catch {
    return null;
  }
}

export function checkOrigin(input: OriginCheckInput): OriginCheckOutcome {
  const method = input.method.toUpperCase();

  if (!STATE_CHANGING_METHODS.has(method)) {
    return { ok: true };
  }

  const originUrl = safeUrl(input.origin);
  if (!originUrl) {
    if (input.path && input.path.startsWith("/api/")) {
      return { ok: false, reason: "origin-not-allowed" };
    }
    // Server Actions submit without Origin header in some Next versions;
    // the framework's own checks are the primary defence for those.
    return { ok: true };
  }

  const refererUrl = safeUrl(input.referer);
  const hostCandidates = new Set<string>([originUrl.host]);
  if (refererUrl) hostCandidates.add(refererUrl.host);

  for (const candidate of hostCandidates) {
    for (const allowed of input.allowedHosts) {
      if (constantTimeEquals(candidate.toLowerCase(), allowed.toLowerCase())) {
        return { ok: true };
      }
    }
  }

  return { ok: false, reason: "origin-not-allowed" };
}

export function getAllowedHostsFromEnv(env: {
  SITE_URL?: string | null;
  NEXT_PUBLIC_SITE_URL?: string | null;
  STAGING_URL?: string | null;
}): string[] {
  const set = new Set<string>();
  for (const value of [env.SITE_URL, env.NEXT_PUBLIC_SITE_URL, env.STAGING_URL]) {
    if (!value) continue;
    const u = safeUrl(value);
    if (u && u.host) set.add(u.host.toLowerCase());
  }
  return [...set];
}