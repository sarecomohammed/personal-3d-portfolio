/**
 * PageShell — semantic wrapper used by every public page.
 *
 * Renders the page header (`<h1>` or supplied title), intro paragraph, and
 * a `container-content`/`container-reading` body. Pages can pass
 * `children` for their custom content blocks; the shell guarantees:
 *   - one `<h1>` per page,
 *   - landmark structure (`<main id="main-content">` for skip link target),
 *   - reading-width prose inside `<article>`.
 */
import type { ReactNode } from "react";
import { cn } from "@/lib/utilities/cn";
import styles from "./page-shell.module.css";

export interface PageShellProps {
  title: ReactNode;
  lede?: ReactNode;
  /** Page-level actions rendered in the header area (e.g. CTA buttons). */
  actions?: ReactNode;
  /** Container width preset. Defaults to `content`. */
  width?: "reading" | "content" | "wide";
  /** Whether to wrap children in a semantic <article> for prose. */
  asArticle?: boolean;
  /** Optional id for the inner article (e.g. for table-of-contents). */
  articleId?: string;
  className?: string;
  children?: ReactNode;
}

export function PageShell({
  title,
  lede,
  actions,
  width = "content",
  asArticle = false,
  articleId,
  className,
  children,
}: PageShellProps) {
  const Body = asArticle ? "article" : "div";
  return (
    <main id="main-content" className={cn(styles.main, className)} data-width={width}>
      <header className={styles.header}>
        <h1 className={styles.title}>{title}</h1>
        {lede ? <p className={styles.lede}>{lede}</p> : null}
        {actions ? <div className={styles.actions}>{actions}</div> : null}
      </header>
      <Body id={articleId} className={styles.body}>
        {children}
      </Body>
    </main>
  );
}