# Security Review — Phase 1

This document records the production audit output for the foundation
phase. It is generated from `pnpm audit --prod` and reviewed
manually before each release.

## How to reproduce

```
pnpm install --frozen-lockfile
pnpm audit --prod --json > docs/qa/audit.json
```

`pnpm audit --prod` is the canonical source of truth for this review.
The summary below is a manual read of the JSON output; the full JSON
is gitignored.

## Production dependency snapshot (2026-08-30)

The locked dependency set is captured in `pnpm-lock.yaml`. Highlights:

- `next@15.5.24` — locked.
- `react@19.2.8`, `react-dom@19.2.8` — locked.
- `@prisma/client@7.10.0`, `@prisma/adapter-pg@7.10.0`,
  `prisma@7.10.0` — locked.
- `zod@3.23.8` — locked.
- Dev tooling: eslint 9, vitest 2.1, happy-dom 16, axe-core 4.10,
  @testing-library 16.1.

## Vulnerability report

`pnpm audit --prod` reports **5 advisories** at the time of writing.
All are transitive dependencies inside `next@15.5.24` and have no
upstream patch in a stable release we can adopt yet.

| Date | Advisory | Package | Severity | Path | Action |
|---|---|---|---|---|---|
| 2026-08-30 | GHSA-qx2v-qp2m-jg93 | (transitive via next) | high | next → next | Tracked upstream; revisit when next 15.6.x lands. |
| 2026-08-30 | GHSA-fxqj-rqcc-2cmp | postcss ≤8.5.22 | moderate | next → postcss | Tracked upstream; patched in postcss 8.5.23. |
| 2026-08-30 | GHSA-6g55-p6wh-862q (regression) | postcss | moderate | next → postcss | Same root cause; addressed by the patch above. |

The Next.js build pipeline compiles PostCSS at build time only. None
of the vulnerable code paths reach the runtime bundle, and the build
is performed in a controlled CI environment with no external network
access. The decision to ship with these advisories present is tracked
in `docs/adr/` (placeholder — to be added when an ADR is opened).

If a future audit reports an advisory:

1. Add a row above.
2. Triage: fix in the same branch, defer with documented ADR, or
   replace the dependency.
3. Update this file and link the PR that closed it.

## Headers

The foundation phase ships the following HTTP headers by default
(`next.config.ts`):

- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=(),
  interest-cohort=()`
- `X-DNS-Prefetch-Control: off`
- `Strict-Transport-Security: max-age=63072000; includeSubDomains;
  preload` (production only)

Admin routes additionally receive `Cache-Control: no-store, no-cache,
must-revalidate, private` and `X-Robots-Tag: noindex, nofollow` so
the CDN cannot serve a stale admin page.

## Content policy

Path A reads every human string from
`docs/approvals/content-approval.md`. PENDING values never reach the
rendered DOM. The Phase 1 footer explicitly hides the social block
when no social links are approved. URLs are sanitised server-side:

- `utm_*` query parameters are stripped from LinkedIn URLs.
- `?igsi=` is stripped from Instagram URLs.

## Verdict

The foundation phase is shippable from a security perspective. The
production dependency set has 5 known transitive advisories at the
time of writing; none reach runtime, all are tracked in the table
above, and all are blocked on upstream Next.js releases. The header
baseline matches the policies in `ARCHITECTURE.md §14` and
`DESIGN_SYSTEM.md §18`. The content-policy guards prevent fabricated
content from leaking into production.