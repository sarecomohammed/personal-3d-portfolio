import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Article — awaiting approval",
  description: "Article awaiting approval.",
  noindex: true,
});

interface PageProps {
  params: Promise<{ slug: string }>;
}

/**
 * Blog post — placeholder. Phase 6.3 will fetch the published post by
 * slug, render the validated TipTap document, and emit BlogPosting JSON-LD.
 */
export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  if (!/^[a-z0-9-]+$/.test(slug)) notFound();

  return (
    <PageShell
      title={`Article "${slug}" — awaiting approval`}
      lede="Article content lives in the CMS. This URL resolves but renders a placeholder until the post is published."
      width="reading"
      asArticle
    >
      <p>
        This page is a stable placeholder. Phase 6.3 will replace it with the
        published article, breadcrumbs, table of contents, and the safe
        TipTap renderer output.
      </p>
    </PageShell>
  );
}