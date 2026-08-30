import { describe, expect, it } from "vitest";
import { safeRedirect } from "@/server/security/safe-redirect";

describe("safeRedirect", () => {
  it("returns the fallback for non-string or empty input", () => {
    expect(safeRedirect(null)).toBe("/");
    expect(safeRedirect(undefined)).toBe("/");
    expect(safeRedirect("")).toBe("/");
  });

  it("returns the fallback for absolute URLs", () => {
    expect(safeRedirect("https://attacker.example/")).toBe("/");
    expect(safeRedirect("http://attacker.example/")).toBe("/");
    expect(safeRedirect("ftp://attacker.example/")).toBe("/");
  });

  it("returns the fallback for protocol-relative paths", () => {
    expect(safeRedirect("//attacker.example/x")).toBe("/");
    expect(safeRedirect("///attacker.example/x")).toBe("/");
  });

  it("returns the fallback for javascript: and data: schemes", () => {
    expect(safeRedirect("javascript:alert(1)")).toBe("/");
    expect(safeRedirect("data:text/html,<script>alert(1)</script>")).toBe("/");
  });

  it("normalises leading backslashes before checking", () => {
    // The dangerous case is `/\attacker.example/x` which IE parsed as
    // `//attacker.example/x` (a protocol-relative URL).
    expect(safeRedirect("/\\attacker.example/x")).toBe("/");
  });

  it("accepts same-origin paths", () => {
    expect(safeRedirect("/")).toBe("/");
    expect(safeRedirect("/about")).toBe("/about");
    expect(safeRedirect("/blog/post-1?ref=email")).toBe(
      "/blog/post-1?ref=email",
    );
    expect(safeRedirect("/path#hash")).toBe("/path#hash");
  });

  it("rejects control characters", () => {
    expect(safeRedirect("/foo\nbar")).toBe("/");
    expect(safeRedirect("/foo\rbar")).toBe("/");
    expect(safeRedirect("/foo\u0000bar")).toBe("/");
  });

  it("rejects percent-encoded scheme payloads", () => {
    expect(safeRedirect("/%2F%2Fattacker.example/x")).toBe("/");
  });

  it("rejects oversized inputs", () => {
    const huge = "/" + "a".repeat(3000);
    expect(safeRedirect(huge)).toBe("/");
  });

  it("honours a custom fallback", () => {
    expect(safeRedirect("https://attacker.example", { fallback: "/home" })).toBe(
      "/home",
    );
  });

  it("honours a custom maxLength", () => {
    expect(safeRedirect("/a", { maxLength: 0 })).toBe("/");
  });
});