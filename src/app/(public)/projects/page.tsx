import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { buildPageMetadata } from "@/lib/seo/metadata";
import styles from "./page.module.css";

export const metadata: Metadata = buildPageMetadata({
  title: "Projects",
  description:
    "Awaiting approval — case studies with evidence, decisions, and outcomes.",
  path: "/projects",
});

/**
 * Projects index — semantic placeholder. Replaced by ISR-rendered case
 * studies in Phase 6.2 (Task 6.2).
 */
export default function ProjectsPage() {
  return (
    <PageShell
      title="Projects"
      lede="Case studies, listed in arrival order. Evidence, decisions, outcomes — no marketing copy."
      width="wide"
    >
      <p className={styles.placeholder}>
        Project listings appear here once the CMS is wired up. Slugs are stable
        and resolve to <code>/projects/[slug]</code>.
      </p>
      <p className={styles.example}>
        Example slug:{" "}
        <Link href="/projects/example-slug" className={styles.exampleLink}>
          /projects/example-slug
        </Link>
      </p>
    </PageShell>
  );
}