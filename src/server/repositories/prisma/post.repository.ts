import type { Post, PostStatus, Prisma } from "@prisma/client";

import type { Page, PrismaTx } from "@/server/repositories/prisma/_shared";

/**
 * Post repository — owns every read/write against the `posts` table.
 *
 * Repository rules (DATABASE.md §9):
 * - Public list fetches MUST filter `status='PUBLISHED' AND publishedAt <= now()`.
 * - Slug lookups for the public site MUST combine the slug filter with the
 *   same status/date predicates so a draft is never returned by accident.
 * - Admin-only paths can ignore the date predicate but must still pass a
 *   status filter.
 */

export const PUBLIC_POST_PROJECTION = {
  id: true,
  title: true,
  slug: true,
  excerpt: true,
  coverImageId: true,
  ogImageId: true,
  seoTitle: true,
  seoDescription: true,
  canonicalUrl: true,
  noIndex: true,
  status: true,
  featured: true,
  readingTimeMinutes: true,
  publishedAt: true,
  createdAt: true,
  updatedAt: true,
  authorId: true,
  categoryId: true,
  contentSchemaVersion: true,
} satisfies Prisma.PostSelect;

export type PublicPostSummary = Prisma.PostGetPayload<{
  select: typeof PUBLIC_POST_PROJECTION;
}>;

export const POST_WITH_FULL_CONTENT = {
  ...PUBLIC_POST_PROJECTION,
  content: true,
  searchText: true,
} satisfies Prisma.PostSelect;

export type PostWithContent = Prisma.PostGetPayload<{
  select: typeof POST_WITH_FULL_CONTENT;
}>;

export type ListPostsInput = {
  status?: PostStatus | PostStatus[];
  categoryId?: string;
  tagId?: string;
  featured?: boolean;
  cursor?: { id: string } | null;
  limit?: number;
};

export async function findPublishedPostBySlug(
  db: PrismaTx,
  slug: string,
): Promise<PostWithContent | null> {
  return db.post.findFirst({
    where: {
      slug,
      status: "PUBLISHED",
      publishedAt: { lte: new Date() },
    },
    select: POST_WITH_FULL_CONTENT,
  });
}

export async function findPostById(
  db: PrismaTx,
  id: string,
): Promise<PostWithContent | null> {
  return db.post.findUnique({
    where: { id },
    select: POST_WITH_FULL_CONTENT,
  });
}

export async function listPublishedPosts(
  db: PrismaTx,
  input: Omit<ListPostsInput, "status"> & { status?: undefined },
): Promise<Page<PublicPostSummary>> {
  return listPosts(db, { ...input, status: "PUBLISHED" });
}

export async function listPosts(
  db: PrismaTx,
  input: ListPostsInput,
): Promise<Page<PublicPostSummary>> {
  const limit = Math.min(Math.max(input.limit ?? 20, 1), 100);

  const where: Prisma.PostWhereInput = {
    ...(input.status
      ? Array.isArray(input.status)
        ? { status: { in: input.status } }
        : { status: input.status }
      : {}),
    ...(input.categoryId ? { categoryId: input.categoryId } : {}),
    ...(input.featured !== undefined ? { featured: input.featured } : {}),
    ...(input.tagId ? { tags: { some: { tagId: input.tagId } } } : {}),
  };

  // Public listings always restrict to published-past-now.
  if (input.status === "PUBLISHED" || input.status === undefined) {
    where.publishedAt = { lte: new Date() };
  }

  const items = await db.post.findMany({
    where,
    select: PUBLIC_POST_PROJECTION,
    orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
    take: limit + 1,
    ...(input.cursor ? { cursor: { id: input.cursor.id }, skip: 1 } : {}),
  });

  const hasMore = items.length > limit;
  const trimmed = hasMore ? items.slice(0, limit) : items;
  const last = trimmed.at(-1);

  return {
    items: trimmed,
    nextCursor: hasMore && last?.id ? last.id : null,
  };
}

export async function listPostsByCategory(
  db: PrismaTx,
  categorySlug: string,
  limit = 20,
): Promise<PublicPostSummary[]> {
  return db.post.findMany({
    where: {
      status: "PUBLISHED",
      publishedAt: { lte: new Date() },
      category: { slug: categorySlug },
    },
    select: PUBLIC_POST_PROJECTION,
    orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
    take: Math.min(Math.max(limit, 1), 100),
  });
}

export async function listPostsByTag(
  db: PrismaTx,
  tagSlug: string,
  limit = 20,
): Promise<PublicPostSummary[]> {
  return db.post.findMany({
    where: {
      status: "PUBLISHED",
      publishedAt: { lte: new Date() },
      tags: { some: { tag: { slug: tagSlug } } },
    },
    select: PUBLIC_POST_PROJECTION,
    orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
    take: Math.min(Math.max(limit, 1), 100),
  });
}

export type UpsertPostInput = {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  content: Prisma.InputJsonValue;
  searchText: string;
  status: PostStatus;
  featured?: boolean;
  readingTimeMinutes: number;
  contentSchemaVersion?: number;
  seoTitle?: string | null;
  seoDescription?: string | null;
  canonicalUrl?: string | null;
  noIndex?: boolean;
  publishedAt?: Date | null;
  authorId: string;
  categoryId?: string | null;
  coverImageId?: string | null;
  ogImageId?: string | null;
  tagIds?: readonly string[];
};

export async function upsertPost(
  db: PrismaTx,
  input: UpsertPostInput,
): Promise<Post> {
  const { tagIds, ...data } = input;
  return db.$transaction(async (tx) => {
    const post = data.id
      ? await tx.post.update({
          where: { id: data.id },
          data: {
            title: data.title,
            slug: data.slug,
            excerpt: data.excerpt,
            content: data.content,
            searchText: data.searchText,
            contentSchemaVersion: data.contentSchemaVersion ?? 1,
            status: data.status,
            featured: data.featured ?? false,
            readingTimeMinutes: data.readingTimeMinutes,
            seoTitle: data.seoTitle ?? null,
            seoDescription: data.seoDescription ?? null,
            canonicalUrl: data.canonicalUrl ?? null,
            noIndex: data.noIndex ?? false,
            publishedAt: data.publishedAt ?? null,
            authorId: data.authorId,
            categoryId: data.categoryId ?? null,
            coverImageId: data.coverImageId ?? null,
            ogImageId: data.ogImageId ?? null,
          },
        })
      : await tx.post.create({
          data: {
            title: data.title,
            slug: data.slug,
            excerpt: data.excerpt,
            content: data.content,
            searchText: data.searchText,
            contentSchemaVersion: data.contentSchemaVersion ?? 1,
            status: data.status,
            featured: data.featured ?? false,
            readingTimeMinutes: data.readingTimeMinutes,
            seoTitle: data.seoTitle ?? null,
            seoDescription: data.seoDescription ?? null,
            canonicalUrl: data.canonicalUrl ?? null,
            noIndex: data.noIndex ?? false,
            publishedAt: data.publishedAt ?? null,
            authorId: data.authorId,
            categoryId: data.categoryId ?? null,
            coverImageId: data.coverImageId ?? null,
            ogImageId: data.ogImageId ?? null,
          },
        });

    if (tagIds) {
      // Replace strategy — small N, admin-only operation, makes the
      // upsert idempotent without overloading diff math.
      await tx.postTag.deleteMany({ where: { postId: post.id } });
      if (tagIds.length > 0) {
        await tx.postTag.createMany({
          data: tagIds.map((tagId) => ({ postId: post.id, tagId })),
          skipDuplicates: true,
        });
      }
    }

    return post;
  });
}

export async function publishPostIfUnchanged(
  db: PrismaTx,
  input: {
    id: string;
    expectedUpdatedAt: Date;
    publishedAt: Date;
  },
): Promise<Post | null> {
  const result = await db.post.updateMany({
    where: { id: input.id, updatedAt: input.expectedUpdatedAt },
    data: { status: "PUBLISHED", publishedAt: input.publishedAt },
  });
  if (result.count === 0) return null;
  return db.post.findUniqueOrThrow({ where: { id: input.id } });
}

export async function archivePost(
  db: PrismaTx,
  id: string,
): Promise<Post> {
  return db.post.update({ where: { id }, data: { status: "ARCHIVED" } });
}

export async function deletePost(db: PrismaTx, id: string): Promise<void> {
  await db.post.delete({ where: { id } });
}

export const postRepository = {
  findPublishedPostBySlug,
  findPostById,
  listPublishedPosts,
  listPosts,
  listPostsByCategory,
  listPostsByTag,
  upsertPost,
  publishPostIfUnchanged,
  archivePost,
  deletePost,
};

export type PostRepository = typeof postRepository;