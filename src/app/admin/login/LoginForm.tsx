"use client";

import { useActionState } from "react";
import { signIn } from "next-auth/react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import styles from "./page.module.css";

type State = { error: string } | null;

async function loginAction(
  _prev: State,
  formData: FormData,
): Promise<State> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const res = await signIn("credentials", { email, password, redirect: false });
  if (res?.error) {
    return { error: "البيانات غير صحيحة أو تم تجاوز عدد المحاولات." };
  }
  window.location.href = "/admin";
  return null;
}

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, null);

  return (
    <form className={styles.form} action={formAction} aria-label="Sign in">
      <Input label="Email" name="email" type="email" autoComplete="username" required size="admin" />
      <Input
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        size="admin"
      />
      {state?.error ? (
        <p role="alert" className={styles.error}>
          {state.error}
        </p>
      ) : null}
      <Button type="submit" block disabled={pending}>
        {pending ? "جارٍ التحقق…" : "تسجيل الدخول"}
      </Button>
    </form>
  );
}
