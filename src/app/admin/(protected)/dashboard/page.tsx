import { PageHeader } from "@/components/admin/PageHeader";
import { AwaitingApprovalBadge } from "@/components/layout/AwaitingApprovalBadge";
import styles from "./page.module.css";

/**
 * Admin dashboard — placeholder page rendered inside the protected
 * shell. Phase 2.3 wires the actual session guard and the data
 * fetching; until then, this page confirms the shell renders correctly
 * and shows the awaiting-approval status pulled from the public
 * approval document.
 */
export default function AdminDashboardPage() {
  return (
    <div className={styles.wrap}>
      <PageHeader
        title="Dashboard"
        lede="Single-admin overview. Cards will land in Phase 2.3 once the session guard is in place."
      />
      <section className={styles.card}>
        <AwaitingApprovalBadge
          label="Session guard — awaiting approval (Phase 2.3)"
          tone="section"
        />
        <p className={styles.copy}>
          Use the sidebar to navigate to the blog, projects, media, messages,
          and analytics tools. Until Phase 2.3 lands, every link renders a
          placeholder route.
        </p>
      </section>
    </div>
  );
}