import { describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ToastProvider, useToast } from "@/components/ui/Toast";

function Host() {
  const { pushToast, dismissToast } = useToast();
  return (
    <>
      <button type="button" onClick={() => pushToast({ message: "Saved." })}>
        Push success
      </button>
      <button
        type="button"
        onClick={() =>
          pushToast({
            message: "Upload failed.",
            variant: "error",
            action: { label: "Retry", onSelect: () => undefined },
          })
        }
      >
        Push error
      </button>
      <button type="button" onClick={() => dismissToast("nonexistent")}>
        Dismiss none
      </button>
    </>
  );
}

describe("Toast", () => {
  it("renders a polite status for success toasts", async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <Host />
      </ToastProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Push success" }));
    const toast = await screen.findByRole("status");
    expect(toast).toHaveTextContent("Saved.");
  });

  it("uses role=alert for error toasts", async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <Host />
      </ToastProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Push error" }));
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Upload failed.");
  });

  it("auto-dismisses after the configured duration", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      render(
        <ToastProvider>
          <Host />
        </ToastProvider>,
      );
      await user.click(screen.getByRole("button", { name: "Push success" }));
      expect(screen.queryByRole("status")).toBeInTheDocument();
      await act(async () => {
        vi.advanceTimersByTime(5000);
      });
      expect(screen.queryByRole("status")).not.toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it("exposes the action button that calls onSelect", async () => {
    const onSelect = vi.fn();
    function ActionHost() {
      const { pushToast } = useToast();
      return (
        <button
          type="button"
          onClick={() =>
            pushToast({
              message: "Heads up",
              action: { label: "Retry", onSelect },
            })
          }
        >
          Push with action
        </button>
      );
    }
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <ActionHost />
      </ToastProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Push with action" }));
    const action = await screen.findByRole("button", { name: "Retry" });
    await user.click(action);
    expect(onSelect).toHaveBeenCalled();
  });

  it("throws when useToast is used outside ToastProvider", () => {
    function Naked() {
      useToast();
      return null;
    }
    // React 19 with happy-dom dispatches a CustomEvent on the rendered
    // container rather than re-throwing synchronously. Capture both the
    // console-error stream and the unhandled error event so we can
    // assert the provider message ended up somewhere visible to the
    // developer.
    const messages: string[] = [];
    const errorSpy = vi.spyOn(console, "error").mockImplementation((...args: unknown[]) => {
      messages.push(args.map((a) => (typeof a === "string" ? a : String(a))).join(" "));
    });
    const errorListener = (event: Event) => {
      const err = (event as ErrorEvent).error;
      if (err) messages.push(String(err.message ?? err));
    };
    window.addEventListener("error", errorListener);
    try {
      try {
        render(<Naked />);
      } catch (err) {
        messages.push(String((err as Error).message ?? err));
      }
      expect(messages.join("\n")).toMatch(/ToastProvider/);
    } finally {
      window.removeEventListener("error", errorListener);
      errorSpy.mockRestore();
    }
  });
});