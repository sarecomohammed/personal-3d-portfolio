/**
 * PublicHeader — top navigation for the public site.
 *
 * - One H1-equivalent identity element (Logo).
 * - One primary CTA on the right (Contact) per DESIGN_SYSTEM §8.3.
 * - Becomes opaque on scroll (no glass blur) per §8.3.
 *
 * Mobile delegates to <MobileNav />; desktop renders the inline nav list.
 */
import Link from "next/link";
import { Logo } from "./Logo";
import { MobileNav } from "./MobileNav";
import styles from "./public-header.module.css";

const PRIMARY_NAV: ReadonlyArray<{ href: string; label: string }> = [
  { href: "/", label: "Home" },
  { href: "/experience", label: "Journey" },
  { href: "/projects", label: "Projects" },
  { href: "/blog", label: "Blog" },
  { href: "/about", label: "About" },
];

export function PublicHeader() {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link href="/" className={styles.logoLink} aria-label="Go to home">
          <Logo />
        </Link>
        <nav aria-label="Primary" className={styles.desktopNav}>
          <ul className={styles.navList}>
            {PRIMARY_NAV.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={styles.navLink}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className={styles.actions}>
          <Link href="/contact" className={styles.cta}>
            Contact
          </Link>
          <MobileNav items={PRIMARY_NAV} />
        </div>
      </div>
    </header>
  );
}