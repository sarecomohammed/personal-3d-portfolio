import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "@/components/ui/Button";

describe("Button", () => {
  it("renders children and forwards type=button by default", () => {
    render(<Button>Save draft</Button>);
    const btn = screen.getByRole("button", { name: "Save draft" });
    expect(btn).toBeInTheDocument();
    expect(btn).toHaveAttribute("type", "button");
  });

  it("applies data-variant and size classes", () => {
    render(
      <Button variant="secondary" size="lg">
        Cancel
      </Button>,
    );
    const btn = screen.getByRole("button", { name: "Cancel" });
    expect(btn).toHaveAttribute("data-variant", "secondary");
    expect(btn.className).toMatch(/sizeLg/);
  });

  it("respects disabled prop", () => {
    render(<Button disabled>Submit</Button>);
    expect(screen.getByRole("button", { name: "Submit" })).toBeDisabled();
  });

  it("emits click events when interactive", async () => {
    const handler = vi.fn();
    render(<Button onClick={handler}>Save</Button>);
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it("prevents double-submit while loading", async () => {
    const handler = vi.fn();
    render(
      <Button onClick={handler} loading>
        Publishing
      </Button>,
    );
    const btn = screen.getByRole("button", { name: "Publishing" });
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute("aria-busy", "true");
    await userEvent.click(btn);
    expect(handler).not.toHaveBeenCalled();
  });

  it("renders leading and trailing icons", () => {
    render(
      <Button
        leadingIcon={<span data-testid="leading">→</span>}
        trailingIcon={<span data-testid="trailing">→</span>}
      >
        Save
      </Button>,
    );
    expect(screen.getByTestId("leading")).toBeInTheDocument();
    expect(screen.getByTestId("trailing")).toBeInTheDocument();
  });

  it("uses type=submit when explicitly set", () => {
    render(
      <form>
        <Button type="submit">Submit</Button>
      </form>,
    );
    expect(screen.getByRole("button", { name: "Submit" })).toHaveAttribute(
      "type",
      "submit",
    );
  });

  it("exposes a destructive variant for confirmation flows", () => {
    render(<Button variant="destructive">Delete permanently</Button>);
    const btn = screen.getByRole("button", { name: "Delete permanently" });
    expect(btn).toHaveAttribute("data-variant", "destructive");
  });

  it("spans full width when block", () => {
    render(<Button block>Continue</Button>);
    expect(screen.getByRole("button", { name: "Continue" }).className).toMatch(
      /block/,
    );
  });
});