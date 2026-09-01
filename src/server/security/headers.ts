/**
 * Security headers for the personal 3D portfolio.
 *
 * Implements the "ضوابط إلزامية" mandated by ARCHITECTURE.md §17:
 *   - Strict CSP that allows only the sources the app genuinely needs.
 *   - HSTS in production only.
 *   - X-Content-Type-Options: nosniff
 *   - X-Frame-Options: DENY
 *   - Referrer-Policy: strict-origin-when-cross-origin
 *   - Permissions-Policy locking camera/microphone/geolocation.
 *   - Cross-Origin-* hardening.
 */

export type SecurityHeaderName =
  | "Content-Security-Policy"
  | "Strict-Transport-Security"
  | "X-Content-Type-Options"
  | "X-Frame-Options"
  | "Referrer-Policy"
  | "Permissions-Policy"
  | "Cross-Origin-Opener-Policy"
  | "Cross-Origin-Resource-Policy"
  | "Cross-Origin-Embedder-Policy";

export type SecurityHeaders = Partial<Record<SecurityHeaderName, string>>;

export interface BuildSecurityHeadersOptions {
  environment: "development" | "production";
  connectSrc?: string[];
  imgSrc?: string[];
  enableHsts?: boolean;
}

export const CSP_DIRECTIVES = {
  production: {
    "default-src": ["'self'"],
    "style-src": ["'self'", "'unsafe-inline'"],
    // Next.js App Router ships 20+ inline scripts (RSC payload self.__next_f,
    // hydration bootstrap). Without 'unsafe-inline' the server-rendered HTML
    // paints and then React hydration fails and blanks the page. A strict
    // nonce-based policy replaces this once the proxy-level nonce plumbing
    // lands with the auth milestone.
    "script-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'", "data:", "blob:"],
    "font-src": ["'self'", "data:"],
    "connect-src": ["'self'"],
    "media-src": ["'self'"],
    "object-src": ["'none'"],
    "frame-ancestors": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-src": ["'none'"],
    "worker-src": ["'self'", "blob:"],
    "manifest-src": ["'self'"],
  },
  development: {
    "default-src": ["'self'"],
    "script-src": ["'self'", "'unsafe-eval'", "'unsafe-inline'"],
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'", "data:", "blob:", "http:", "https:"],
    "font-src": ["'self'", "data:"],
    "connect-src": ["'self'", "ws:", "http:", "https:"],
    "media-src": ["'self'"],
    "object-src": ["'none'"],
    "frame-ancestors": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-src": ["'none'"],
    "worker-src": ["'self'", "blob:"],
    "manifest-src": ["'self'"],
  },
} as const;

function mergeDirective(
  base: readonly string[],
  extras: string[] | undefined,
): string {
  const merged = [...base, ...(extras ?? [])];
  return Array.from(new Set(merged)).join(" ");
}

function buildCsp(options: BuildSecurityHeadersOptions): string {
  const base = CSP_DIRECTIVES[options.environment];
  const directives: Record<string, string> = {};
  for (const [k, v] of Object.entries(base)) {
    if (k === "img-src") {
      directives[k] = mergeDirective(v, options.imgSrc);
    } else if (k === "connect-src") {
      directives[k] = mergeDirective(v, options.connectSrc);
    } else {
      directives[k] = mergeDirective(v, undefined);
    }
  }
  return Object.entries(directives)
    .map(([k, v]) => `${k} ${v}`)
    .join("; ");
}

export function buildSecurityHeaders(
  options: BuildSecurityHeadersOptions,
): SecurityHeaders {
  const headers: SecurityHeaders = {
    "Content-Security-Policy": buildCsp(options),
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    "Cross-Origin-Opener-Policy": "same-origin",
    "Cross-Origin-Resource-Policy": "same-origin",
    "Cross-Origin-Embedder-Policy": "unsafe-none",
  };

  const enableHsts =
    options.enableHsts ?? options.environment === "production";
  if (enableHsts) {
    headers["Strict-Transport-Security"] =
      "max-age=31536000; includeSubDomains";
  }

  return headers;
}

export function toNextHeaderEntries(
  headers: SecurityHeaders,
): Array<{ key: string; value: string }> {
  return Object.entries(headers)
    .filter((entry): entry is [string, string] => entry[1] !== undefined)
    .map(([key, value]) => ({ key, value }));
}