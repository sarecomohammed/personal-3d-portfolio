/**
 * Privacy-respecting analytics beacon (client component).
 *
 * Posts a single pageview to /api/analytics when mounted, and re-posts
 * on every full client-side navigation (history.pushState) so the
 * server sees the same path the URL bar shows.
 *
 * The beacon:
 *   - Uses `navigator.sendBeacon` when available (the request survives
 *     page unload), falling back to `fetch` with `keepalive: true`.
 *   - Never blocks the main thread.
 *   - Sends no PII. The server caps and validates the payload; anything
 *     outside the allowlist is rejected (see src/app/api/analytics/route.ts).
 *
 * See ARCHITECTURE.md §14 "تدفق Analytics بخصوصية".
 */

"use client";

import { useEffect, useRef } from "react";

const ENDPOINT = "/api/analytics";

export interface AnalyticsBeaconProps {
  /**
   * Optional override of the endpoint, mostly used by tests.
   */
  endpoint?: string;
  /**
   * Whether to send the initial pageview on mount. Defaults to true.
   */
  emitOnMount?: boolean;
  /**
   * Path to log on mount. If omitted, the component reads
   * `window.location.pathname`.
   */
  path?: string;
  /**
   * Optional referrer marker (host only).
   */
  referrer?: string;
}

function safePost(url: string, body: string): boolean {
  try {
    if (
      typeof navigator !== "undefined" &&
      typeof navigator.sendBeacon === "function"
    ) {
      const blob = new Blob([body], { type: "application/json" });
      return navigator.sendBeacon(url, blob);
    }
    if (typeof fetch !== "undefined") {
      void fetch(url, {
        method: "POST",
        body,
        keepalive: true,
        headers: { "Content-Type": "application/json" },
      });
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

export default function AnalyticsBeacon({
  endpoint = ENDPOINT,
  emitOnMount = true,
  path,
  referrer,
}: AnalyticsBeaconProps): null {
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    if (!emitOnMount) return;

    function emit(): void {
      const pathname =
        path ??
        (typeof window !== "undefined" ? window.location.pathname : "/");
      if (lastPath.current === pathname) return;
      lastPath.current = pathname;
      const payload = JSON.stringify({
        kind: "pageview",
        path: pathname,
        referrer:
          referrer ??
          (typeof document !== "undefined" && document.referrer
            ? safeHost(document.referrer)
            : undefined),
      });
      safePost(endpoint, payload);
    }

    emit();

    function onPopState(): void {
      emit();
    }
    window.addEventListener("popstate", onPopState);

    // Patch pushState / replaceState so SPA navigations fire the beacon.
    const originalPush = history.pushState;
    const originalReplace = history.replaceState;
    history.pushState = function (...args: Parameters<typeof originalPush>) {
      const r = originalPush.apply(this, args);
      emit();
      return r;
    };
    history.replaceState = function (...args: Parameters<typeof originalReplace>) {
      const r = originalReplace.apply(this, args);
      emit();
      return r;
    };

    return () => {
      window.removeEventListener("popstate", onPopState);
      history.pushState = originalPush;
      history.replaceState = originalReplace;
    };
  }, [endpoint, emitOnMount, path, referrer]);

  return null;
}

function safeHost(input: string): string | undefined {
  try {
    const u = new URL(input);
    return u.host;
  } catch {
    return undefined;
  }
}