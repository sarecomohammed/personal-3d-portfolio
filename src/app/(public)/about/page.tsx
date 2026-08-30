import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { AwaitingApprovalBadge } from "@/components/layout/AwaitingApprovalBadge";
import { site } from "@/lib/content/site-content";
import { buildPageMetadata } from "@/lib/seo/metadata";
import styles from "./page.module.css";

export const metadata: Metadata = buildPageMetadata({
  title: "About",
  description: site.tagline,
  path: "/about",
});

/**
 * About — Identity, role, and hero subtitle are sourced from
 * `docs/approvals/content-approval.md`. Bio copy stays PENDING until
 * محمد approves a longer narrative (separate row in the approval doc).
 */
export default function AboutPage() {
  return (
    <PageShell title={site.name} lede={site.role} width="reading" asArticle>
      <section className={styles.section} aria-labelledby="about-identity">
        <h2 id="about-identity" className={styles.sectionTitle}>
          Identity
        </h2>
        <p className={styles.copy}>
          <strong>{site.name}</strong> — <em>{site.role}</em>.
        </p>
        <p className={styles.tagline}>{site.tagline}</p>
      </section>

      <section className={styles.section} aria-labelledby="about-narrative">
        <h2 id="about-narrative" className={styles.sectionTitle}>
          Narrative
        </h2>
        <AwaitingApprovalBadge
          label="Bio — awaiting approval"
          tone="inline"
        />
        <p className={styles.copy}>
          The full narrative ships in Phase 6.1 once the corresponding row in
          <code> docs/approvals/content-approval.md</code> reaches
          <strong> APPROVED</strong>. The placeholder is rendered here so links
          never break and the public skeleton stays navigable.
        </p>
      </section>

      <section className={styles.section} aria-labelledby="about-decisions">
        <h2 id="about-decisions" className={styles.sectionTitle}>
          Decisions and the way of working
        </h2>
        <p className={styles.copy}>
          The structure follows the operations spine: eight chapters, one
          continuous transformation, each one documented with evidence rather
          than adjectives.
        </p>
      </section>
    </PageShell>
  );
}