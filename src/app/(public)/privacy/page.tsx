import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { AwaitingApprovalBadge } from "@/components/layout/AwaitingApprovalBadge";
import { site } from "@/lib/content/site-content";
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
  const copyPending = site.pendingFields.some((field) => field.key === "privacyCopy");

  return (
    <PageShell
      title="Privacy"
      lede="How this website handles contact messages and first-party analytics."
      width="reading"
      asArticle
    >
      {copyPending ? (
        <p className="page-stack">
          <AwaitingApprovalBadge
            label="Privacy page copy — awaiting approval"
            tone="section"
          />
        </p>
      ) : (
        <section aria-labelledby="privacy-approved-copy" dir="rtl" lang="ar">
          <h2 id="privacy-approved-copy">سياسة الخصوصية</h2>
          <p>{site.privacyCopy}</p>
        </section>
      )}
      <section aria-labelledby="privacy-collected">
        <h2 id="privacy-collected">What is collected</h2>
        <p>
          Contact messages you submit and limited first-party page-view analytics.
          Contact messages are retained for 12 months, then removed according to
          the approved retention policy.
        </p>
      </section>
      <section aria-labelledby="privacy-not-collected">
        <h2 id="privacy-not-collected">What is not collected</h2>
        <p>
          No advertising identifiers, no fingerprinting, no cross-site tracking,
          and no permanent IP-address storage.
        </p>
      </section>
      <section aria-labelledby="privacy-rights">
        <h2 id="privacy-rights">Your rights</h2>
        <p>
          Request deletion of your contact data by emailing
          {" "}<a href="mailto:sarefcomohammed@gmail.com">sarefcomohammed@gmail.com</a>.
        </p>
      </section>
    </PageShell>
  );
}