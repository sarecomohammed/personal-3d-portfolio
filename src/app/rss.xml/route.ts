import { site } from "@/lib/content/site-content";

/**
 * RSS 2.0 feed for published blog posts. In Phase 6.3 the feed reads
 * from the CMS via `listPublicPosts()`. Until then it ships an empty
 * `<channel>` so subscribers don't get a hard error.
 *
 * Note: this is a Next.js Route Handler, not a Metadata file. The
 * response is served at `/rss.xml` per `src/app/rss.xml/route.ts`.
 */

function escapeXml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export const dynamic = "force-static";
export const revalidate = 3600;

export async function GET(): Promise<Response> {
  const base = site.url?.replace(/\/$/, "") ?? "http://localhost:3100";
  const now = new Date().toUTCString();
  const items: string[] = [];
  const selfUrl = `${base}/rss.xml`;
  const homeUrl = `${base}/`;

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(site.name)}</title>
    <link>${escapeXml(homeUrl)}</link>
    <atom:link href="${escapeXml(selfUrl)}" rel="self" type="application/rss+xml" />
    <description>${escapeXml(site.tagline)}</description>
    <language>en</language>
    <lastBuildDate>${now}</lastBuildDate>
    <generator>${escapeXml("Next.js " + (process.env.NEXT_PUBLIC_SITE_NAME_FALLBACK ?? ""))}</generator>
${items.join("\n")}
  </channel>
</rss>`;

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}