import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import {
  AwaitingApprovalBadge,
  TemporaryBadge,
} from "@/components/layout/AwaitingApprovalBadge";

describe("AwaitingApprovalBadge", () => {
  it("renders the default label", () => {
    render(<AwaitingApprovalBadge />);
    expect(screen.getByTestId("awaiting-approval-badge")).toHaveTextContent(
      "Awaiting approval",
    );
  });

  it("renders a custom label", () => {
    render(<AwaitingApprovalBadge label="Email — awaiting approval" />);
    expect(screen.getByTestId("awaiting-approval-badge")).toHaveTextContent(
      "Email — awaiting approval",
    );
  });

  it("uses role=status when tone is section", () => {
    render(<AwaitingApprovalBadge tone="section" />);
    expect(screen.getByTestId("awaiting-approval-badge")).toHaveAttribute(
      "role",
      "status",
    );
  });

  it("exposes a data-tone attribute", () => {
    render(<AwaitingApprovalBadge tone="muted" />);
    const badge = screen.getByTestId("awaiting-approval-badge");
    expect(badge).toHaveAttribute("data-tone", "muted");
  });
});

describe("TemporaryBadge", () => {
  it("renders the default label", () => {
    render(<TemporaryBadge />);
    expect(screen.getByTestId("temporary-badge")).toHaveTextContent(
      "Temporary values",
    );
  });

  it("uses role=status by default", () => {
    render(<TemporaryBadge />);
    expect(screen.getByTestId("temporary-badge")).toHaveAttribute(
      "role",
      "status",
    );
  });
});