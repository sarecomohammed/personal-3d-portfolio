import { z } from "zod";
import {
  boundedInt,
  hexColor,
  httpUrl,
  isoDateTime,
  longString,
  optionalSlug,
  shortString,
  slug,
} from "./zod-helpers";

export const PROJECT_STATUSES = [
  "DRAFT",
  "PUBLISHED",
  "ARCHIVED",
  "WIP",
] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const projectStatusSchema = z.enum(PROJECT_STATUSES);

export const projectTechSchema = z.object({
  name: shortString(60),
  iconKey: shortString(60).optional(),
  url: httpUrl.optional(),
  order: boundedInt(1000).default(0),
});
export type ProjectTechInput = z.infer<typeof projectTechSchema>;

export const projectCreateSchema = z.object({
  title: shortString(200),
  slug,
  tagline: shortString(200).optional(),
  description: longString(5000).optional(),
  body: z.unknown(),
  status: projectStatusSchema.default("DRAFT"),

  order: boundedInt(1000).default(0),

  repoUrl: httpUrl.optional(),
  liveUrl: httpUrl.optional(),
  primaryColor: hexColor.optional(),
  accentColor: hexColor.optional(),

  coverMediaId: z.string().uuid().optional(),
  galleryMediaIds: z.array(z.string().uuid()).max(20).default([]),

  technologies: z.array(projectTechSchema).max(50).default([]),

  publishedAt: isoDateTime.optional(),
  featuredAt: isoDateTime.optional(),
});

export type ProjectCreateInput = z.infer<typeof projectCreateSchema>;

export const projectUpdateSchema = projectCreateSchema.partial().extend({
  id: z.string().uuid(),
});
export type ProjectUpdateInput = z.infer<typeof projectUpdateSchema>;

export const projectListQuerySchema = z.object({
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(50).default(12),
  tag: optionalSlug,
});
export type ProjectListQuery = z.infer<typeof projectListQuerySchema>;