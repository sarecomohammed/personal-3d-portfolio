/**
 * Dialog — accessible modal primitive.
 *
 * Wraps the native `<dialog>` element. We layer a focus trap and restore
 * focus to the previously active element on close, per
 * DESIGN_SYSTEM.md §8.6 and §18 (Forms/editor/charts).
 *
 * API:
 *   <Dialog open={open} onClose={...} title="...">
 *     ...
 *   </Dialog>
 *
 * Note: this is a controlled component. The parent owns `open`. The
 * internal close button and Escape key fire `onClose`. Body scroll is
 * locked while open.
 */
"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  type MouseEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utilities/cn";
import styles from "./dialog.module.css";

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  /** Visible title — also becomes the accessible name via `aria-labelledby`. */
  title: string;
  /** Optional longer description; linked via `aria-describedby`. */
  description?: string;
  /** Disable Escape key dismissal (e.g. during a destructive action). */
  disableEscape?: boolean;
  /** Disable click-outside dismissal. */
  disableBackdropClose?: boolean;
  /** Size preset. */
  size?: "sm" | "md" | "lg";
  className?: string;
  children: ReactNode;
}

const focusableSelector =
  'a[href], area[href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), iframe, object, embed, [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';

export const Dialog = forwardRef<HTMLDialogElement, DialogProps>(function Dialog(
  {
    open,
    onClose,
    title,
    description,
    disableEscape = false,
    disableBackdropClose = false,
    size = "md",
    className,
    children,
  },
  ref,
) {
  const internalRef = useRef<HTMLDialogElement | null>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const descriptionId = useId();

  const setRefs = useCallback(
    (node: HTMLDialogElement | null) => {
      internalRef.current = node;
      if (typeof ref === "function") {
        ref(node);
      } else if (ref) {
        ref.current = node;
      }
    },
    [ref],
  );

  useEffect(() => {
    const node = internalRef.current;
    if (!node) return;

    if (open && !node.open) {
      previouslyFocused.current =
        (document.activeElement as HTMLElement | null) ?? null;
      // `showModal()` provides top-layer + native focus trap + ESC handling.
      try {
        node.showModal();
      } catch {
        // Already open — no-op.
      }
      // Focus the first focusable element inside the dialog.
      const focusables = node.querySelectorAll<HTMLElement>(focusableSelector);
      const first = focusables[0] ?? node;
      first.focus();
      document.body.style.overflow = "hidden";
    } else if (!open && node.open) {
      node.close();
      document.body.style.overflow = "";
      previouslyFocused.current?.focus?.();
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    const node = internalRef.current;
    if (!node) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (!node.open) return;
      if (event.key === "Escape" && !disableEscape) {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === "Tab") {
        const focusables = Array.from(
          node.querySelectorAll<HTMLElement>(focusableSelector),
        ).filter((el) => !el.hasAttribute("disabled"));
        if (focusables.length === 0) {
          event.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (!first || !last) {
          event.preventDefault();
          return;
        }
        const active = document.activeElement as HTMLElement | null;
        if (event.shiftKey && active === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && active === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [disableEscape, onClose]);

  const handleClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (disableBackdropClose) return;
    // Click on the dialog element itself (the backdrop area) closes;
    // clicks inside .content don't bubble up here thanks to stopPropagation
    // in our wrapper.
    if (event.target === internalRef.current) {
      onClose();
    }
  };

  return (
    <dialog
      ref={setRefs}
      className={cn(styles.dialog, className)}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      data-size={size}
      onClick={handleClick}
      onClose={() => {
        if (open) onClose();
      }}
    >
      <div
        className={styles.content}
        // Stop backdrop-close from firing when the user clicks inside.
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        {description ? (
          <p id={descriptionId} className={styles.description}>
            {description}
          </p>
        ) : null}
        <div className={styles.body}>{children}</div>
      </div>
    </dialog>
  );
});