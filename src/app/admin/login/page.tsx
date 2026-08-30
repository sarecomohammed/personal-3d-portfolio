import type { Metadata } from "next";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { buildAdminMetadata } from "@/lib/seo/metadata";
import styles from "./page.module.css";

export const metadata: Metadata = buildAdminMetadata({
  title: "Sign in",
  description: "Single-admin sign in.",
});

/**
 * Login — semantic placeholder. Phase 2.3 wires Auth.js Credentials,
 * secure cookie issuance, and CSRF-safe submission.
 *
 * The form here intentionally does not POST anywhere yet. Errors are
 * generic to avoid leaking which credential failed (DESIGN_SYSTEM §9 Login).
 */
export default function LoginPage() {
  return (
    <section className={styles.card} aria-labelledby="login-heading">
      <header className={styles.head}>
        <p className={styles.kicker}>Admin</p>
        <h1 id="login-heading" className={styles.title}>
          Sign in
        </h1>
        <p className={styles.lede}>
          Use the admin credentials configured via environment variables.
          Authentication ships in Phase 2.3.
        </p>
      </header>
      <form className={styles.form} aria-label="Sign in (placeholder)">
        <Input label="Email" name="email" type="email" autoComplete="username" required size="admin" />
        <Input
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          size="admin"
          hint="Use a password manager."
        />
        <Button type="submit" block disabled aria-disabled="true">
          Sign in (placeholder)
        </Button>
        <p className={styles.notice}>
          Submit handler is disabled in Phase 1. The form remains accessible and
          keyboard-friendly so future auth slots in without layout changes.
        </p>
      </form>
    </section>
  );
}