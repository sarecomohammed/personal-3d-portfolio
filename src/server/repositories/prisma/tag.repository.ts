import type { Prisma, Tag } from "@prisma/client";

import type { PrismaTx } from "@/server/repositories/prisma/_shared";

/**
 * Tag repository.
 */

export const TAG_PUBLIC_SELECT = {
  id: true,
  name: true,
  slug: true,
} satisfies Prisma.TagSelect;

export type TagPublic = Prisma.TagGetPayload<{
  select: typeof TAG_PUBLIC_SELECT;
}>;

export async function findTagBySlug(
  db: PrismaTx,
  slug: string,
): Promise<TagPublic | null> {
  return db.tag.findUnique({
    where: { slug },
    select: TAG_PUBLIC_SELECT,
  });
}

export async function findTagById(
  db: PrismaTx,
  id: string,
): Promise<Tag | null> {
  return db.tag.findUnique({ where: { id } });
}

export async function listTags(db: PrismaTx): Promise<TagPublic[]> {
  return db.tag.findMany({
    select: TAG_PUBLIC_SELECT,
    orderBy: { name: "asc" },
  });
}

export async function listTagsForPost(
  db: PrismaTx,
  postId: string,
): Promise<TagPublic[]> {
  return db.tag.findMany({
    where: { posts: { some: { postId } } },
    select: TAG_PUBLIC_SELECT,
    orderBy: { name: "asc" },
  });
}

export type UpsertTagInput = {
  id?: string;
  name: string;
  slug: string;
};

export async function upsertTag(
  db: PrismaTx,
  input: UpsertTagInput,
): Promise<Tag> {
  if (input.id) {
    return db.tag.update({
      where: { id: input.id },
      data: { name: input.name, slug: input.slug },
    });
  }
  return db.tag.create({ data: { name: input.name, slug: input.slug } });
}

export async function deleteTag(db: PrismaTx, id: string): Promise<void> {
  await db.tag.delete({ where: { id } });
}

export const tagRepository = {
  findTagBySlug,
  findTagById,
  listTags,
  listTagsForPost,
  upsertTag,
  deleteTag,
};

export type TagRepository = typeof tagRepository;