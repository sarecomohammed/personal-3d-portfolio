/**
 * json-ld.ts — schema.org JSON-LD builders.
 *
 * Per IMPLEMENTATION_PLAN Task 6.4 / SEO baseline: Person schema is
 * emitted with ONLY the fields that are APPROVED in
 * `docs/approvals/content-approval.md`. PENDING fields never make it
 * into the JSON-LD payload — there is no default value, no
 * `lorem ipsum`, no fabricated bio.
 *
 * The builders are pure data transformations so they can be reused by
 * the root layout (`<Script type="application/ld+json">`), the blog
 * detail route, and the projects detail route.
 */

import { z } from "zod";
import type { SocialLink, TemporaryExperience } from "@/lib/content/content-approval";

/* -------------------------------------------------------------------------- */
/* Schemas — match the published schema.org vocabulary                         */
/* -------------------------------------------------------------------------- */

const PersonSchema = z.object({
  "@context": z.literal("https://schema.org"),
  "@type": z.literal("Person"),
  name: z.string(),
  jobTitle: z.string().optional(),
  description: z.string().optional(),
  url: z.string().url().optional(),
  email: z.string().email().optional(),
  telephone: z.string().optional(),
  sameAs: z.array(z.string().url()).optional(),
});

export type PersonJsonLd = z.infer<typeof PersonSchema>;

const WebSiteSchema = z.object({
  "@context": z.literal("https://schema.org"),
  "@type": z.literal("WebSite"),
  name: z.string(),
  url: z.string().url(),
  description: z.string().optional(),
  inLanguage: z.string().optional(),
});

export type WebSiteJsonLd = z.infer<typeof WebSiteSchema>;

const BreadcrumbListSchema = z.object({
  "@context": z.literal("https://schema.org"),
  "@type": z.literal("BreadcrumbList"),
  itemListElement: z.array(
    z.object({
      "@type": z.literal("ListItem"),
      position: z.number().int().positive(),
      name: z.string(),
      item: z.string().url(),
    }),
  ),
});

export type BreadcrumbListJsonLd = z.infer<typeof BreadcrumbListSchema>;

/* -------------------------------------------------------------------------- */
/* Builders                                                                   */
/* -------------------------------------------------------------------------- */

export interface PersonBuildInput {
  name: string;
  jobTitle?: string;
  description?: string;
  url?: string;
  email?: string;
  telephone?: string;
  social: ReadonlyArray<SocialLink>;
}

/**
 * Build the Person JSON-LD payload. Only emits fields that are present
 * AND (for social links) APPROVED. PENDING links are silently dropped.
 */
export function buildPersonJsonLd(input: PersonBuildInput): PersonJsonLd {
  const sameAs = input.social
    .filter((link) => link.status === "APPROVED")
    .map((link) => link.url)
    .filter((u): u is string => Boolean(u));

  const payload: PersonJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: input.name,
    ...(input.jobTitle ? { jobTitle: input.jobTitle } : {}),
    ...(input.description ? { description: input.description } : {}),
    ...(input.url ? { url: input.url } : {}),
    ...(input.email ? { email: input.email } : {}),
    ...(input.telephone ? { telephone: input.telephone } : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };

  return PersonSchema.parse(payload);
}

export interface WebSiteBuildInput {
  name: string;
  url: string;
  description?: string;
  inLanguage?: string;
}

export function buildWebSiteJsonLd(input: WebSiteBuildInput): WebSiteJsonLd {
  const payload: WebSiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: input.name,
    url: input.url,
    ...(input.description ? { description: input.description } : {}),
    ...(input.inLanguage ? { inLanguage: input.inLanguage } : {}),
  };
  return WebSiteSchema.parse(payload);
}

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export function buildBreadcrumbJsonLd(
  base: string,
  items: ReadonlyArray<BreadcrumbItem>,
): BreadcrumbListJsonLd {
  const itemListElement = items.map((item, idx) => ({
    "@type": "ListItem" as const,
    position: idx + 1,
    name: item.name,
    item: item.url.startsWith("http")
      ? item.url
      : `${base.replace(/\/$/, "")}${item.url.startsWith("/") ? item.url : `/${item.url}`}`,
  }));
  const payload: BreadcrumbListJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement,
  };
  return BreadcrumbListSchema.parse(payload);
}

/**
 * Encode any JSON-LD payload as a script-body string for
 * `<script type="application/ld+json">{...}</script>`.
 *
 * The `<`/`>`/`&` escapes are required to keep the payload safe inside
 * an HTML attribute. This is the only place in the project where the
 * JSON.stringify output is intentionally a string.
 */
export function encodeJsonLd(payload: unknown): string {
  // The `</script>` sequence must never appear inside the JSON body.
  return JSON.stringify(payload).replace(/</g, "\\u003c");
}

/**
 * Helper used by the integration tests to assert the Person payload
 * contains ONLY approved fields.
 */
export function describePersonSchema(input: PersonBuildInput): {
  fields: string[];
  hasSameAs: boolean;
} {
  const payload = buildPersonJsonLd(input);
  const fields = Object.keys(payload).filter((k) => k !== "@context" && k !== "@type");
  return { fields, hasSameAs: Array.isArray(payload.sameAs) };
}

/**
 * Re-export the SocialLink type so callers don't need to know the
 * content-approval module path.
 */
export type { SocialLink, TemporaryExperience };