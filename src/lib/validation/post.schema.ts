import { z } from "zod";
import {
  boundedInt,
  httpUrl,
  isoDateTime,
  locale,
  longString,
  optionalSlug,
  shortString,
  slug,
} from "./zod-helpers";

export const POST_STATUSES = ["DRAFT", "PUBLISHED", "ARCHIVED"] as const;
export type PostStatus = (typeof POST_STATUSES)[number];

export const postStatusSchema = z.enum(POST_STATUSES);

export const tiptapBodySchema = z.unknown();

export const postCreateSchema = z.object({
  title: shortString(200),
  slug,
  excerpt: longString(500).optional(),
  body: tiptapBodySchema,
  status: postStatusSchema.default("DRAFT"),
  locale: locale.default("en"),
  coverMediaId: z.string().uuid().optional(),
  categoryIds: z.array(z.string().uuid()).max(10).default([]),
  tagIds: z.array(z.string().uuid()).max(50).default([]),

  seoTitle: shortString(70).optional(),
  seoDescription: longString(180).optional(),
  canonicalUrl: httpUrl.optional(),
  noindex: z.boolean().default(false),

  publishedAt: isoDateTime.optional(),
  pinnedAt: isoDateTime.optional(),

  readingTimeMs: boundedInt(60 * 60 * 1000).optional(),
});

export type PostCreateInput = z.infer<typeof postCreateSchema>;

export const postUpdateSchema = postCreateSchema.partial().extend({
  id: z.string().uuid(),
});

export type PostUpdateInput = z.infer<typeof postUpdateSchema>;

export const postStatusTransitions: Record<
  PostStatus,
  ReadonlyArray<PostStatus>
> = {
  DRAFT: ["PUBLISHED", "ARCHIVED"],
  PUBLISHED: ["ARCHIVED"],
  ARCHIVED: ["DRAFT", "PUBLISHED"],
};

export function canTransitionPost(from: PostStatus, to: PostStatus): boolean {
  if (from === to) return true;
  return postStatusTransitions[from].includes(to);
}

export const postListQuerySchema = z.object({
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(50).default(12),
  category: optionalSlug,
  tag: optionalSlug,
  q: z.string().max(200).optional(),
});

export type PostListQuery = z.infer<typeof postListQuerySchema>;