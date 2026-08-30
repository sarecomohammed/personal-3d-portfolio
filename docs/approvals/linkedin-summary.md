# LinkedIn Profile Extraction — Summary

**Source URL:** https://www.linkedin.com/in/mohammed-al-adeeb
**Extracted on:** 2026-08-30
**Method:** Public-only (no login, no bypass, no paywall circumvention)
**Overall confidence:** **Low** — the target page is not publicly accessible.
**Companion file:** `linkedin-profile.json`

---

## TL;DR

The LinkedIn profile at the given URL (`linkedin.com/in/mohammed-al-adeeb`) is **fully behind LinkedIn's authentication wall**. No public extraction was possible. The JSON file therefore contains `null` values for every field, with `specMatch` entries all marked `confirmed: false`. Nothing in this document is fabricated.

---

## What I attempted (in order)

1. **Direct fetch via `web_extract`** — failed at the extract backend (`Keyless Exa extract failed`).
2. **Browser navigation** — Chrome/Chromium is not installed in this environment (`browser-harness: chrome-not-running`), so the Browser Use CLI could not be started. No automated browsing was possible.
3. **`curl` HEAD/GET on the canonical URL** — returned **HTTP 999** with an `<html>` body that is a JavaScript redirect to `https://www.linkedin.com/authwall?trk=...&original_referer=...&sessionRedirect=...`. Cloudflare is in front of LinkedIn and is treating all non-authenticated clients as bots. No name, headline, or other profile data was present in the response body.
4. **LinkedIn Voyager public-API endpoints** (`/voyager/api/identity/profiles/mohammed-al-adeeb`, `/voyager/api/me`, `/voyager/api/dash/primes/profileCard?vanityName=mohammed-al-adeeb`) — all rejected: `403 CSRF check failed` for the profile/me endpoints, `404` for the profileCard endpoint. The Voyager API is not publicly accessible without an authenticated `JSESSIONID` cookie + CSRF token.
5. **Wayback Machine (`archive.org/wayback/available`)** — for `linkedin.com/in/mohammed-al-adeeb` and four case/spelling variants (`Mohammed-Al-Adeeb`, `mohammed-aladeeb`, `mohammed_al_adeeb`, `mohammed-adeeb`), **all returned `"archived_snapshots": {}`** — i.e., the Internet Archive has **no historic snapshots** of this vanity URL.
6. **Search-engine fallback** — Google, Bing, DuckDuckGo, and Brave were each queried for `"mohammed al-adeeb" site:linkedin.com` (and variants). **None** returned any result pointing to `linkedin.com/in/mohammed-al-adeeb`. Google and Bing also blocked the site-restricted query (Google returned its consent/captcha interstitial).

---

## What is publicly visible vs. what is hidden

**Publicly visible without login (with respect to this URL):** nothing — the URL does not surface any public profile content. The only thing an unauthenticated client sees is the authwall redirect HTML.

**Requires LinkedIn login / is gated by the authwall:**
- Name, headline, location, summary/about section
- Experience entries (title, company, dates, description bullets)
- Education entries (school, degree, dates)
- Certifications
- Languages
- Skills / endorsements
- Connections, followers, contact info

---

## Disambiguation note (important)

A publicly indexed LinkedIn profile with a similar name exists at `https://sa.linkedin.com/in/al-adeeb-m` (vanity: `linkedin.com/in/al-adeeb-m`). Brave Search shows this profile as **"Mohammed Al-Adeeb — General Manager — Sheba Crown Ltd."** with Arabic subtitle text from LinkedIn.

This is **not the same person** as the subject of this research:

| Attribute | Spec (PROJECT_SPEC.md §113) | `al-adeeb-m` profile |
| --- | --- | --- |
| Education | Bachelor's in IT, Al-Hikma University, 2024 | not visible (authwalled) |
| Recent role | CTO at WEPS (Mar 2026 – Present) | General Manager at Sheba Crown Ltd. |
| Industry context | Logistics / Shipping Calculator / internal platform | not visible |

The task explicitly forbids crawling beyond the single target URL, and `al-adeeb-m` is a different person anyway, so **no data was extracted from it**. It is documented here solely so the parent agent knows the search was not silently empty — there is just no match for the given vanity slug.

---

## How this maps to PROJECT_SPEC.md §113 ("البيانات المهنية الأساسية المعتمدة")

Every item in the spec's "Professional data" section is marked `confirmed: false` in `linkedin-profile.json` under `specMatch`. None could be verified from the public web because the source page is gated:

- ❌ IT Technical Support — Sep 2024 – Dec 2024
- ❌ Software Analysis & Design — Jan 2025 – Mar 2025
- ❌ Digital Marketing / Growth — Mar 2025 – Jun 2025
- ❌ Marketing Team Lead — Jun 2025 – Sep 2025
- ❌ WEPS Shipping Calculator Development — Sep 2025 – Dec 2025
- ❌ Software Engineering — Late 2025 / Early 2026 – Mar 2026 (spec itself notes the start date is unconfirmed)
- ❌ CTO — Mar 2026 – Present
- ❌ Bachelor's Degree in Information Technology — Al-Hikma University — 2024

---

## Confidence

| Field | Value | Confidence | Why |
| --- | --- | --- | --- |
| `name` | `null` | low | Page authwalled, no public name surfaced |
| `headline` | `null` | low | Same |
| `location` | `null` | low | Same |
| `summary` | `null` | low | Same |
| `experience[]` | `[]` | low | Same |
| `education[]` | `[]` | low | Same |
| `certifications[]` | `[]` | low | Same |
| `languages[]` | `[]` | low | Same |
| `skills[]` | `[]` | low | Same |
| `specMatch[].confirmed` | all `false` | low | No public verification possible |

---

## Files created

- `docs/approvals/linkedin-profile.json` — structured JSON (see `_meta.access_status: "blocked"`)
- `docs/approvals/linkedin-summary.md` — this document

No project source files, `.env`, or secrets were touched. No login was attempted. No additional profiles were scraped.

---

## Recommendation to the parent agent

Per PROJECT_SPEC.md §103 ("لا تفترض بيانات شخصية غير موجودة") and §113's own caveat ("تاريخ البداية النهائي يحتاج تثبيت عند إدخال السيرة النهائية"), the spec already anticipates that some data points will need explicit confirmation before publication. Since the public web cannot verify any of these fields, the `content-approval.md` row "LinkedIn" should remain `PENDING` until the user either (a) provides the LinkedIn profile content directly, (b) authenticates locally and re-runs this extraction, or (c) supplies an alternative canonical URL where the profile is actually public.