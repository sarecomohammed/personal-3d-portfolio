/**
 * AwaitingApprovalBadge — surfaces fields that are still PENDING in
 * `docs/approvals/content-approval.md`.
 *
 * IMPLEMENTATION_PLAN §"قاعدة الإلزام":
 *   - لا يُنشر أي حقل هنا بحالة PENDING إلى الإنتاج.
 *   - تظهر الحقول الفارغة في الواجهة العامة بحالة `awaiting-approval` لا `lorem`.
 *
 * Usage:
 *   - Inline next to the field: `<AwaitingApprovalBadge label="Awaiting approval" />`
 *   - Section header: `<AwaitingApprovalBadge tone="section" />`
 *
 * The badge is non-interactive (just a styled `<span>`) so it never
 * breaks keyboard order. The visible label is always present so screen
 * readers announce the placeholder state alongside the field value.
 */
import { cn } from "@/lib/utilities/cn";
import styles from "./awaiting-approval-badge.module.css";

export type AwaitingApprovalTone = "inline" | "section" | "muted";

export interface AwaitingApprovalBadgeProps {
  /**
   * Custom label. Defaults to "Awaiting approval" per the policy note in
   * `docs/approvals/content-approval.md`.
   */
  label?: string;
  /**
   * Visual weight. `inline` is small enough to sit next to a heading;
   * `section` is large enough for a page banner; `muted` de-emphasises
   * so it can sit next to a secondary hint.
   */
  tone?: AwaitingApprovalTone;
  className?: string;
}

export function AwaitingApprovalBadge({
  label = "Awaiting approval",
  tone = "inline",
  className,
}: AwaitingApprovalBadgeProps) {
  const role = tone === "section" ? "status" : undefined;
  return (
    <span
      className={cn(
        styles.badge,
        tone === "section" && styles.section,
        tone === "muted" && styles.muted,
        className,
      )}
      data-tone={tone}
      data-testid="awaiting-approval-badge"
      role={role}
    >
      <span className={styles.dot} aria-hidden="true" />
      <span className={styles.label}>{label}</span>
    </span>
  );
}

/**
 * TemporaryBadge — used in the experience section. Per the policy note,
 * the experience table in `content-approval.md` ships with values marked
 * "مؤقت" until the manual correction is published. The badge is
 * visually distinct so reviewers immediately know what they are looking
 * at is not the final source of truth.
 */
export interface TemporaryBadgeProps {
  label?: string;
  tone?: AwaitingApprovalTone;
  className?: string;
}

export function TemporaryBadge({
  label = "Temporary values",
  tone = "section",
  className,
}: TemporaryBadgeProps) {
  return (
    <span
      className={cn(
        styles.badge,
        styles.temporary,
        tone === "section" && styles.section,
        tone === "muted" && styles.muted,
        className,
      )}
      data-tone={tone}
      data-testid="temporary-badge"
      role="status"
    >
      <span className={styles.dot} aria-hidden="true" />
      <span className={styles.label}>{label}</span>
    </span>
  );
}