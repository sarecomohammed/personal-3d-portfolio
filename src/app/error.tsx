"use client";

import { useEffect } from "react";
import Link from "next/link";
import styles from "./error.module.css";

/**
 * Route-segment error boundary — surfaces a recoverable error without
 * crashing the whole tree. No stack traces, no third-party trackers.
 *
 * DESIGN_SYSTEM §17: "ما الذي تعذر + 'إعادة المحاولة' + رابط آمن."
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Phase 9.3 will wire the real observability logger here.
    // Today we just log to the console; no PII is captured.
    console.error("Route error boundary:", { message: error.message, digest: error.digest });
  }, [error]);

  return (
    <main id="main-content" className={styles.main}>
      <p className={styles.code}>Error</p>
      <h1 className={styles.title}>Something went wrong on this page.</h1>
      <p className={styles.lede}>
        The page could not be displayed. Try reloading. If the issue persists,
        a reference id is provided so we can help — it does not contain any
        personal information.
      </p>
      {error.digest ? (
        <p className={styles.digest}>
          Reference: <code>{error.digest}</code>
        </p>
      ) : null}
      <div className={styles.actions}>
        <button type="button" className={styles.primary} onClick={() => reset()}>
          Try again
        </button>
        <Link href="/" className={styles.secondary}>
          Return home
        </Link>
      </div>
    </main>
  );
}