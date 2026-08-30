/**
 * AdminTopbar — top utility bar inside the admin shell.
 *
 * Includes a link back to the public site (always available so the
 * reviewer can exit without using the back button) and the current
 * environment marker.
 */
import Link from "next/link";
import styles from "./topbar.module.css";

export function Topbar() {
  const env = process.env.NODE_ENV ?? "development";
  return (
    <header className={styles.topbar} aria-label="Admin utility bar">
      <div className={styles.left}>
        <span className={styles.kicker}>Single-admin</span>
        <span className={styles.env} data-env={env}>
          {env}
        </span>
      </div>
      <nav aria-label="Admin utility" className={styles.right}>
        <Link href="/" className={styles.link}>
          ← Back to site
        </Link>
      </nav>
    </header>
  );
}