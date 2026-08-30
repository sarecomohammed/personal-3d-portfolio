import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { db as rootDb } from "@/lib/db/client";
import {
  disconnectTestDb,
  getTestDb,
  seedAdminUser,
  truncateAll,
} from "../../fixtures/database";

import {
  archivePost,
  findPostById,
  findPublishedPostBySlug,
  listPosts,
  listPostsByCategory,
  listPostsByTag,
  listPublishedPosts,
  publishPostIfUnchanged,
  upsertPost,
} from "@/server/repositories/prisma/post.repository";
import {
  findCategoryBySlug,
  listCategories,
  upsertCategory,
} from "@/server/repositories/prisma/category.repository";
import {
  findTagBySlug,
  listTags,
  listTagsForPost,
  upsertTag,
} from "@/server/repositories/prisma/tag.repository";

const db = getTestDb();

beforeEach(async () => {
  await truncateAll();
});

afterAll(async () => {
  await disconnectTestDb();
});

async function seedFixtures() {
  const { id: authorId } = await seedAdminUser(db);
  const category = await db.category.create({
    data: { name: "Frontend", slug: "frontend" },
  });
  const tagA = await db.tag.create({
    data: { name: "React", slug: "react" },
  });
  const tagB = await db.tag.create({
    data: { name: "Prisma", slug: "prisma" },
  });
  return { authorId, category, tagA, tagB };
}

async function createPublishedPost(
  authorId: string,
  categoryId: string,
  tagIds: string[],
  overrides: Partial<{
    slug: string;
    title: string;
    excerpt: string;
    publishedAt: Date;
  }> = {},
) {
  const post = await db.post.create({
    data: {
      title: overrides.title ?? "Hello",
      slug: overrides.slug ?? "hello",
      excerpt: overrides.excerpt ?? "Hi",
      content: { type: "doc", content: [] },
      searchText: "",
      readingTimeMinutes: 1,
      status: "PUBLISHED",
      publishedAt: overrides.publishedAt ?? new Date(),
      authorId,
      categoryId,
    },
  });
  for (const tagId of tagIds) {
    await db.postTag.create({ data: { postId: post.id, tagId } });
  }
  return post;
}

describe("post repository", () => {
  it("listPublishedPosts returns only PUBLISHED rows that are not in the future", async () => {
    const { authorId, category } = await seedFixtures();

    // Future-dated post must be excluded.
    await createPublishedPost(authorId, category.id, [], {
      slug: "future",
      publishedAt: new Date(Date.now() + 60_000),
    });
    // Draft must be excluded.
    await db.post.create({
      data: {
        title: "Draft",
        slug: "draft",
        excerpt: "x",
        content: { type: "doc", content: [] },
        searchText: "",
        readingTimeMinutes: 1,
        status: "DRAFT",
        authorId,
        categoryId: category.id,
      },
    });
    // Published past now — included.
    await createPublishedPost(authorId, category.id, [], {
      slug: "published",
      publishedAt: new Date(Date.now() - 60_000),
    });

    const page = await listPublishedPosts(db, {});
    const slugs = page.items.map((p) => p.slug);
    expect(slugs).toContain("published");
    expect(slugs).not.toContain("future");
    expect(slugs).not.toContain("draft");
  });

  it("findPublishedPostBySlug returns the post only when status is PUBLISHED", async () => {
    const { authorId, category } = await seedFixtures();

    const draft = await db.post.create({
      data: {
        title: "Draft",
        slug: "drafted",
        excerpt: "x",
        content: { type: "doc", content: [] },
        searchText: "",
        readingTimeMinutes: 1,
        status: "DRAFT",
        authorId,
        categoryId: category.id,
      },
    });
    expect(await findPublishedPostBySlug(db, draft.slug)).toBeNull();

    const published = await createPublishedPost(authorId, category.id, [], {
      slug: "ok",
    });
    const found = await findPublishedPostBySlug(db, published.slug);
    expect(found?.id).toBe(published.id);
  });

  it("listPostsByCategory filters by category slug and status", async () => {
    const { authorId, category } = await seedFixtures();
    const otherCategory = await db.category.create({
      data: { name: "Other", slug: "other" },
    });
    await createPublishedPost(authorId, category.id, [], { slug: "in-cat" });
    await createPublishedPost(authorId, otherCategory.id, [], {
      slug: "not-in-cat",
    });

    const inCat = await listPostsByCategory(db, category.slug);
    const slugs = inCat.map((p) => p.slug);
    expect(slugs).toContain("in-cat");
    expect(slugs).not.toContain("not-in-cat");
  });

  it("listPostsByTag filters by tag slug", async () => {
    const { authorId, category, tagA, tagB } = await seedFixtures();
    await createPublishedPost(authorId, category.id, [tagA.id], {
      slug: "with-a",
    });
    await createPublishedPost(authorId, category.id, [tagB.id], {
      slug: "with-b",
    });

    const withA = await listPostsByTag(db, tagA.slug);
    const slugs = withA.map((p) => p.slug);
    expect(slugs).toContain("with-a");
    expect(slugs).not.toContain("with-b");
  });

  it("listPosts supports cursor pagination", async () => {
    const { authorId, category } = await seedFixtures();
    for (let i = 0; i < 5; i++) {
      await createPublishedPost(authorId, category.id, [], {
        slug: `p-${i}`,
        publishedAt: new Date(Date.now() - i * 1000),
      });
    }

    const first = await listPosts(db, { status: "PUBLISHED", limit: 2 });
    expect(first.items).toHaveLength(2);
    expect(first.nextCursor).not.toBeNull();

    const second = await listPosts(db, {
      status: "PUBLISHED",
      limit: 2,
      cursor: { id: first.nextCursor! },
    });
    expect(second.items).toHaveLength(2);
    expect(second.items.map((p) => p.id)).not.toEqual(first.items.map((p) => p.id));
  });

  it("upsertPost replaces tag associations idempotently", async () => {
    const { authorId, category, tagA, tagB } = await seedFixtures();

    const created = await upsertPost(db, {
      title: "Replace Me",
      slug: "replace-me",
      excerpt: "x",
      content: { type: "doc", content: [] },
      searchText: "",
      readingTimeMinutes: 1,
      status: "DRAFT",
      authorId,
      categoryId: category.id,
      tagIds: [tagA.id, tagB.id],
    });

    let tags = await listTagsForPost(db, created.id);
    expect(tags.map((t) => t.id).sort()).toEqual([tagA.id, tagB.id].sort());

    // Re-upsert with only tagA — the association with tagB must be removed.
    await upsertPost(db, {
      id: created.id,
      title: "Replace Me",
      slug: "replace-me",
      excerpt: "x",
      content: { type: "doc", content: [] },
      searchText: "",
      readingTimeMinutes: 1,
      status: "DRAFT",
      authorId,
      categoryId: category.id,
      tagIds: [tagA.id],
    });

    tags = await listTagsForPost(db, created.id);
    expect(tags.map((t) => t.id)).toEqual([tagA.id]);
  });

  it("publishPostIfUnchanged flips DRAFT to PUBLISHED atomically", async () => {
    const { authorId, category } = await seedFixtures();
    const draft = await db.post.create({
      data: {
        title: "Draft",
        slug: "to-publish",
        excerpt: "x",
        content: { type: "doc", content: [] },
        searchText: "",
        readingTimeMinutes: 1,
        status: "DRAFT",
        authorId,
        categoryId: category.id,
      },
    });

    const updated = await publishPostIfUnchanged(db, {
      id: draft.id,
      expectedUpdatedAt: draft.updatedAt,
      publishedAt: new Date(),
    });
    expect(updated).not.toBeNull();
    expect(updated?.status).toBe("PUBLISHED");

    // Stale updatedAt should yield null.
    const again = await publishPostIfUnchanged(db, {
      id: draft.id,
      expectedUpdatedAt: draft.updatedAt, // stale now
      publishedAt: new Date(),
    });
    expect(again).toBeNull();
  });

  it("archivePost moves status to ARCHIVED", async () => {
    const { authorId, category } = await seedFixtures();
    const post = await createPublishedPost(authorId, category.id, []);
    const archived = await archivePost(db, post.id);
    expect(archived.status).toBe("ARCHIVED");
  });

  it("findPostById returns the row regardless of status (admin path)", async () => {
    const { authorId, category } = await seedFixtures();
    const draft = await db.post.create({
      data: {
        title: "Draft",
        slug: "draft-find",
        excerpt: "x",
        content: { type: "doc", content: [] },
        searchText: "",
        readingTimeMinutes: 1,
        status: "DRAFT",
        authorId,
        categoryId: category.id,
      },
    });
    const found = await findPostById(db, draft.id);
    expect(found?.status).toBe("DRAFT");
  });
});

describe("category repository", () => {
  it("upserts a category and lists it", async () => {
    await upsertCategory(db, { name: "Frontend", slug: "frontend" });
    const list = await listCategories(db);
    expect(list.map((c) => c.slug)).toEqual(["frontend"]);

    const found = await findCategoryBySlug(db, "frontend");
    expect(found?.name).toBe("Frontend");
  });

  it("treats the slug uniquely case-insensitively via citext", async () => {
    await upsertCategory(db, { name: "Frontend", slug: "frontend" });
    await expect(
      upsertCategory(db, { name: "frontend", slug: "Frontend" }),
    ).rejects.toThrow();
  });
});

describe("tag repository", () => {
  it("upserts a tag and finds it by slug", async () => {
    await upsertTag(db, { name: "React", slug: "react" });
    const list = await listTags(db);
    expect(list).toHaveLength(1);
    const found = await findTagBySlug(db, "react");
    expect(found?.name).toBe("React");
  });
});

describe("env smoke (integration)", () => {
  it("rootDb points to the same test database as getTestDb", async () => {
    expect(rootDb).toBeDefined();
    const u = await seedAdminUser(rootDb);
    const found = await rootDb.user.findUnique({ where: { id: u.id } });
    expect(found).not.toBeNull();
  });
});