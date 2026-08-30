/**
 * Button — design-system primitive.
 *
 * Variants from DESIGN_SYSTEM.md §8.1:
 *   - primary    Solid `action-fill`, white text. 48px on public, 40px admin.
 *   - secondary  Transparent, `line-strong` border, paper-100 text.
 *   - text       Inline link-style action with subtle hover.
 *   - destructive Confirmation-level only. Default button should NOT be
 *                destructive; consumers should opt-in via `variant="destructive"`.
 *
 * Accessibility:
 *   - Forwards ref so callers can focus/measure.
 *   - Forwards all native `ButtonHTMLAttributes`.
 *   - Always renders as a `<button>` unless `asChild` swaps it for an
 *     `<a>` via the polyfilled `Slot`-style child detection. (Kept simple
 *     in this phase — Admin Link wrappers will wrap children explicitly.)
 */
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utilities/cn";
import styles from "./button.module.css";

export type ButtonVariant = "primary" | "secondary" | "text" | "destructive";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** When true, takes full width of parent (used in forms / sheet footers). */
  block?: boolean;
  /** Shows the pending label and disables double-submit. */
  loading?: boolean;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  children: ReactNode;
}

const sizeClass: Record<ButtonSize, string | undefined> = {
  sm: styles.sizeSm,
  md: styles.sizeMd,
  lg: styles.sizeLg,
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "primary",
    size = "md",
    block = false,
    loading = false,
    leadingIcon,
    trailingIcon,
    type = "button",
    className,
    children,
    disabled,
    "aria-busy": ariaBusy,
    ...rest
  },
  ref,
) {
  const isDisabled = disabled || loading;
  return (
    <button
      ref={ref}
      type={type}
      data-variant={variant}
      data-loading={loading || undefined}
      disabled={isDisabled}
      aria-busy={ariaBusy ?? (loading || undefined)}
      className={cn(
        styles.button,
        sizeClass[size],
        variant === "primary" && styles.primary,
        variant === "secondary" && styles.secondary,
        variant === "text" && styles.text,
        variant === "destructive" && styles.destructive,
        block && styles.block,
        className,
      )}
      {...rest}
    >
      {loading ? (
        <span className={styles.spinner} aria-hidden="true" />
      ) : (
        leadingIcon && <span className={styles.icon}>{leadingIcon}</span>
      )}
      <span className={styles.label}>{children}</span>
      {!loading && trailingIcon ? <span className={styles.icon}>{trailingIcon}</span> : null}
    </button>
  );
});