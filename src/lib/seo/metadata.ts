/**
 * Centralised Next.js Metadata builder.
 *
 * Every public/admin page that exposes metadata should call
 * `buildPageMetadata(...)` so that:
 *   - title templating stays consistent (`%s · <site name>`),
 *   - canonical URLs come from a single helper,
 *   - OG/Twitter cards never forget `siteName`,
 *   - admin routes never ship indexable metadata.
 *
 * Admin pages should call `buildAdminMetadata(...)` which explicitly sets
 * `robots: { index: false, follow: false }` and omits OpenGraph/Twitter so
 * internal dashboards never leak.
 */
import type { Metadata } from "next";
import { site } from "@/lib/content/site-content";

export interface PageMetadataInput {
  title: string;
  description?: string;
  /** Path under the site root (no host). Used for canonical URL. */
  path?: string;
  /** Override locale if a route ships a language-specific variant. */
  locale?: string;
  /** Mark this page as not-indexable (e.g. preview, search results). */
  noindex?: boolean;
  ogImage?: { url: string; alt: string };
}

function buildCanonicalUrl(path?: string): URL | undefined {
  if (!path) return undefined;
  if (!site.url) return undefined;
  // Normalise: drop trailing slash on host, ensure leading slash on path.
  const base = site.url.replace(/\/$/, "");
  const normalisedPath = path.startsWith("/") ? path : `/${path}`;
  return new URL(`${base}${normalisedPath}`);
}

export function buildPageMetadata(input: PageMetadataInput): Metadata {
  const canonical = buildCanonicalUrl(input.path);
  return {
    title: input.title,
    description: input.description,
    alternates: canonical ? { canonical: canonical.toString() } : undefined,
    robots: input.noindex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      type: "website",
      siteName: site.name,
      title: input.title,
      description: input.description,
      url: canonical?.toString(),
      locale: input.locale ?? "en_US",
      images: input.ogImage ? [{ url: input.ogImage.url, alt: input.ogImage.alt }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description: input.description,
      images: input.ogImage ? [input.ogImage.url] : undefined,
    },
  };
}

/**
 * Admin metadata — always `noindex, nofollow`, no OG/Twitter cards.
 *
 * The header (`Cache-Control: no-store`, `X-Robots-Tag: noindex`) already
 * blocks indexing, but a robots meta tag in <head> is the canonical place.
 */
export function buildAdminMetadata(input: {
  title: string;
  description?: string;
}): Metadata {
  return {
    title: input.title,
    description: input.description,
    robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
    openGraph: undefined,
    twitter: undefined,
  };
}