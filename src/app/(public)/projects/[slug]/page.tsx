import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Project — awaiting approval",
  description: "Case study awaiting approval.",
  noindex: true,
});

interface PageProps {
  params: Promise<{ slug: string }>;
}

/**
 * Project detail — placeholder. Phase 6.2 will fetch published case
 * studies from the CMS, render TipTap JSON safely, and provide ISR + tag
 * revalidation.
 *
 * The placeholder slug is rendered with a stable `noindex` so transient
 * URLs never leak into search engines.
 */
export default async function ProjectDetailPage({ params }: PageProps) {
  const { slug } = await params;
  // Stable, awaiting-approval placeholder slug pattern.
  if (!/^[a-z0-9-]+$/.test(slug)) notFound();

  return (
    <PageShell
      title={`Project "${slug}" — awaiting approval`}
      lede="Case study content lives in the CMS. This URL resolves but renders a placeholder until the project is published."
      width="reading"
      asArticle
    >
      <p>
        This is a stable, semantic placeholder. Phase 6.2 will replace it with
        the published project page, including cover media, problem/decision/
        outcome sections, and links.
      </p>
    </PageShell>
  );
}