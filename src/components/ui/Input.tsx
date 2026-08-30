/**
 * Input — single-line text input.
 *
 * Anatomy (DESIGN_SYSTEM.md §9):
 *   - Label is always present above the field; placeholder is example,
 *     never a substitute.
 *   - 48px height on public, 40-44px admin.
 *   - Error message is associated via `aria-describedby`; the wrapper
 *     receives `aria-invalid` so high-contrast / forced-colors users see
 *     the state change.
 */
import { forwardRef, useId, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utilities/cn";
import styles from "./input.module.css";

export type InputSize = "public" | "admin";

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  /** Visible label; required. The component uses it as the accessible name. */
  label: string;
  /** Optional helper text shown below the input. */
  hint?: string;
  /** Error text. When present, switches the input into invalid styling. */
  error?: string;
  /** Admin forms are tighter — pass `size="admin"` to drop to 40px. */
  size?: InputSize;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, hint, error, size = "public", id, className, ...rest },
  ref,
) {
  const reactId = useId();
  const inputId = id ?? `input-${reactId}`;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn(styles.field, className)} data-size={size} data-invalid={error || undefined}>
      <label htmlFor={inputId} className={styles.label}>
        {label}
      </label>
      {hint ? (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      ) : null}
      <input
        ref={ref}
        id={inputId}
        className={cn(styles.input, error && styles.invalid)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        {...rest}
      />
      {error ? (
        <p id={errorId} className={styles.error} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
});