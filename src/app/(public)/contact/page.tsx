import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { AwaitingApprovalBadge } from "@/components/layout/AwaitingApprovalBadge";
import { getContentApproval } from "@/lib/content/content-approval";
import { buildPageMetadata } from "@/lib/seo/metadata";
import styles from "./page.module.css";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact",
  description:
    "Send a message. The message is stored before any email is attempted.",
  path: "/contact",
});

/**
 * Contact — semantic placeholder. Phase 4.1 wires the server action,
 * honeypot, rate limiting, and repository persistence.
 *
 * Contact information is sourced from `docs/approvals/content-approval.md`
 * via `getContentApproval()`. Each channel renders only when its row
 * is APPROVED; PENDING rows surface as a badge instead of fabricating
 * a value.
 */
export default function ContactPage() {
  const approval = getContentApproval();
  const { email, phone, whatsapp } = approval.contact;

  return (
    <PageShell
      title="Contact"
      lede="The contact email, phone, and WhatsApp below come straight from docs/approvals/content-approval.md. Channels that are still PENDING render as a placeholder badge."
      width="reading"
      asArticle
    >
      <section className={styles.contactList} aria-labelledby="contact-channels">
        <h2 id="contact-channels" className={styles.contactHeading}>
          Approved channels
        </h2>
        <ul className={styles.contactItems}>
          <li className={styles.contactItem}>
            <span className={styles.contactLabel}>Email</span>
            {email?.status === "APPROVED" ? (
              <a className={styles.contactValue} href={`mailto:${email.value}`}>
                {email.value}
              </a>
            ) : (
              <AwaitingApprovalBadge label="Email — awaiting approval" />
            )}
          </li>
          <li className={styles.contactItem}>
            <span className={styles.contactLabel}>Phone</span>
            {phone?.status === "APPROVED" ? (
              <a className={styles.contactValue} href={`tel:${phone.value.replace(/\s+/g, "")}`}>
                {phone.value}
              </a>
            ) : (
              <AwaitingApprovalBadge label="Phone — awaiting approval" />
            )}
          </li>
          <li className={styles.contactItem}>
            <span className={styles.contactLabel}>WhatsApp</span>
            {whatsapp?.status === "APPROVED" ? (
              <a
                className={styles.contactValue}
                href={whatsapp.value}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open chat
              </a>
            ) : (
              <AwaitingApprovalBadge label="WhatsApp — awaiting approval" />
            )}
          </li>
        </ul>
      </section>

      <form className={styles.form} aria-label="Contact form (placeholder)">
        <Input label="Name" name="name" autoComplete="name" required hint="So I know who is writing." />
        <Input
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
          hint="I will only use this to reply."
        />
        <Textarea
          label="Message"
          name="message"
          required
          hint="Plain text. Markdown is fine if that's how you think."
        />
        <p className={styles.notice}>
          Submit handler is disabled in Phase 1. Form fields are typed and
          accessible but do not yet POST anywhere.
        </p>
      </form>
    </PageShell>
  );
}