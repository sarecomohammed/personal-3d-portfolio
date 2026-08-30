import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { TemporaryBadge } from "@/components/layout/AwaitingApprovalBadge";
import { experiencePlaceholder } from "@/data/experience-placeholder";
import { buildPageMetadata } from "@/lib/seo/metadata";
import styles from "./page.module.css";

export const metadata: Metadata = buildPageMetadata({
  title: "Journey",
  description:
    "The eight-chapter operational spine: education, support, analysis, growth, lead, calculator, engineering, CTO.",
  path: "/experience",
});

/**
 * Journey — semantic listing of the eight chapters, ordered by `index`.
 *
 * Dates are sourced from `docs/approvals/content-approval.md` §"الخبرات"
 * and shipped under the policy-mandated "Temporary values" badge until
 * the manual correction is published.
 */
export default function ExperiencePage() {
  const allTemporary = experiencePlaceholder.every((e) => e.temporary);

  return (
    <PageShell
      title="Journey"
      lede="Eight chapters in operational order. Each section becomes a long-form chapter with evidence and decisions in Phase 7."
      width="wide"
    >
      <div className={styles.bannerRow}>
        {allTemporary ? (
          <TemporaryBadge label="Temporary values" tone="section" />
        ) : null}
      </div>
      <ol className={styles.list}>
        {experiencePlaceholder.map((entry) => (
          <li key={entry.key} className={styles.item}>
            <div className={styles.meta}>
              <span className={styles.index}>
                {String(entry.index).padStart(2, "0")}
              </span>
              <span className={styles.key}>{entry.key}</span>
            </div>
            <div className={styles.body}>
              <h2 className={styles.title}>{entry.label}</h2>
              <p className={styles.period}>
                {entry.startLabel} — {entry.endLabel}
              </p>
              <p className={styles.promise}>
                Phase 1 placeholder for the chapter summary and supporting
                evidence. Real copy ships in Phase 7.
              </p>
              {entry.temporary ? (
                <p className={styles.footnote}>
                  These dates are flagged as مؤقت in
                  <code> content-approval.md</code> until محمد confirms the
                  final month.
                </p>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
    </PageShell>
  );
}