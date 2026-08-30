import { describe, expect, it } from "vitest";
import { redact, redactMessage } from "@/server/providers/observability/redaction";

describe("redact (object tree)", () => {
  it("replaces values for sensitive keys with [REDACTED]", () => {
    const out = redact({
      name: "Ada",
      password: "hunter2",
      apiKey: "sk-abc",
      cookie: "session=xyz",
      profile: { email: "ada@example.com", token: "abc" },
    });
    expect(out).toEqual({
      name: "Ada",
      password: "[REDACTED]",
      apiKey: "[REDACTED]",
      cookie: "[REDACTED]",
      profile: { email: "ada@example.com", token: "[REDACTED]" },
    });
  });

  it("walks arrays and nested objects", () => {
    const out = redact({
      records: [
        { id: "1", secret: "x" },
        { id: "2", secret: "y" },
      ],
    });
    expect(out).toEqual({
      records: [
        { id: "1", secret: "[REDACTED]" },
        { id: "2", secret: "[REDACTED]" },
      ],
    });
  });

  it("truncates long strings to avoid logging large documents", () => {
    const huge = "x".repeat(10_000);
    const out = redact({ description: huge });
    expect(String(out.description).endsWith("[truncated]")).toBe(true);
    // The full 10K value is NOT preserved.
    expect(String(out.description).length).toBeLessThan(huge.length);
  });

  it("handles circular references without throwing", () => {
    const a: Record<string, unknown> = { id: 1 };
    a.self = a;
    expect(() => redact(a)).not.toThrow();
  });

  it("preserves non-sensitive primitives", () => {
    expect(redact(42)).toBe(42);
    expect(redact("hello")).toBe("hello");
    expect(redact(true)).toBe(true);
    expect(redact(null)).toBeNull();
  });

  it("redacts case variants of sensitive keys", () => {
    const out = redact({
      Authorization: "Bearer abc",
      API_KEY: "x",
      csrfToken: "y",
      // `html` and `document` are on the sensitive list — they are
      // dropped (e.g. so a logged request body never leaks TipTap docs).
      html: "<p>hi</p>",
      document: { type: "doc" },
    });
    expect(out.Authorization).toBe("[REDACTED]");
    expect(out.API_KEY).toBe("[REDACTED]");
    expect(out.csrfToken).toBe("[REDACTED]");
    expect(out.html).toBe("[REDACTED]");
    expect(out.document).toBe("[REDACTED]");
  });
});

describe("redactMessage", () => {
  it("masks the local part of email addresses", () => {
    // "ada@example.com" → maskLocal("ada") = "a***a".
    expect(redactMessage("contact ada@example.com please")).toBe(
      "contact a***a@example.com please",
    );
    // A two-character local part falls back to "**".
    expect(redactMessage("hi@me.co")).toBe("**@me.co");
  });

  it("redacts Bearer tokens", () => {
    expect(redactMessage("Authorization: Bearer abc.def-ghi")).toBe(
      "Authorization: Bearer [REDACTED]",
    );
  });

  it("redacts inline secret= patterns", () => {
    expect(redactMessage("logged in with secret=hunter2 ok")).toBe(
      "logged in with secret=[REDACTED] ok",
    );
    expect(redactMessage("token=xyz123 leaked")).toBe(
      "token=[REDACTED] leaked",
    );
  });

  it("redacts basic-auth strings", () => {
    expect(redactMessage("basic dXNlcjpwYXNz")).toBe("basic [REDACTED]");
  });

  it("returns empty string for non-string input", () => {
    expect(redactMessage(undefined as unknown as string)).toBe("");
    expect(redactMessage(123 as unknown as string)).toBe("");
  });

  it("does not over-redact arbitrary text", () => {
    expect(redactMessage("user clicked Save")).toBe("user clicked Save");
  });
});