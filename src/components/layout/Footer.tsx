/**
 * Footer — public site footer.
 *
 * Hides the social links block entirely when `socialLinks` is empty
 * (DESIGN_SYSTEM §8.3 — "footer يخفي social links الفارغة"). Keeps the
 * primary navigation + legal links + build-time stamp.
 */
import Link from "next/link";
import { site } from "@/lib/content/site-content";
import styles from "./footer.module.css";

const LEGAL_LINKS: ReadonlyArray<{ href: string; label: string }> = [
  { href: "/privacy", label: "Privacy" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Footer() {
  const hasSocial = site.socialLinks.length > 0;
  const year = new Date().getUTCFullYear();

  return (
    <footer className={styles.footer} aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">
        Site footer
      </h2>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <p className={styles.tagline}>{site.tagline}</p>
          <p className={styles.copy}>
            © {year} — {site.name}. All rights reserved.
          </p>
        </div>
        <nav aria-label="Footer" className={styles.nav}>
          <ul className={styles.list}>
            {LEGAL_LINKS.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={styles.link}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        {hasSocial ? (
          <nav aria-label="Social links" className={styles.social}>
            <ul className={styles.list}>
              {site.socialLinks.map((link) => (
                <li key={link.url}>
                  <a
                    href={link.url}
                    className={styles.link}
                    rel="me noopener noreferrer"
                    target="_blank"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </div>
    </footer>
  );
}