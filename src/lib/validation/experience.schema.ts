import { z } from "zod";
import {
  boundedInt,
  isoDate,
  longString,
  shortString,
} from "./zod-helpers";

export const EXPERIENCE_KEYS = [
  "education",
  "support",
  "analysis",
  "growth",
  "leadership",
  "calculator",
  "engineering",
  "cto",
] as const;
export type ExperienceKey = (typeof EXPERIENCE_KEYS)[number];

export const experienceKeySchema = z.enum(EXPERIENCE_KEYS);

export const skillSchema = z.object({
  name: shortString(60),
  level: boundedInt(100).default(50),
  order: boundedInt(1000).default(0),
});
export type SkillInput = z.infer<typeof skillSchema>;

export const skillGroupSchema = z.object({
  title: shortString(120),
  key: z
    .string()
    .regex(/^[a-z0-9-]+$/, "must be lowercase letters, digits, hyphens"),
  skills: z.array(skillSchema).max(50).default([]),
});

export type SkillGroupInput = z.infer<typeof skillGroupSchema>;

export const experienceEntrySchema = z.object({
  key: experienceKeySchema,
  role: shortString(160),
  organisation: shortString(160),
  location: shortString(120).optional(),
  startDate: isoDate,
  endDate: isoDate.nullable().optional(),
  description: longString(5000).optional(),
  highlights: z.array(shortString(280)).max(20).default([]),
  skillKeys: z.array(z.string()).max(50).default([]),
  order: boundedInt(1000).default(0),
});

export type ExperienceEntryInput = z.infer<typeof experienceEntrySchema>;

export const experienceUpdateSchema = z.object({
  entries: z.array(experienceEntrySchema).max(50),
  skillGroups: z.array(skillGroupSchema).max(20),
});

export type ExperienceUpdateInput = z.infer<typeof experienceUpdateSchema>;