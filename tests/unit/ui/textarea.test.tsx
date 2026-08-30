import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Textarea } from "@/components/ui/Textarea";

describe("Textarea", () => {
  it("renders an accessible label and associates it with the textarea", () => {
    render(<Textarea label="Message" />);
    const ta = screen.getByLabelText("Message");
    expect(ta).toBeInstanceOf(HTMLTextAreaElement);
  });

  it("applies the default row count when none is given", () => {
    render(<Textarea label="Notes" />);
    const ta = screen.getByLabelText("Notes");
    expect(ta).toHaveAttribute("rows", "4");
  });

  it("links hint text via aria-describedby", () => {
    render(<Textarea label="Notes" hint="Plain text only" />);
    const ta = screen.getByLabelText("Notes");
    expect(ta.getAttribute("aria-describedby")).toContain("hint");
  });

  it("switches to invalid state on error", () => {
    render(<Textarea label="Notes" error="Message is required." />);
    const ta = screen.getByLabelText("Notes");
    expect(ta).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("Message is required.");
  });

  it("captures multi-line input", async () => {
    render(<Textarea label="Message" />);
    const ta = screen.getByLabelText("Message");
    await userEvent.type(ta, "Line one{enter}Line two");
    expect(ta).toHaveValue("Line one\nLine two");
  });
});