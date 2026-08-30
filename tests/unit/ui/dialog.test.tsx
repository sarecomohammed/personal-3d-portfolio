import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { Dialog } from "@/components/ui/Dialog";

function HostDialog({ onClose, disableEscape }: { onClose: () => void; disableEscape?: boolean }) {
  const [open, setOpen] = useState(true);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open
      </button>
      <Dialog
        open={open}
        onClose={() => {
          onClose();
          setOpen(false);
        }}
        title="Confirm action"
        description="This action cannot be undone."
        disableEscape={disableEscape}
      >
        <p>Dialog body content</p>
        <button type="button">Confirm</button>
        <button type="button" onClick={() => setOpen(false)}>
          Cancel
        </button>
      </Dialog>
    </>
  );
}

describe("Dialog", () => {
  it("renders the title and description when open", async () => {
    const onClose = vi.fn();
    render(<HostDialog onClose={onClose} />);
    expect(screen.getByRole("dialog", { name: "Confirm action" })).toBeInTheDocument();
    expect(screen.getByText("This action cannot be undone.")).toBeInTheDocument();
  });

  it("closes when Escape is pressed", async () => {
    const onClose = vi.fn();
    render(<HostDialog onClose={onClose} />);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("ignores Escape when disableEscape is true", async () => {
    const onClose = vi.fn();
    render(<HostDialog onClose={onClose} disableEscape />);
    await userEvent.keyboard("{Escape}");
    // No onClose should fire.
    expect(onClose).not.toHaveBeenCalled();
  });

  it("traps Tab focus inside the dialog", async () => {
    const onClose = vi.fn();
    render(<HostDialog onClose={onClose} />);
    // First focusable inside is the Confirm button.
    const confirm = screen.getByRole("button", { name: "Confirm" });
    const cancel = screen.getByRole("button", { name: "Cancel" });
    confirm.focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(cancel);
    // Next Tab wraps back to first.
    await userEvent.tab();
    expect(document.activeElement).toBe(confirm);
    // Shift+Tab from first wraps to last.
    await userEvent.tab({ shift: true });
    expect(document.activeElement).toBe(cancel);
  });

  it("restores focus to the previously focused element on close", async () => {
    const onClose = vi.fn();
    function Host() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            Trigger
          </button>
          <Dialog
            open={open}
            onClose={() => {
              onClose();
              setOpen(false);
            }}
            title="Confirm action"
          >
            <p>Dialog body</p>
            <button type="button">Confirm</button>
          </Dialog>
        </>
      );
    }
    render(<Host />);
    // Focus the trigger first, then open the dialog so the effect captures
    // the trigger as `previouslyFocused`.
    const trigger = screen.getByRole("button", { name: "Trigger" });
    trigger.focus();
    await userEvent.click(trigger);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    // After close, focus returns to the trigger.
    await waitFor(() => expect(document.activeElement).toBe(trigger));
  });
});