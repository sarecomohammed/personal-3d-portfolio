import { describe, expect, it } from "vitest";
import {
  EXPERIENCE_KEYS,
  experienceEntrySchema,
  experienceKeySchema,
  experienceUpdateSchema,
  skillGroupSchema,
  skillSchema,
} from "@/lib/validation/experience.schema";

describe("experienceKeySchema", () => {
  it("accepts the eight documented keys", () => {
    for (const k of EXPERIENCE_KEYS) {
      expect(experienceKeySchema.parse(k)).toBe(k);
    }
  });
  it("rejects unknown keys", () => {
    expect(() => experienceKeySchema.parse("intern")).toThrow();
  });
});

describe("skillSchema", () => {
  it("defaults level and order", () => {
    const parsed = skillSchema.parse({ name: "TS" });
    expect(parsed.level).toBe(50);
    expect(parsed.order).toBe(0);
  });

  it("rejects level out of range", () => {
    expect(() => skillSchema.parse({ name: "TS", level: 200 })).toThrow();
  });
});

describe("skillGroupSchema", () => {
  it("requires a lowercase slug-style key", () => {
    expect(() =>
      skillGroupSchema.parse({
        title: "Languages",
        key: "Languages",
        skills: [],
      }),
    ).toThrow();
    const parsed = skillGroupSchema.parse({
      title: "Languages",
      key: "languages",
      skills: [{ name: "TypeScript" }],
    });
    expect(parsed.skills).toHaveLength(1);
  });
});

describe("experienceEntrySchema", () => {
  it("accepts a minimal entry", () => {
    const parsed = experienceEntrySchema.parse({
      key: "education",
      role: "Student",
      organisation: "MIT",
      startDate: "2020-09-01",
    });
    expect(parsed.highlights).toEqual([]);
    expect(parsed.order).toBe(0);
  });

  it("rejects malformed startDate", () => {
    expect(() =>
      experienceEntrySchema.parse({
        key: "education",
        role: "X",
        organisation: "Y",
        startDate: "Sept 2020",
      }),
    ).toThrow();
  });

  it("caps highlights at 20", () => {
    const highlights: string[] = [];
    for (let i = 0; i < 21; i++) highlights.push("x");
    expect(() =>
      experienceEntrySchema.parse({
        key: "engineering",
        role: "X",
        organisation: "Y",
        startDate: "2020-01-01",
        highlights,
      }),
    ).toThrow();
  });
});

describe("experienceUpdateSchema", () => {
  it("accepts a full update payload", () => {
    const parsed = experienceUpdateSchema.parse({
      entries: [
        {
          key: "cto",
          role: "CTO",
          organisation: "Acme",
          startDate: "2024-01-01",
        },
      ],
      skillGroups: [
        {
          title: "Languages",
          key: "languages",
          skills: [{ name: "TypeScript" }],
        },
      ],
    });
    expect(parsed.entries).toHaveLength(1);
    expect(parsed.skillGroups).toHaveLength(1);
  });
});