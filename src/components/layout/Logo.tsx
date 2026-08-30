/**
 * Logo — site identity. Awaiting approval placeholder until
 * `docs/approvals/content-approval.md` is APPROVED.
 *
 * Renders as a text wordmark in the Operations Spine palette; an SVG icon
 * slot is reserved (3D chapter spine node) for Phase 7 to fill.
 */
import { cn } from "@/lib/utilities/cn";
import styles from "./logo.module.css";

export interface LogoProps {
  /** Optional aria-label override. */
  label?: string;
  /** Visual size preset. */
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function Logo({ label = "Personal 3D Portfolio — home", size = "md", className }: LogoProps) {
  return (
    <span className={cn(styles.logo, styles[size], className)}>
      <span className={styles.mark} aria-hidden="true" />
      <span className={styles.wordmark}>Identity awaiting approval</span>
      <span className="sr-only">{label}</span>
    </span>
  );
}