import type { MetadataRoute } from "next";
import { site } from "@/lib/content/site-content";

/**
 * robots.txt — explicitly disallows admin, login, and the placeholder
 * detail routes. The site map URL points at the canonical host when set.
 */
export default function robots(): MetadataRoute.Robots {
  const base = site.url?.replace(/\/$/, "") ?? "";
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin/", "/api/", "/projects/*/edit", "/blog/*/edit"],
      },
    ],
    sitemap: base ? `${base}/sitemap.xml` : "/sitemap.xml",
    host: base || undefined,
  };
}