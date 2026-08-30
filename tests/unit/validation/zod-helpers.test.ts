import { describe, expect, it } from "vitest";
import {
  boundedInt,
  email,
  hexColor,
  httpUrl,
  isoDate,
  isoDateTime,
  locale,
  phoneE164,
  pickSchema,
  positiveInt,
  shortString,
  slug,
  zodIssuesToFieldErrors,
} from "@/lib/validation/zod-helpers";
import { z } from "zod";

describe("shortString", () => {
  it("trims whitespace and rejects empty strings", () => {
    expect(shortString().parse("  hi  ")).toBe("hi");
    expect(() => shortString().parse("   ")).toThrow();
    expect(() => shortString().parse("")).toThrow();
  });

  it("respects the max length", () => {
    expect(() => shortString(3).parse("abcd")).toThrow();
    expect(shortString(3).parse("abc")).toBe("abc");
  });
});

describe("slug", () => {
  it("accepts lowercase slugs", () => {
    expect(slug.parse("hello-world")).toBe("hello-world");
    expect(slug.parse("post-123")).toBe("post-123");
    expect(slug.parse("a-b-c")).toBe("a-b-c");
  });
  it("rejects uppercase, spaces, underscores", () => {
    expect(() => slug.parse("Hello")).toThrow();
    expect(() => slug.parse("hello world")).toThrow();
    expect(() => slug.parse("hello_world")).toThrow();
    expect(() => slug.parse("-leading")).toThrow();
    expect(() => slug.parse("trailing-")).toThrow();
  });
});

describe("hexColor", () => {
  it("accepts 3 and 6 digit hex colors", () => {
    expect(hexColor.parse("#1a2")).toBe("#1a2");
    expect(hexColor.parse("#1A2B3C")).toBe("#1A2B3C");
    expect(hexColor.parse("#abcdef")).toBe("#abcdef");
  });
  it("rejects non-hex strings", () => {
    expect(() => hexColor.parse("not-a-color")).toThrow();
    expect(() => hexColor.parse("#12345")).toThrow();
    expect(() => hexColor.parse("rgb(0,0,0)")).toThrow();
  });
});

describe("locale", () => {
  it("accepts BCP-47 tags", () => {
    expect(locale.parse("en")).toBe("en");
    expect(locale.parse("en-US")).toBe("en-US");
  });
  it("rejects malformed locales", () => {
    expect(() => locale.parse("english")).toThrow();
    expect(() => locale.parse("EN-us")).toThrow();
  });
});

describe("isoDate / isoDateTime", () => {
  it("accepts well-formed dates and datetimes", () => {
    expect(isoDate.parse("2026-01-15")).toBe("2026-01-15");
    expect(isoDateTime.parse("2026-01-15T08:30:00Z")).toBe(
      "2026-01-15T08:30:00Z",
    );
    expect(isoDateTime.parse("2026-01-15T08:30:00+00:00")).toBe(
      "2026-01-15T08:30:00+00:00",
    );
  });
  it("rejects malformed dates", () => {
    expect(() => isoDate.parse("2026/01/15")).toThrow();
    expect(() => isoDateTime.parse("not-a-date")).toThrow();
  });
});

describe("httpUrl", () => {
  it("accepts http and https URLs", () => {
    expect(httpUrl.parse("https://example.com")).toBe(
      "https://example.com",
    );
    expect(httpUrl.parse("http://example.com/path?q=1")).toBe(
      "http://example.com/path?q=1",
    );
  });
  it("rejects other schemes and invalid URLs", () => {
    expect(() => httpUrl.parse("javascript:alert(1)")).toThrow();
    expect(() => httpUrl.parse("data:text/html,<x>")).toThrow();
    expect(() => httpUrl.parse("not a url")).toThrow();
  });
});

describe("email / phoneE164", () => {
  it("accepts valid emails and rejects invalid", () => {
    expect(email.parse("a@b.co")).toBe("a@b.co");
    expect(() => email.parse("nope")).toThrow();
  });
  it("accepts E.164-ish phones", () => {
    expect(phoneE164.parse("+15551234567")).toBe("+15551234567");
    expect(phoneE164.parse("15551234567")).toBe("15551234567");
  });
});

describe("positiveInt / boundedInt", () => {
  it("positiveInt rejects non-positive", () => {
    expect(positiveInt.parse(1)).toBe(1);
    expect(() => positiveInt.parse(0)).toThrow();
    expect(() => positiveInt.parse(-1)).toThrow();
  });
  it("boundedInt honours min and max", () => {
    const s = boundedInt(10);
    expect(s.parse(0)).toBe(0);
    expect(s.parse(10)).toBe(10);
    expect(() => s.parse(-1)).toThrow();
    expect(() => s.parse(11)).toThrow();
  });
});

describe("pickSchema", () => {
  it("keeps only the requested keys and preserves types", () => {
    const full = z.object({
      a: z.string(),
      b: z.number(),
      c: z.boolean(),
    });
    const picked = pickSchema(full, ["a", "c"]);
    const parsed = picked.parse({ a: "x", c: true });
    expect(parsed).toEqual({ a: "x", c: true });
    expect(() => picked.parse({ a: "x" } as never)).toThrow();
  });
});

describe("zodIssuesToFieldErrors", () => {
  it("groups issues by dotted path", () => {
    const result = z
      .object({ a: z.string().min(1), nested: z.object({ b: z.string().min(1) }) })
      .safeParse({ a: "", nested: { b: "" } });
    expect(result.success).toBe(false);
    if (!result.success) {
      const errs = zodIssuesToFieldErrors(result.error);
      expect(errs.a).toBeDefined();
      expect(errs["nested.b"]).toBeDefined();
    }
  });

  it("collapses root-level errors under '_'", () => {
    const result = z.string().safeParse(123);
    expect(result.success).toBe(false);
    if (!result.success) {
      const errs = zodIssuesToFieldErrors(result.error);
      expect(errs._).toBeDefined();
    }
  });
});