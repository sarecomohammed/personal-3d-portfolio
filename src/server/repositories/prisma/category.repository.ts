import type { Category, Prisma } from "@prisma/client";

import type { PrismaTx } from "@/server/repositories/prisma/_shared";

/**
 * Category repository.
 */

export const CATEGORY_PUBLIC_SELECT = {
  id: true,
  name: true,
  slug: true,
  description: true,
} satisfies Prisma.CategorySelect;

export type CategoryPublic = Prisma.CategoryGetPayload<{
  select: typeof CATEGORY_PUBLIC_SELECT;
}>;

export async function findCategoryBySlug(
  db: PrismaTx,
  slug: string,
): Promise<CategoryPublic | null> {
  return db.category.findUnique({
    where: { slug },
    select: CATEGORY_PUBLIC_SELECT,
  });
}

export async function findCategoryById(
  db: PrismaTx,
  id: string,
): Promise<Category | null> {
  return db.category.findUnique({ where: { id } });
}

export async function listCategories(
  db: PrismaTx,
): Promise<CategoryPublic[]> {
  return db.category.findMany({
    select: CATEGORY_PUBLIC_SELECT,
    orderBy: { name: "asc" },
  });
}

export type UpsertCategoryInput = {
  id?: string;
  name: string;
  slug: string;
  description?: string | null;
};

export async function upsertCategory(
  db: PrismaTx,
  input: UpsertCategoryInput,
): Promise<Category> {
  if (input.id) {
    return db.category.update({
      where: { id: input.id },
      data: {
        name: input.name,
        slug: input.slug,
        description: input.description ?? null,
      },
    });
  }
  return db.category.create({
    data: {
      name: input.name,
      slug: input.slug,
      description: input.description ?? null,
    },
  });
}

export async function deleteCategory(db: PrismaTx, id: string): Promise<void> {
  await db.category.delete({ where: { id } });
}

export const categoryRepository = {
  findCategoryBySlug,
  findCategoryById,
  listCategories,
  upsertCategory,
  deleteCategory,
};

export type CategoryRepository = typeof categoryRepository;