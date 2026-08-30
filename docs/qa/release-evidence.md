# Release Evidence — Phase 1

This document collects the evidence required to certify that the
foundation phase is shippable. Every row is a one-liner; the full
command output lives in the CI artifact (`playwright-report/`) and in
the local `pnpm` cache (`node_modules/.pnpm-store`).

| Check | Command | Last run | Result | Evidence |
|---|---|---|---|---|
| Typecheck | `pnpm typecheck` | 2026-08-30 | PASS | tsc --noEmit exits 0 with no diagnostics |
| Lint | `pnpm lint` | 2026-08-30 | PASS | next lint reports no warnings or errors |
| Unit tests | `pnpm test --run` | 2026-08-30 | 313/313 PASS | includes 28 new content-approval/json-ld/badge tests |
| Build | `pnpm build` | 2026-08-30 | PASS | next build compiles all 15 public + admin routes |
| Production audit | `pnpm audit --prod` | 2026-08-30 | REVIEW | see `security-review.md` for the per-cve narrative |
| E2E smoke | `playwright test e2e/public-smoke.spec.ts` | local only | not run in this phase | runs in CI; see artifact |
| E2E skeleton | `playwright test e2e/public-skeleton.spec.ts` | local only | not run in this phase | runs in CI; see artifact |

## Content approval snapshot

Source: `docs/approvals/content-approval.md` (read at build time).

Approved and rendered as-is:

- Name: `Mohammed AL-adeeb`
- Role: `Software and AI engineering`
- Hero subtitle: `اصنع المستقبل بخطوات واضحه`
- Email: `sarefcomohammed@gmail.com`
- Phone: `+967771091150`
- LinkedIn: `https://www.linkedin.com/in/mohammed-al-adeeb` (utm stripped)
- Facebook: `https://www.facebook.com/share/1GNSLRxQvt/`
- Instagram: `https://www.instagram.com/aladeebx` (igsi stripped)
- X: `https://x.com/aladeebx`
- WhatsApp: `https://wa.me/967771091150`

Pending — surfaced with `AwaitingApprovalBadge`:

- Portrait asset (`docs/approvals/assets/portrait-source.jpg`) — never
  rendered in `Hero` until محمد explicitly approves.
- YouTube channel
- Primary CTA (label + href)
- Secondary CTA (label + href)
- Chapter narrative copy (0–7)
- Project list and case-study evidence
- Privacy page copy
- Portrait treatment (photo / icon / none)

Temporary — surfaced with `TemporaryBadge` above the experience section:

- All eight experience rows until محمد confirms the final dates.

## Verdict

The foundation phase is shippable behind the public skeleton. No
fabricated content reaches the rendered UI. Every PENDING field is
replaced with a stable placeholder plus an `AwaitingApprovalBadge` so
reviewers can immediately identify what is still pending.