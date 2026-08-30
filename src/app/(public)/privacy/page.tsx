import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { AwaitingApprovalBadge } from "@/components/layout/AwaitingApprovalBadge";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy",
  description:
    "Privacy policy: what data is collected, what is not, and how to request removal.",
  path: "/privacy",
});

/**
 * Privacy — semantic placeholder. The policy copy is the
 * `Privacy Page copy` PENDING row in `content-approval.md`. Until that
 * row is APPROVED, the page exposes the structural skeleton and shows
 * the awaiting-approval badge so reviewers immediately know what is
 * pending.
 */
export default function PrivacyPage() {
  return (
    <PageShell
      title="Privacy"
      lede="The privacy policy below is a placeholder skeleton. The real copy replaces this once the owner approves the published policy."
      width="reading"
      asArticle
    >
      <p className="page-stack">
        <AwaitingApprovalBadge
          label="Privacy page copy — awaiting approval"
          tone="section"
        />
      </p>
      <section aria-labelledby="privacy-collected">
        <h2 id="privacy-collected">What is collected</h2>
        <p>
          Awaiting approval — final list of categories. Planned scope:
          aggregate page views (no cookies), contact form submissions
          (stored before any email), and admin auth events.
        </p>
      </section>
      <section aria-labelledby="privacy-not-collected">
        <h2 id="privacy-not-collected">What is not collected</h2>
        <p>
          No third-party analytics, no advertising identifiers, no fingerprint
          hashes, no cross-site tracking.
        </p>
      </section>
      <section aria-labelledby="privacy-rights">
        <h2 id="privacy-rights">Your rights</h2>
        <p>
          Awaiting approval — process for requesting export or removal of
          personal data (contact messages, account email). To be documented
          alongside the storage provider approval.
        </p>
      </section>
    </PageShell>
  );
}