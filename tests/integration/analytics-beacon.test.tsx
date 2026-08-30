/**
 * Integration tests for the analytics beacon component.
 *
 * The beacon only renders on the client; we exercise it by mounting it
 * inside a happy-dom environment and stubbing `navigator.sendBeacon`.
 */

import { describe, expect, it, beforeEach, afterEach, vi } from "vitest";
import { render, cleanup } from "@testing-library/react";
import AnalyticsBeacon from "@/components/public/analytics-beacon";

declare global {
  // eslint-disable-next-line no-var
  var sendBeaconSpy: ReturnType<typeof vi.fn> | undefined;
}

describe("AnalyticsBeacon", () => {
  beforeEach(() => {
    globalThis.sendBeaconSpy = vi.fn(() => true);
    Object.defineProperty(globalThis.navigator, "sendBeacon", {
      value: (...args: unknown[]) => {
        return globalThis.sendBeaconSpy?.(...args);
      },
      configurable: true,
      writable: true,
    });
    Object.defineProperty(window, "location", {
      value: { pathname: "/" },
      writable: true,
    });
  });

  afterEach(() => {
    globalThis.sendBeaconSpy = undefined;
    vi.restoreAllMocks();
  });

  it("emits a pageview on mount", async () => {
    render(<AnalyticsBeacon />);
    expect(globalThis.sendBeaconSpy).toHaveBeenCalledTimes(1);
    const call = globalThis.sendBeaconSpy!.mock.calls[0]!;
    const url = call[0];
    const blob = call[1] as Blob;
    expect(url).toBe("/api/analytics");
    const text = await blob.text();
    const payload = JSON.parse(text);
    expect(payload.kind).toBe("pageview");
    expect(payload.path).toBe("/");
  });

  it("respects emitOnMount=false", () => {
    render(<AnalyticsBeacon emitOnMount={false} />);
    expect(globalThis.sendBeaconSpy).not.toHaveBeenCalled();
  });

  it("uses the explicit path prop when provided", async () => {
    render(<AnalyticsBeacon path="/blog/post-1" />);
    const call = globalThis.sendBeaconSpy!.mock.calls[0]!;
    const blob = call[1] as Blob;
    const text = await blob.text();
    const payload = JSON.parse(text);
    expect(payload.path).toBe("/blog/post-1");
  });

  it("patches history.pushState while mounted", () => {
    const original = window.history.pushState;
    render(<AnalyticsBeacon />);
    // While mounted, pushState is a different function.
    expect(window.history.pushState).not.toBe(original);

    // Unmount restores the original.
    cleanup();
    expect(window.history.pushState).toBe(original);
  });
});