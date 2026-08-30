/**
 * Textarea — multi-line variant of Input.
 *
 * Same accessibility contract: required label, optional hint, optional error
 * with `aria-describedby` and `aria-invalid`. `rows` defaults to 4 — large
 * enough to show two paragraphs without becoming a wall.
 */
import { forwardRef, useId, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utilities/cn";
import styles from "./textarea.module.css";

export type TextareaSize = "public" | "admin";

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  hint?: string;
  error?: string;
  size?: TextareaSize;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, hint, error, size = "public", rows = 4, id, className, ...rest },
  ref,
) {
  const reactId = useId();
  const inputId = id ?? `textarea-${reactId}`;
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
      <textarea
        ref={ref}
        id={inputId}
        rows={rows}
        className={cn(styles.textarea, error && styles.invalid)}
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