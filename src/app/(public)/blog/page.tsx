import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { buildPageMetadata } from "@/lib/seo/metadata";
import styles from "./page.module.css";

export const metadata: Metadata = buildPageMetadata({
  title: "Blog",
  description: "Awaiting approval — articles on software, products, and technical leadership.",
  path: "/blog",
});

/**
 * Blog index — semantic placeholder. Phase 6.3 will populate this with
 * paginated published posts, category/tag filters, and search.
 */
export default function BlogPage() {
  return (
    <PageShell
      title="Blog"
      lede="Articles on software, products, and technical leadership. Replaced by paginated published posts in Phase 6.3."
      width="content"
    >
      <p className={styles.placeholder}>
        The blog index, search, and category/tag filters land with Task 6.3.
        Until then, the URL resolves to a placeholder so links stay stable.
      </p>
    </PageShell>
  );
}