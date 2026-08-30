import { describe, expect, it } from "vitest";
import {
  canTransitionPost,
  postCreateSchema,
  postListQuerySchema,
  postStatusSchema,
  postUpdateSchema,
  POST_STATUSES,
} from "@/lib/validation/post.schema";

const baseInput = {
  title: "My Post",
  slug: "my-post",
  body: { type: "doc", content: [] },
};

describe("postStatusSchema", () => {
  it("accepts the documented statuses", () => {
    for (const s of POST_STATUSES) expect(postStatusSchema.parse(s)).toBe(s);
  });
  it("rejects unknown statuses", () => {
    expect(() => postStatusSchema.parse("DELETED")).toThrow();
  });
});

describe("postCreateSchema", () => {
  it("fills defaults when fields are omitted", () => {
    const parsed = postCreateSchema.parse(baseInput);
    expect(parsed.status).toBe("DRAFT");
    expect(parsed.locale).toBe("en");
    expect(parsed.noindex).toBe(false);
    expect(parsed.categoryIds).toEqual([]);
    expect(parsed.tagIds).toEqual([]);
  });

  it("rejects uppercase slug", () => {
    expect(() =>
      postCreateSchema.parse({ ...baseInput, slug: "My-Post" }),
    ).toThrow();
  });

  it("rejects invalid SEO title length", () => {
    expect(() =>
      postCreateSchema.parse({ ...baseInput, seoTitle: "x".repeat(71) }),
    ).toThrow();
  });

  it("rejects javascript: canonical URL", () => {
    expect(() =>
      postCreateSchema.parse({
        ...baseInput,
        canonicalUrl: "javascript:alert(1)",
      }),
    ).toThrow();
  });

  it("rejects more than 10 categories", () => {
    const ids: string[] = [];
    for (let i = 0; i < 11; i++) ids.push("123e4567-e89b-12d3-a456-426614174000");
    expect(() =>
      postCreateSchema.parse({
        ...baseInput,
        categoryIds: ids,
      }),
    ).toThrow();
  });
});

describe("postUpdateSchema", () => {
  it("requires id and treats every other field as optional", () => {
    const parsed = postUpdateSchema.parse({
      id: "123e4567-e89b-12d3-a456-426614174000",
      title: "Renamed",
    });
    expect(parsed.id).toBeDefined();
    expect(parsed.title).toBe("Renamed");
    expect(parsed.status).toBeUndefined();
  });

  it("rejects malformed id", () => {
    expect(() =>
      postUpdateSchema.parse({ id: "not-a-uuid", title: "x" }),
    ).toThrow();
  });
});

describe("canTransitionPost", () => {
  it("allows DRAFT -> PUBLISHED and back", () => {
    expect(canTransitionPost("DRAFT", "PUBLISHED")).toBe(true);
    expect(canTransitionPost("PUBLISHED", "ARCHIVED")).toBe(true);
    expect(canTransitionPost("ARCHIVED", "DRAFT")).toBe(true);
  });

  it("forbids PUBLISHED -> DRAFT (must archive first)", () => {
    expect(canTransitionPost("PUBLISHED", "DRAFT")).toBe(false);
  });

  it("returns true for the same-state no-op", () => {
    for (const s of POST_STATUSES) expect(canTransitionPost(s, s)).toBe(true);
  });
});

describe("postListQuerySchema", () => {
  it("applies defaults", () => {
    const parsed = postListQuerySchema.parse({});
    expect(parsed.page).toBe(1);
    expect(parsed.pageSize).toBe(12);
  });

  it("caps pageSize", () => {
    expect(() => postListQuerySchema.parse({ pageSize: 51 })).toThrow();
  });

  it("ignores empty category", () => {
    const parsed = postListQuerySchema.parse({ category: "" });
    expect(parsed.category).toBeUndefined();
  });
});