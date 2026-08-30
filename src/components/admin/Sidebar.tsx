/**
 * AdminSidebar — vertical navigation for the admin shell.
 *
 * Links are placeholder hrefs that resolve to public routes until the
 * Phase 2.3 + Phase 3 routes ship. Each entry is rendered as a real
 * `<a>` (not `<Link>`) for now so reviewers can click around without
 * generating 404 noise during the foundation phase. Phase 2.3 swaps
 * them to typed routes.
 */
import Link from "next/link";
import styles from "./sidebar.module.css";

export interface AdminNavItem {
  href: string;
  label: string;
  description?: string;
}

export const ADMIN_NAV: ReadonlyArray<AdminNavItem> = [
  { href: "/admin/dashboard", label: "Dashboard", description: "Overview" },
  { href: "/admin/blog", label: "Blog", description: "Drafts & posts" },
  { href: "/admin/projects", label: "Projects", description: "Case studies" },
  { href: "/admin/messages", label: "Messages", description: "Inbox" },
  { href: "/admin/media", label: "Media", description: "Library" },
  { href: "/admin/analytics", label: "Analytics", description: "First-party" },
  { href: "/admin/settings", label: "Settings", description: "Profile" },
];

export function Sidebar() {
  return (
    <aside className={styles.sidebar} aria-label="Admin navigation">
      <Link href="/admin/dashboard" className={styles.brand}>
        <span className={styles.brandKicker}>Admin</span>
        <span className={styles.brandTitle}>Dashboard</span>
      </Link>
      <nav className={styles.nav}>
        <ul className={styles.list}>
          {ADMIN_NAV.map((item) => (
            <li key={item.href} className={styles.item}>
              <Link href={item.href} className={styles.link}>
                <span className={styles.linkLabel}>{item.label}</span>
                {item.description ? (
                  <span className={styles.linkDescription}>{item.description}</span>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <p className={styles.footer}>
        Session guard ships in Phase 2.3. Until then, every admin route is
        publicly reachable.
      </p>
    </aside>
  );
}