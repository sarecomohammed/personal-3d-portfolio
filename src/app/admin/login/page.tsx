import type { Metadata } from "next";
import { buildAdminMetadata } from "@/lib/seo/metadata";
import { LoginForm } from "./LoginForm";
import styles from "./page.module.css";

export const metadata: Metadata = buildAdminMetadata({
  title: "Sign in",
  description: "Single-admin sign in.",
});

export default function LoginPage() {
  return (
    <section className={styles.card} aria-labelledby="login-heading">
      <header className={styles.head}>
        <p className={styles.kicker}>Admin</p>
        <h1 id="login-heading" className={styles.title}>
          Sign in
        </h1>
        <p className={styles.lede}>
          لوحة التحكم — لصاحب الموقع فقط.
        </p>
      </header>
      <LoginForm />
    </section>
  );
}
