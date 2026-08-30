import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Input } from "@/components/ui/Input";

describe("Input", () => {
  it("renders an accessible label and associates it with the input", () => {
    render(<Input label="Email" />);
    const input = screen.getByLabelText("Email");
    expect(input).toBeInTheDocument();
    expect(input.tagName).toBe("INPUT");
  });

  it("passes native input attributes through (type, name, autoComplete)", () => {
    render(
      <Input label="Email" type="email" name="email" autoComplete="email" />,
    );
    const input = screen.getByLabelText("Email");
    expect(input).toHaveAttribute("type", "email");
    expect(input).toHaveAttribute("name", "email");
    expect(input).toHaveAttribute("autocomplete", "email");
  });

  it("shows hint text and links it via aria-describedby", () => {
    render(<Input label="Phone" hint="Include country code" />);
    const input = screen.getByLabelText("Phone");
    const hint = screen.getByText("Include country code");
    expect(input).toHaveAttribute("aria-describedby", expect.stringContaining("hint"));
    expect(hint).toBeInTheDocument();
  });

  it("switches to invalid state and exposes error via aria-describedby + role=alert", () => {
    render(<Input label="Email" error="Enter a valid email." />);
    const input = screen.getByLabelText("Email");
    expect(input).toHaveAttribute("aria-invalid", "true");
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Enter a valid email.");
    expect(input.getAttribute("aria-describedby")).toContain("error");
  });

  it("supports admin size variant (40px tall)", () => {
    render(<Input label="Search" size="admin" />);
    const input = screen.getByLabelText("Search");
    const wrapper = input.parentElement;
    expect(wrapper?.getAttribute("data-size")).toBe("admin");
  });

  it("forwards ref so callers can focus the field", () => {
    const ref = { current: null as HTMLInputElement | null };
    render(<Input ref={ref} label="Title" />);
    expect(ref.current).toBeInstanceOf(HTMLInputElement);
    ref.current?.focus();
    expect(document.activeElement).toBe(ref.current);
  });

  it("captures user typing", async () => {
    render(<Input label="Name" />);
    const input = screen.getByLabelText("Name");
    await userEvent.type(input, "Mohammed");
    expect(input).toHaveValue("Mohammed");
  });
});