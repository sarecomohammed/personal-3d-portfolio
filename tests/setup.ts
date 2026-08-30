import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// Testing Library auto-cleanup is brittle across vitest versions; we register it
// ourselves so `render()` from a previous test never leaks into the next one.
afterEach(() => {
  cleanup();
});

// Minimal happy-dom polyfills — keep this list short and explicit.
if (typeof window !== "undefined") {
  // happy-dom lacks ResizeObserver; UI tests rely on it for layout-aware hooks.
  if (!("ResizeObserver" in window)) {
    class ResizeObserverStub {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    // @ts-expect-error -- happy-dom may not declare this constructor.
    window.ResizeObserver = ResizeObserverStub;
  }

  if (!("matchMedia" in window)) {
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      configurable: true,
      value: (query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
        dispatchEvent: () => false,
      }),
    });
  }
}