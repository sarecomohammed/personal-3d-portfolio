/**
 * Path utilities for the analytics beacon.
 *
 * The beacon must NOT log full URLs that could contain query parameters
 * with personal data. We normalise every path to its canonical, query-
 * stripped, fragment-stripped form before storing or reporting it.
 *
 * Rules (mirroring ARCHITECTURE.md §14 "البيانات غير المخزنة دائماً"):
 *   - Drop the query string.
 *   - Drop the fragment.
 *   - Lower-case the path segment.
 *   - Reject any path containing `..` traversal markers.
 *   - Truncate to 256 chars to defend against pathological inputs.
 */

const MAX_PATH_LENGTH = 256;

export interface NormalisePathInput {
  /** Raw pathname from `window.location.pathname`. */
  pathname: string;
  /** Raw search from `window.location.search`. */
  search?: string;
  /** Raw hash from `window.location.hash`. */
  hash?: string;
}

export interface NormalisedPath {
  path: string;
  /** Stripped search — never logged, returned for callers that need to echo. */
  search: string | null;
  /** Stripped fragment. */
  hash: string | null;
}

export function normalisePath(input: NormalisePathInput): NormalisedPath {
  const { pathname, search, hash } = input;
  if (typeof pathname !== "string" || pathname.length === 0) {
    return { path: "/", search: null, hash: null };
  }
  if (pathname.includes("..")) {
    return { path: "/", search: null, hash: null };
  }
  if (pathname.length > MAX_PATH_LENGTH) {
    return { path: "/", search: null, hash: null };
  }

  // Lower-case the path component so case-only variants don't inflate
  // unique counts (search engines do the same).
  let path = pathname.startsWith("/") ? pathname : "/" + pathname;
  path = path.toLowerCase();

  // Drop the search and hash; the schema simply does not have a slot
  // for them. We return them for the consumer to optionally echo back
  // to the page (e.g. preserving scroll restoration), but they are
  // never sent to the server.
  return {
    path,
    search: typeof search === "string" && search.length > 0 ? search : null,
    hash: typeof hash === "string" && hash.length > 0 ? hash : null,
  };
}

/**
 * Path pattern used by the public site. Everything outside this allowlist
 * collapses to "/" so an attacker cannot pollute the analytics with
 * admin route names.
 */
const PUBLIC_PATH_PATTERNS: ReadonlyArray<RegExp> = [
  /^\/$/,
  /^\/about$/,
  /^\/experience$/,
  /^\/projects(\/[a-z0-9-]+)?$/,
  /^\/blog(\/[a-z0-9-]+)?$/,
  /^\/blog\/category\/[a-z0-9-]+$/,
  /^\/blog\/tag\/[a-z0-9-]+$/,
  /^\/contact$/,
  /^\/privacy$/,
];

export function isPublicPath(path: string): boolean {
  for (const pattern of PUBLIC_PATH_PATTERNS) {
    if (pattern.test(path)) return true;
  }
  return false;
}

/**
 * Reduce an unknown path to its public equivalent. Useful when the
 * client navigates to an admin URL by mistake — we record the visit as
 * "home" rather than logging the admin URL.
 */
export function collapsePath(path: string): string {
  if (!path.startsWith("/")) return "/";
  if (path.startsWith("/admin")) return "/";
  if (isPublicPath(path)) return path;
  return "/";
}