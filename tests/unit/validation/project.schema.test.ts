import { describe, expect, it } from "vitest";
import {
  projectCreateSchema,
  projectListQuerySchema,
  projectStatusSchema,
  projectUpdateSchema,
} from "@/lib/validation/project.schema";

const baseInput = {
  title: "Calculator",
  slug: "calculator",
  body: { type: "doc", content: [] },
};

describe("projectStatusSchema", () => {
  it("accepts the documented statuses", () => {
    expect(projectStatusSchema.parse("DRAFT")).toBe("DRAFT");
    expect(projectStatusSchema.parse("WIP")).toBe("WIP");
  });
  it("rejects unknown statuses", () => {
    expect(() => projectStatusSchema.parse("DELETED")).toThrow();
  });
});

describe("projectCreateSchema", () => {
  it("fills sensible defaults", () => {
    const parsed = projectCreateSchema.parse(baseInput);
    expect(parsed.status).toBe("DRAFT");
    expect(parsed.order).toBe(0);
    expect(parsed.galleryMediaIds).toEqual([]);
    expect(parsed.technologies).toEqual([]);
  });

  it("rejects non-hex primaryColor", () => {
    expect(() =>
      projectCreateSchema.parse({ ...baseInput, primaryColor: "red" }),
    ).toThrow();
  });

  it("accepts a tech block", () => {
    const parsed = projectCreateSchema.parse({
      ...baseInput,
      technologies: [
        { name: "React", order: 0 },
        { name: "TypeScript", order: 1, url: "https://example.com" },
      ],
    });
    expect(parsed.technologies).toHaveLength(2);
  });

  it("caps gallery at 20 items", () => {
    const ids: string[] = [];
    for (let i = 0; i < 21; i++) ids.push("123e4567-e89b-12d3-a456-426614174000");
    expect(() =>
      projectCreateSchema.parse({
        ...baseInput,
        galleryMediaIds: ids,
      }),
    ).toThrow();
  });
});

describe("projectUpdateSchema", () => {
  it("requires id", () => {
    const parsed = projectUpdateSchema.parse({
      id: "123e4567-e89b-12d3-a456-426614174000",
      title: "renamed",
    });
    expect(parsed.id).toBeDefined();
    expect(parsed.title).toBe("renamed");
  });
});

describe("projectListQuerySchema", () => {
  it("defaults to page 1 / 12 per page", () => {
    const parsed = projectListQuerySchema.parse({});
    expect(parsed.page).toBe(1);
    expect(parsed.pageSize).toBe(12);
  });

  it("ignores empty tag", () => {
    const parsed = projectListQuerySchema.parse({ tag: "" });
    expect(parsed.tag).toBeUndefined();
  });
});