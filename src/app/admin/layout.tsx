import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { buildAdminMetadata } from "@/lib/seo/metadata";
import { ToastProvider } from "@/components/ui/Toast";
import styles from "./layout.module.css";

export const metadata: Metadata = buildAdminMetadata({
  title: "Admin sign in",
  description: "Sign in to the single-admin dashboard.",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#070707",
};

/**
 * `/admin/login` — outside the protected tree. Renders its own minimal
 * centered shell. Real auth lands in Phase 2.3.
 */
export default function AdminLoginLayout({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <div className={styles.shell}>
        <main id="main-content" className={styles.main}>
          {children}
        </main>
      </div>
    </ToastProvider>
  );
}