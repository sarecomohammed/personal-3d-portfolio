/**
 * In-memory rate limiter.
 *
 * Designed to satisfy ARCHITECTURE.md §17:
 *   "rate limits منفصلة لـ login/contact/analytics/upload"
 */

export type RateLimitScope =
  | "login"
  | "contact"
  | "analytics"
  | "upload"
  | "global";

export interface RateLimitPolicy {
  limit: number;
  windowMs: number;
}

export interface RateLimitDecision {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
  limit: number;
  scope: RateLimitScope;
}

export interface RateLimiterOptions {
  now?: () => number;
  maxKeys?: number;
}

export interface RateLimiter {
  hit(scope: RateLimitScope, key: string): RateLimitDecision;
  reset(scope: RateLimitScope, key: string): void;
  size(): number;
}

interface BucketState {
  hits: number[];
}

const DEFAULT_POLICIES: Record<RateLimitScope, RateLimitPolicy> = {
  login: { limit: 5, windowMs: 60_000 },
  contact: { limit: 5, windowMs: 60_000 * 10 },
  analytics: { limit: 60, windowMs: 60_000 },
  upload: { limit: 10, windowMs: 60_000 },
  global: { limit: 600, windowMs: 60_000 },
};

export function createRateLimiter(
  options: RateLimiterOptions = {},
): RateLimiter {
  const now = options.now ?? Date.now;
  const maxKeys = options.maxKeys ?? 10_000;
  const buckets = new Map<string, BucketState>();

  function gcIfNeeded(): void {
    if (buckets.size <= maxKeys) return;
    const overflow = buckets.size - maxKeys;
    const it = buckets.keys();
    for (let i = 0; i < overflow; i++) {
      const k = it.next().value;
      if (k === undefined) break;
      buckets.delete(k);
    }
  }

  function prune(state: BucketState, t: number, windowMs: number): void {
    const cutoff = t - windowMs;
    let firstFresh = 0;
    while (
      firstFresh < state.hits.length &&
      state.hits[firstFresh]! <= cutoff
    ) {
      firstFresh++;
    }
    if (firstFresh > 0) state.hits.splice(0, firstFresh);
  }

  return {
    hit(scope, key) {
      const policy = DEFAULT_POLICIES[scope];
      const t = now();
      const bucketKey = `${scope}:${key}`;
      let state = buckets.get(bucketKey);
      if (!state) {
        state = { hits: [] };
        buckets.set(bucketKey, state);
        gcIfNeeded();
      }
      prune(state, t, policy.windowMs);

      if (state.hits.length >= policy.limit) {
        const oldest = state.hits[0]!;
        const retryAfterMs = policy.windowMs - (t - oldest);
        const retryAfterSeconds = Math.max(1, Math.ceil(retryAfterMs / 1000));
        return {
          allowed: false,
          remaining: 0,
          retryAfterSeconds,
          limit: policy.limit,
          scope,
        };
      }
      state.hits.push(t);
      return {
        allowed: true,
        remaining: policy.limit - state.hits.length,
        retryAfterSeconds: 0,
        limit: policy.limit,
        scope,
      };
    },
    reset(scope, key) {
      buckets.delete(`${scope}:${key}`);
    },
    size() {
      return buckets.size;
    },
  };
}

export function getDefaultPolicies(): Readonly<
  Record<RateLimitScope, RateLimitPolicy>
> {
  return {
    login: { ...DEFAULT_POLICIES.login },
    contact: { ...DEFAULT_POLICIES.contact },
    analytics: { ...DEFAULT_POLICIES.analytics },
    upload: { ...DEFAULT_POLICIES.upload },
    global: { ...DEFAULT_POLICIES.global },
  };
}

export function deriveRateLimitKey(parts: {
  ip?: string | null;
  userAgent?: string | null;
  sessionId?: string | null;
}): string {
  if (parts.ip && parts.ip.length > 0) return `ip:${parts.ip}`;
  if (parts.sessionId && parts.sessionId.length > 0)
    return `sid:${parts.sessionId}`;
  if (parts.userAgent && parts.userAgent.length > 0)
    return `ua:${parts.userAgent}`;
  return "anon";
}