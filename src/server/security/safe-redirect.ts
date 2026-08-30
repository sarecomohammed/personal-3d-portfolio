/**
 * Safe redirect helper — defense against open-redirect vulnerabilities.
 */

export interface SafeRedirectOptions {
  fallback?: string;
  maxLength?: number;
}

const DEFAULT_FALLBACK = "/";
const DEFAULT_MAX_LENGTH = 2048;
const CONTROL_CHARS = /[\u0000-\u001f\u007f]/;

export function safeRedirect(
  candidate: string | null | undefined,
  options: SafeRedirectOptions = {},
): string {
  const fallback = options.fallback ?? DEFAULT_FALLBACK;
  const maxLength = options.maxLength ?? DEFAULT_MAX_LENGTH;

  if (typeof candidate !== "string" || candidate.length === 0) {
    return fallback;
  }
  if (candidate.length > maxLength) {
    return fallback;
  }
  if (CONTROL_CHARS.test(candidate)) {
    return fallback;
  }

  let decoded: string;
  try {
    decoded = decodeURIComponent(candidate);
  } catch {
    return fallback;
  }

  let decodedNormalised = decoded;
  if (decodedNormalised.startsWith("\\")) {
    decodedNormalised = "/" + decodedNormalised.slice(1);
  }
  if (decodedNormalised.startsWith("/\\")) {
    decodedNormalised = "//" + decodedNormalised.slice(2);
  }

  if (!decodedNormalised.startsWith("/")) {
    return fallback;
  }
  if (decodedNormalised.startsWith("//")) {
    return fallback;
  }

  if (decoded.includes(":") && !decodedNormalised.startsWith("/")) {
    return fallback;
  }

  return candidate;
}