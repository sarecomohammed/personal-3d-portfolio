"use client";

/**
 * global-error.tsx — last-resort boundary that runs OUTSIDE the root layout.
 *
 * MUST include `<html>` and `<body>` because the root layout failed to
 * render. Keep this minimal: hardcoded inline styles to avoid pulling in
 * the design tokens at all. Cannot use `next/link` because the root
 * layout (and therefore its context providers) is what crashed.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body style={{ background: "#070707", color: "#f2f2f0", margin: 0, fontFamily: "system-ui, sans-serif" }}>
        <main
          style={{
            maxWidth: 640,
            margin: "0 auto",
            padding: "8rem 1.5rem",
            display: "flex",
            flexDirection: "column",
            gap: "1.25rem",
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: 12,
              letterSpacing: "0.08em",
              color: "#ff4d55",
              fontFamily: "ui-monospace, SFMono-Regular, monospace",
              textTransform: "uppercase",
            }}
          >
            Application error
          </p>
          <h1 style={{ margin: 0, fontSize: "2rem", lineHeight: 1.1 }}>
            Something went wrong.
          </h1>
          <p style={{ margin: 0, color: "#b7b7b2" }}>
            The application could not start. Reload the page, or return to the
            home page if the issue persists.
          </p>
          {error.digest ? (
            <p
              style={{
                margin: 0,
                fontSize: 12,
                color: "#8c8c87",
                fontFamily: "ui-monospace, SFMono-Regular, monospace",
              }}
            >
              Reference: {error.digest}
            </p>
          ) : null}
          <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
            <button
              type="button"
              onClick={() => reset()}
              style={{
                height: 48,
                padding: "0 1.5rem",
                background: "#b32027",
                color: "#fff",
                border: 0,
                borderRadius: 8,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Try again
            </button>
            {/* next/link cannot be used here because the root layout is
                what crashed. Anchors are the correct fallback per Next.js. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/"
              style={{
                height: 48,
                padding: "0 1.5rem",
                display: "inline-flex",
                alignItems: "center",
                background: "transparent",
                color: "#f2f2f0",
                border: "1px solid #3a3a38",
                borderRadius: 8,
                textDecoration: "none",
                fontWeight: 600,
              }}
            >
              Return home
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}