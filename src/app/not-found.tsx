import type { Metadata } from "next";
import Link from "next/link";
import styles from "./not-found.module.css";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

/**
 * 404 — quiet, helpful, no 3D. Suggests two real exits (home + blog).
 *
 * DESIGN_SYSTEM §17: "404 عام: صياغة هادئة مرتبطة بالمسار مثل
 * 'تعذر العثور على هذه الوجهة.' + العودة للرحلة/المدونة. لا مشهد 3D ثقيل."
 */
export default function NotFound() {
  return (
    <main id="main-content" className={styles.main}>
      <p className={styles.code}>404</p>
      <h1 className={styles.title}>This destination could not be found.</h1>
      <p className={styles.lede}>
        The page you requested is not here. It may have moved, or the link
        could be incomplete. Return to a known path:
      </p>
      <ul className={styles.actions}>
        <li>
          <Link href="/">Return home</Link>
        </li>
        <li>
          <Link href="/blog">Read the writing</Link>
        </li>
        <li>
          <Link href="/contact">Send a message</Link>
        </li>
      </ul>
    </main>
  );
}