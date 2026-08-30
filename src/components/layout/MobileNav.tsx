/**
 * MobileNav — drawer-style menu for screens < 768px.
 *
 * Activated by a `<button>` in the PublicHeader. The toggle button has
 * `aria-expanded`, `aria-controls`, and a screen-reader-friendly label.
 *
 * DESIGN_SYSTEM §8.3:
 *   - clear title, first/last focus loop close buttons, links ≥ 48px tall.
 *   - Escape closes.
 *   - `aria-current="page"` marks the active link.
 */
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utilities/cn";
import styles from "./mobile-nav.module.css";

export interface MobileNavItem {
  href: string;
  label: string;
}

export interface MobileNavProps {
  items: ReadonlyArray<MobileNavItem>;
}

export function MobileNav({ items }: MobileNavProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const pathname = usePathname();
  const closeRef = useRef<HTMLButtonElement | null>(null);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    // Focus the first close control when opening.
    closeRef.current?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      }
    };
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [open, close]);

  // Close the drawer when the route changes.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <>
      <button
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((value) => !value)}
      >
        <span aria-hidden="true" className={cn(styles.icon, open && styles.iconOpen)}>
          <span />
          <span />
          <span />
        </span>
      </button>
      {open ? (
        <div className={styles.scrim} onClick={close} aria-hidden="true" />
      ) : null}
      <div
        id={panelId}
        className={cn(styles.panel, open && styles.panelOpen)}
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        aria-hidden={!open}
      >
        <div className={styles.head}>
          <span className={styles.headTitle}>Menu</span>
          <button
            ref={closeRef}
            type="button"
            className={styles.close}
            aria-label="Close menu"
            onClick={close}
          >
            ×
          </button>
        </div>
        <nav aria-label="Mobile primary" className={styles.nav}>
          <ul className={styles.list}>
            {items.map((item) => {
              const isActive = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(styles.link, isActive && styles.active)}
                    aria-current={isActive ? "page" : undefined}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className={styles.foot}>
          <Link href="/contact" className={styles.cta} onClick={close}>
            Contact
          </Link>
        </div>
      </div>
    </>
  );
}