/**
 * site-content.ts — typed bridge between
 * `docs/approvals/content-approval.md` and the public surface.
 *
 * SINGLE SOURCE OF TRUTH for Path A (Phase 1):
 *
 *   - APPROVED values come straight from the approval document. If the
 *     row is APPROVED, the value is exposed; otherwise the field falls
 *     back to an `awaiting-approval` placeholder with the matching
 *     `Badge` so the UI never silently invents content.
 *   - `TEMPORARY` values (e.g. experience dates from
 *     PROJECT_SPEC.md §113) are exposed as the published value but
 *     always carry `temporary: true` so the consumer can render the
 *     "Temporary values" badge above the experience section.
 *   - PENDING fields (portrait, YouTube, CTA, projects, chapter copy,
 *     privacy copy) are surfaced as a typed list so layout components
 *     can show a consistent "Awaiting approval" badge instead of
 *     fabricating a value.
 *
 * The `SiteContent` shape is the only contract UI code depends on; if
 * Phase 3 (CMS) ships, swap `getSiteContent()` to read from the
 * `site_settings` table without touching any component.
 */

import { z } from "zod";
import { getContentApproval } from "./content-approval";
import type { PendingField, SocialLink, TemporaryExperience } from "./content-approval";

/* -------------------------------------------------------------------------- */
/* Public schema                                                              */
/* -------------------------------------------------------------------------- */

export const siteContentSchema = z.object({
  name: z.string(),
  role: z.string(),
  tagline: z.string(),
  description: z.string(),
  url: z.string().url().optional(),
  locale: z.enum(["en", "ar"]).default("en"),
  socialLinks: z.array(
    z.object({
      label: z.string(),
      url: z.string().url(),
      platform: z.string(),
    }),
  ),
  /** PENDING portrait — never render the asset, only the placeholder. */
  portraitApproved: z.boolean(),
  portraitSrc: z.string(),
  portraitPlaceholder: z.string(),
  ctaPrimary: z.object({ label: z.string(), href: z.string() }),
  ctaSecondary: z.object({ label: z.string(), href: z.string() }),
  privacyCopy: z.string(),
  /** Date for the temporary experience badge. */
  experienceBadge: z.string(),
  /** Fields that the UI must surface as a placeholder with a badge. */
  pendingFields: z.array(
    z.object({
      key: z.string(),
      label: z.string(),
      placeholder: z.string(),
      notes: z.string(),
    }),
  ),
});

export type SiteContent = z.infer<typeof siteContentSchema>;

export type { PendingField, SocialLink, TemporaryExperience };

/* -------------------------------------------------------------------------- */
/* Build-time cache                                                           */
/* -------------------------------------------------------------------------- */

let cached: SiteContent | undefined;

/**
 * Backward-compatible alias. Existing pages and components import `site`
 * directly; the value is now the result of `getSiteContent()` evaluated
 * at module load so the same instance is shared by every consumer in a
 * single build.
 */
export const site: SiteContent = getSiteContent();

export function getSiteContent(): SiteContent {
  if (cached) return cached;
  const approval = getContentApproval();

  const name = approval.identity.name.status === "APPROVED"
    ? approval.identity.name.value
    : "Awaiting approval";

  const role = approval.identity.role.status === "APPROVED"
    ? approval.identity.role.value
    : "Awaiting approval";

  const heroSubtitle = approval.identity.heroSubtitle.status === "APPROVED"
    ? approval.identity.heroSubtitle.value
    : "Awaiting approval";

  const tagline = heroSubtitle;
  const description = `${role} — ${tagline}`;

  const socialLinks = approval.social.map((link) => ({
    label: link.label,
    url: link.url,
    platform: link.platform,
  }));

  const next: SiteContent = {
    name,
    role,
    tagline,
    description,
    url: process.env.NEXT_PUBLIC_SITE_URL || undefined,
    locale: "en",
    socialLinks,
    portraitApproved: approval.portrait.approved,
    portraitSrc: approval.portrait.publicPath,
    portraitPlaceholder: "Portrait awaiting approval",
    ctaPrimary: {
      label: approval.cta.primary.label,
      href: approval.cta.primary.href,
    },
    ctaSecondary: {
      label: approval.cta.secondary.label,
      href: approval.cta.secondary.href,
    },
    privacyCopy: approval.privacyCopy.value,
    experienceBadge: "Temporary values",
    pendingFields: approval.pendingFields.map((f) => ({
      key: f.key,
      label: f.label,
      placeholder: f.placeholder,
      notes: f.notes,
    })),
  };

  // Validate before returning so we fail loudly if the schema drifts.
  const parsed = siteContentSchema.safeParse(next);
  if (!parsed.success) {
    throw new Error(`Site content schema mismatch: ${parsed.error.message}`);
  }
  cached = parsed.data;
  return cached;
}

/** Test-only helper. Resets the cached value so changes in the approval
 *  document take effect on the next call. */
export function resetSiteContentCache(): void {
  cached = undefined;
}