/**
 * Toast — accessible, queue-based status messages.
 *
 * Phase 1 ships a singleton provider + imperative `pushToast()`. Toasts are
 * announced via `aria-live="polite"` (success/info) and `role="alert"` for
 * errors so screen readers pick them up without yanking focus.
 *
 * Use sparingly per DESIGN_SYSTEM.md §8.6 — toasts are for actions that
 * succeeded or failed, not for inline field errors.
 */
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utilities/cn";
import styles from "./toast.module.css";

export type ToastVariant = "success" | "error" | "info";

export interface ToastInput {
  id?: string;
  message: string;
  variant?: ToastVariant;
  /** Duration in ms. Defaults: success/info 4000, error 6000. */
  durationMs?: number;
  action?: {
    label: string;
    onSelect: () => void;
  };
}

interface ToastRecord extends Required<Omit<ToastInput, "action">> {
  action?: ToastInput["action"];
}

interface ToastContextValue {
  pushToast: (toast: ToastInput) => string;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within <ToastProvider>");
  }
  return ctx;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastRecord[]>([]);
  const counter = useRef(0);

  const dismissToast = useCallback((id: string) => {
    setToasts((current) => current.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: ToastInput): string => {
      counter.current += 1;
      const id =
        toast.id ?? `toast-${Date.now().toString(36)}-${counter.current.toString(36)}`;
      const variant = toast.variant ?? "info";
      const duration = toast.durationMs ?? (variant === "error" ? 6000 : 4000);
      setToasts((current) => [
        ...current,
        { id, message: toast.message, variant, durationMs: duration, action: toast.action },
      ]);
      return id;
    },
    [],
  );

  const value = useMemo<ToastContextValue>(
    () => ({ pushToast, dismissToast }),
    [pushToast, dismissToast],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={dismissToast} />
    </ToastContext.Provider>
  );
}

function ToastViewport({
  toasts,
  onDismiss,
}: {
  toasts: ToastRecord[];
  onDismiss: (id: string) => void;
}) {
  return (
    <div className={styles.viewport} role="region" aria-label="Notifications">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  );
}

function ToastItem({
  toast,
  onDismiss,
}: {
  toast: ToastRecord;
  onDismiss: (id: string) => void;
}) {
  useEffect(() => {
    const timer = window.setTimeout(() => onDismiss(toast.id), toast.durationMs);
    return () => window.clearTimeout(timer);
  }, [toast.id, toast.durationMs, onDismiss]);

  return (
    <div
      className={cn(styles.toast, styles[toast.variant])}
      role={toast.variant === "error" ? "alert" : "status"}
      aria-live={toast.variant === "error" ? "assertive" : "polite"}
    >
      <span className={styles.message}>{toast.message}</span>
      {toast.action ? (
        <button
          type="button"
          className={styles.action}
          onClick={() => {
            toast.action?.onSelect();
            onDismiss(toast.id);
          }}
        >
          {toast.action.label}
        </button>
      ) : null}
      <button
        type="button"
        className={styles.close}
        aria-label="Dismiss notification"
        onClick={() => onDismiss(toast.id)}
      >
        ×
      </button>
    </div>
  );
}