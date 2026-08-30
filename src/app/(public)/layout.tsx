import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { Footer } from "@/components/layout/Footer";
import { SkipLink } from "@/components/layout/SkipLink";
import { ToastProvider } from "@/components/ui/Toast";
import styles from "./layout.module.css";

export const metadata: Metadata = {
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#070707",
};

/**
 * Public layout — applies to every route under `(public)/`.
 *
 * Owns the global header + footer + skip link + toast provider for
 * client-originated feedback (e.g. contact submit success).
 */
export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <SkipLink />
      <div className={styles.shell}>
        <PublicHeader />
        <div className={styles.content}>{children}</div>
        <Footer />
      </div>
    </ToastProvider>
  );
}