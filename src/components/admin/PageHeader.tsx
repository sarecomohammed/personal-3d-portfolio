/**
 * AdminPageHeader — title + lede pair for admin pages.
 *
 * Used inside the protected layout so every admin surface gets a
 * consistent heading hierarchy and the same `lede` typography. Optional
 * `actions` slot lets pages append buttons (e.g. "New post").
 */
import type { ReactNode } from "react";
import styles from "./page-header.module.css";

export interface AdminPageHeaderProps {
  title: string;
  lede?: string;
  /** Optional right-aligned slot for action buttons. */
  actions?: ReactNode;
}

export function PageHeader({ title, lede, actions }: AdminPageHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.text}>
        <h1 className={styles.title}>{title}</h1>
        {lede ? <p className={styles.lede}>{lede}</p> : null}
      </div>
      {actions ? <div className={styles.actions}>{actions}</div> : null}
    </header>
  );
}