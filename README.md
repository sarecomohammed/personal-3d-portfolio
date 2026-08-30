# Personal 3D Portfolio — Phase 1 Foundation

A modular monolith built on Next.js 15 (App Router), React 19, and TypeScript.
Phase 1 ships the **locked toolchain, CI gates, design system, public skeleton,
admin shell, and SEO baseline** — no 3D, no database, no auth yet.

> **Content policy:** Until personal content is approved
> (`docs/approvals/content-approval.md` → APPROVED), every visible string is an
> `awaiting-approval` placeholder. The repo never contains real names, photos,
> emails, phone numbers, or social links without an explicit approval row.

## Quickstart

```bash
pnpm install
pnpm dev                # http://127.0.0.1:3100
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

## Scripts

| Script                | Purpose                                            |
| --------------------- | -------------------------------------------------- |
| `pnpm dev`            | Start the Next.js dev server on port 3100          |
| `pnpm build`          | Production build (also runs type/lint gates)       |
| `pnpm start`          | Serve the production build                         |
| `pnpm lint`           | ESLint (flat config, Next core-web-vitals)         |
| `pnpm typecheck`      | `tsc --noEmit` with strict + `noUncheckedIndexedAccess` |
| `pnpm test`           | Vitest unit + integration + security suite         |
| `pnpm test:watch`     | Vitest in watch mode                               |
| `pnpm test:integration` | Vitest, integration scope only                  |
| `pnpm test:e2e`       | Playwright end-to-end suite                        |
| `pnpm test:a11y`      | Playwright a11y specs only                         |
| `pnpm test:security`  | Vitest security specs only                         |
| `pnpm format`         | Prettier write                                     |
| `pnpm format:check`   | Prettier check (CI gate)                           |
| `pnpm audit`          | Production-only `pnpm audit`                       |

## Directory Map (Phase 1 surface)

```
src/
├── app/
│   ├── (public)/                  Public routes + layout (no 3D)
│   ├── admin/                     Admin shell (login + protected skeleton)
│   ├── sitemap.ts
│   ├── robots.ts
│   ├── rss.xml/route.ts
│   ├── not-found.tsx
│   ├── error.tsx
│   └── global-error.tsx
├── components/
│   ├── ui/                        Accessible primitives (Button, Input, Dialog…)
│   ├── layout/                    Public header, footer, skip-link, mobile nav
│   └── admin/                     Sidebar, topbar, page header
├── data/                          Static placeholder chapters/data
├── lib/
│   ├── content/                   Site content (awaiting-approval contracts)
│   └── seo/                       Metadata helpers
├── styles/
│   ├── tokens.css                 Design tokens from DESIGN_SYSTEM.md §3–§6
│   └── globals.css                Reset + base typography + token import
tests/
├── unit/{ui,layout,admin}/
├── integration/{public-skeleton,seo-routes}.test.tsx
├── security/                      Brute-force, header, abuse specs
└── setup.ts
e2e/
├── public-smoke.spec.ts           Required by Task 0.3
├── public-skeleton.spec.ts
└── accessibility/                 axe-core specs (added in Task 6.5)
docs/
├── qa/{security-review,release-evidence}.md
└── approvals/                     External approval gates (do not merge)
.github/workflows/
└── ci.yml                         Lint/type/test/build/E2E gate
```

## What is intentionally NOT here yet

- 3D scenes, GSAP timeline, R3F components (Phase 7–8).
- Database / Prisma schema, repos, services (Phase 2).
- Auth.js, login flows, sessions (Phase 2.3).
- CMS, blog/project editors, media upload (Phase 3).
- Contact submit, email adapter (Phase 4).
- Analytics beacon + aggregation (Phase 5).
- ISR + revalidation jobs + RSS content (Phase 6).
- Observability, deployment, backups (Phase 9).

## Approved dependencies (locked)

| Package               | Version | Why                                            |
| --------------------- | ------- | ---------------------------------------------- |
| `next`                | 15.5.24 | Stable 15.x, App Router, typed routes          |
| `react` / `react-dom` | 19.2.8  | Pairs with Next 15.5                           |
| `zod`                 | 4.5.4   | Server/client schema separation                |
| `typescript`          | 5.7.3   | Strict + `noUncheckedIndexedAccess`            |
| `eslint`              | 9.18.0  | Flat config, Next 15 compatible                |
| `vitest`              | 2.1.9   | Unit + integration runner                      |
| `@playwright/test`    | 1.49.1  | E2E + a11y gates                               |
| `@testing-library/*`  | latest  | DOM unit testing, `jest-dom` matchers          |
| `@axe-core/playwright`| 4.10.2  | a11y assertions                                |
| `prettier`            | 3.4.2   | Format + lint via CI                           |

See `docs/qa/security-review.md` for the audit trail.