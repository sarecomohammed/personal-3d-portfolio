/**
 * Admin shell — accessible dashboard layout, sidebar, topbar, and
 * page header primitives.
 *
 * This is a SEMANTIC SHELL ONLY (Task 1.4). The actual session guard
 * ships in Phase 2.3; until then, `/admin` is publicly reachable so
 * reviewers can verify the shell rendering. The whole admin tree is
 * marked `noindex, nofollow` via `buildAdminMetadata()` and the global
 * cache-control header set in `next.config.ts`.
 */
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/admin/Sidebar";
import { Topbar } from "@/components/admin/Topbar";
import { buildAdminMetadata } from "@/lib/seo/metadata";
import { getAdminSession } from "@/lib/auth/session";
import styles from "./layout.module.css";

export const metadata: Metadata = buildAdminMetadata({
  title: "Admin dashboard",
  description: "Single-admin dashboard for content, media, and analytics.",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#070707",
  colorScheme: "dark",
};

export default async function AdminProtectedLayout({ children }: { children: ReactNode }) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }
  return (
    <div className={styles.shell}>
      <a href="#main-content" className={styles.skipLink}>
        Skip to admin content
      </a>
      <Sidebar />
      <div className={styles.column}>
        <Topbar />
        <main id="main-content" className={styles.main}>
          {children}
        </main>
      </div>
    </div>
  );
}