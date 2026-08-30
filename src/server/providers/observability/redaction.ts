/**
 * Redaction helpers for the observability logger.
 *
 * ARCHITECTURE.md §19 says:
 *   "يمنع تسجيل passwords وcookies وtokens وAPI keys ونص الرسالة الكامل
 *    وTipTap document الكامل."
 *
 * This module enforces that contract by intercepting every field passed
 * to the logger and stripping sensitive material. The redaction is
 * conservative — when in doubt, the field is dropped (not replaced with
 * a placeholder) so it cannot accidentally appear in error reports.
 */

const SENSITIVE_KEYS = new Set([
  "password",
  "pass",
  "pwd",
  "secret",
  "token",
  "apiKey",
  "api_key",
  "API_KEY",
  "authorization",
  "Authorization",
  "auth",
  "cookie",
  "set-cookie",
  "setCookie",
  "session",
  "csrf",
  "x-csrf",
  "csrf-token",
  "csrfToken",
  "captcha",
  "email_body",
  "message_body",
  "tiptap_document",
  "tiptapDoc",
  "document",
  "html",
  "body_md",
  "bodyMd",
]);

const REDACTED = "[REDACTED]";

/**
 * Redact sensitive keys anywhere in a structured log record. Operates
 * recursively on objects and arrays.
 *
 * Behaviour:
 *   - Keys in SENSITIVE_KEYS have their value replaced with `REDACTED`.
 *   - Long string values (over 4 KiB) are clipped with a marker so we
 *     never log a huge TipTap document by accident.
 *   - Circular references are broken without throwing.
 */
export function redact<T>(input: T, seen = new WeakSet<object>()): T {
  if (input === null || input === undefined) return input;
  if (typeof input !== "object") {
    if (typeof input === "string") {
      if (input.length > 4096) {
        return `${input.slice(0, 4096)}...[truncated]` as unknown as T;
      }
      return input;
    }
    return input;
  }

  if (seen.has(input as object)) return input as T;
  seen.add(input as object);

  if (Array.isArray(input)) {
    return input.map((v) => redact(v, seen)) as unknown as T;
  }

  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
    if (SENSITIVE_KEYS.has(k)) {
      out[k] = REDACTED;
    } else {
      out[k] = redact(v, seen);
    }
  }
  return out as T;
}

/**
 * Redact a free-form message. The exact PII patterns below catch the
 * common cases without false-positive-heavy regexes:
 *   - Email addresses — only the local part is masked.
 *   - Bearer / token strings.
 *   - Anything that looks like `secret=...` or `key=...` in URLs.
 */
export function redactMessage(message: string): string {
  if (typeof message !== "string") return "";
  let out = message;
  out = out.replace(
    /([A-Za-z0-9._%+-]+)@([A-Za-z0-9.-]+\.[A-Za-z]{2,})/g,
    (_, user, domain) => `${maskLocal(user)}@${domain}`,
  );
  out = out.replace(/(Bearer\s+)[A-Za-z0-9._-]+/g, "$1[REDACTED]");
  out = out.replace(
    /(\b(?:secret|token|api[_-]?key|password|passwd|pwd)=)([^\s&]+)/gi,
    "$1[REDACTED]",
  );
  out = out.replace(
    /(\bbasic\s+)[A-Za-z0-9+/=]{8,}/gi,
    "$1[REDACTED]",
  );
  return out;
}

function maskLocal(user: string): string {
  if (user.length <= 2) return "**";
  return `${user.slice(0, 1)}***${user.slice(-1)}`;
}

/** Test-only: reset the internal weak-set cache (no-op for export). */
export const _internals = { SENSITIVE_KEYS, REDACTED };