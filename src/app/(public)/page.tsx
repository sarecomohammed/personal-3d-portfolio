import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import {
  AwaitingApprovalBadge,
  TemporaryBadge,
} from "@/components/layout/AwaitingApprovalBadge";
import { chapters } from "@/data/chapters-placeholder";
import { site } from "@/lib/content/site-content";
import { buildPageMetadata } from "@/lib/seo/metadata";
import styles from "./page.module.css";

export const metadata: Metadata = buildPageMetadata({
  title: "Home",
  description: site.tagline,
  path: "/",
});

/**
 * Home — the hero, the eight-chapter spine preview, the projects lead, and
 * the closing CTA. No 3D yet; this is the semantic skeleton Phase 7 will
 * overlay with the journey canvas.
 *
 * Single source of truth: `docs/approvals/content-approval.md`. Every
 * string rendered here either comes from an APPROVED row in that
 * document or surfaces as an `AwaitingApprovalBadge` placeholder.
 */
export default function HomePage() {
  const identityName = site.name;
  const identityRole = site.role;
  const heroSubtitle = site.tagline;
  const portraitPending = !site.portraitApproved;
  const primaryFieldPending = site.pendingFields.some((f) => f.key === "ctaPrimary");

  return (
    <>
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <p className={styles.kicker}>{identityRole}</p>
          <h1 className={styles.heroTitle}>{identityName}</h1>
          <p className={styles.heroLede}>{heroSubtitle}</p>
          {primaryFieldPending ? (
            <div className={styles.heroBadgeRow}>
              <AwaitingApprovalBadge
                label="Primary CTA — awaiting approval"
                tone="inline"
              />
            </div>
          ) : null}
          <div className={styles.heroActions}>
            <Link href={site.ctaPrimary.href} className={styles.heroPrimary}>
              {site.ctaPrimary.label}
            </Link>
            <Link href={site.ctaSecondary.href} className={styles.heroSecondary}>
              {site.ctaSecondary.label}
            </Link>
          </div>
        </div>
        <div className={styles.heroVisual}>
          {portraitPending ? (
            <div className={styles.posterWrap}>
              <span className={styles.poster}>{site.portraitPlaceholder}</span>
              <AwaitingApprovalBadge
                label="Portrait — awaiting approval"
                tone="muted"
              />
            </div>
          ) : (
            <Image
              src={site.portraitSrc}
              alt="Mohammed AL-adeeb"
              width={640}
              height={640}
              priority
              className={styles.portrait}
              sizes="(min-width: 64rem) 42vw, 88vw"
            />
          )}
        </div>
      </section>

      <section className={styles.chapters} aria-labelledby="chapters-heading">
        <header className={styles.chaptersHeader}>
          <div className={styles.chaptersHeaderRow}>
            <h2 id="chapters-heading" className={styles.chaptersTitle}>
              Eight chapters
            </h2>
            <TemporaryBadge label={site.experienceBadge} tone="inline" />
          </div>
          <p className={styles.chaptersLede}>
            A condensed view of the operational spine. Each chapter becomes a
            full narrative section in Phase 7. Dates are sourced from
            <code> docs/approvals/content-approval.md</code> and are flagged as
            temporary until the manual correction is published.
          </p>
        </header>
        <ol className={styles.chapterList}>
          {chapters.map((chapter) => (
            <li key={chapter.key} className={styles.chapterItem}>
              <span className={styles.chapterIndex}>
                {String(chapter.index).padStart(2, "0")} / {String(chapters.length).padStart(2, "0")}
              </span>
              <div className={styles.chapterBody}>
                <h3 className={styles.chapterTitle}>{chapter.title}</h3>
                {chapter.period ? (
                  <p className={styles.chapterPeriod}>
                    {chapter.period.start} — {chapter.period.end}
                  </p>
                ) : null}
                <p className={styles.chapterPromise}>{chapter.promise}</p>
                {chapter.copyPending ? (
                  <AwaitingApprovalBadge
                    label="Chapter copy — awaiting approval"
                    tone="muted"
                  />
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className={styles.projects} aria-labelledby="projects-heading">
        <header className={styles.projectsHeader}>
          <div className={styles.chaptersHeaderRow}>
            <h2 id="projects-heading" className={styles.projectsTitle}>
              Selected projects
            </h2>
            {site.pendingFields.some((f) => f.key === "projectsList") ? (
              <AwaitingApprovalBadge
                label="Projects list — awaiting approval"
                tone="inline"
              />
            ) : null}
          </div>
          <p className={styles.projectsLede}>
            Case studies — evidence, decisions, outcomes. Listed in arrival
            order.
          </p>
        </header>
        <p className={styles.placeholder}>
          Project cards appear here in Phase 6.2 once CMS data is wired up.
        </p>
        <Button variant="text">
          <Link href="/projects">All projects →</Link>
        </Button>
      </section>

      <section className={styles.closing} aria-labelledby="closing-heading">
        <h2 id="closing-heading" className={styles.closingTitle}>
          Build something valuable
        </h2>
        <p className={styles.closingLede}>
          {heroSubtitle}
        </p>
        <div className={styles.closingActions}>
          <Link href={site.ctaPrimary.href} className={styles.heroPrimary}>
            {site.ctaPrimary.label}
          </Link>
          <Link href={site.ctaSecondary.href} className={styles.heroSecondary}>
            {site.ctaSecondary.label}
          </Link>
        </div>
      </section>
    </>
  );
}