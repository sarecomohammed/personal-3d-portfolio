import { afterAll, beforeEach, describe, expect, it } from "vitest";

import {
  disconnectTestDb,
  getTestDb,
  seedAdminUser,
  truncateAll,
} from "../../fixtures/database";

/**
 * Smoke integration test — runs against the local PostgreSQL test
 * database. Validates the schema is correctly applied and the
 * repository helpers can read/write the core content tables.
 *
 * Requires DATABASE_URL (or TEST_DATABASE_URL) pointing at a database
 * that has had `prisma migrate deploy` applied.
 */

const db = getTestDb();

beforeEach(async () => {
  await truncateAll();
});

afterAll(async () => {
  await disconnectTestDb();
});

describe("schema integrity (integration)", () => {
  it("creates and reads back an admin user", async () => {
    const { id } = await seedAdminUser(db);
    const found = await db.user.findUnique({ where: { id } });
    expect(found).not.toBeNull();
    expect(found?.email).toBe("admin@example.com");
    expect(found?.adminKey).toBe("ADMIN");
  });

  it("enforces users_single_admin via a second admin row attempt", async () => {
    // Note: this relies on the application's own invariant (a service
    // would never create a second admin), not on a DB CHECK, because the
    // CHECK is on `adminKey='ADMIN'`. Adding a second admin row with
    // the same adminKey would fail the unique constraint, not the CHECK.
    await seedAdminUser(db);
    await expect(
      db.user.create({
        data: {
          adminKey: "ADMIN",
          email: "other@example.com",
          passwordHash: "x",
          name: "Other",
        },
      }),
    ).rejects.toThrow();
  });

  it("round-trips a Post with full content", async () => {
    const { id: authorId } = await seedAdminUser(db);
    const post = await db.post.create({
      data: {
        title: "Hello",
        slug: "hello",
        excerpt: "Hi",
        content: { type: "doc", content: [] },
        searchText: "hello",
        readingTimeMinutes: 1,
        authorId,
        status: "DRAFT",
      },
    });
    expect(post.id).toMatch(/^[0-9a-f-]{36}$/);
    const found = await db.post.findUnique({ where: { id: post.id } });
    expect(found?.slug).toBe("hello");
  });

  it("rejects a PUBLISHED post without publishedAt", async () => {
    const { id: authorId } = await seedAdminUser(db);
    await expect(
      db.post.create({
        data: {
          title: "Bad",
          slug: "bad",
          excerpt: "no date",
          content: { type: "doc", content: [] },
          searchText: "",
          readingTimeMinutes: 1,
          authorId,
          status: "PUBLISHED",
        },
      }),
    ).rejects.toThrow(/posts_published_has_date/);
  });

  it("rejects a malformed slug on insert", async () => {
    const { id: authorId } = await seedAdminUser(db);
    await expect(
      db.post.create({
        data: {
          title: "Bad slug",
          slug: "Bad Slug",
          excerpt: "x",
          content: { type: "doc", content: [] },
          searchText: "",
          readingTimeMinutes: 1,
          authorId,
          status: "DRAFT",
        },
      }),
    ).rejects.toThrow(/posts_slug_format/);
  });

  it("rejects a Project sortOrder below zero", async () => {
    await expect(
      db.project.create({
        data: {
          title: "x",
          slug: "x",
          shortDescription: "x",
          status: "DRAFT",
          sortOrder: -1,
        },
      }),
    ).rejects.toThrow(/projects_sort_nonnegative/);
  });

  it("rejects an Experience with isCurrent=true and an endYear", async () => {
    await expect(
      db.experience.create({
        data: {
          experienceKey: "EDUCATION",
          title: "x",
          summary: "x",
          content: { type: "doc", content: [] },
          sortOrder: 1,
          isCurrent: true,
          endYear: 2030,
        },
      }),
    ).rejects.toThrow(/experiences_current_has_no_end/);
  });

  it("rejects an AnalyticsEvent with malformed sessionIdHash", async () => {
    await expect(
      db.analyticsEvent.create({
        data: {
          eventType: "PAGE_VIEW",
          sessionIdHash: "not-a-hash",
          path: "/x",
        },
      }),
    ).rejects.toThrow(/analytics_hash_format/);
  });

  it("rejects an AnalyticsEvent path that does not start with /", async () => {
    await expect(
      db.analyticsEvent.create({
        data: {
          eventType: "PAGE_VIEW",
          sessionIdHash: "a".repeat(64),
          path: "no-leading-slash",
        },
      }),
    ).rejects.toThrow(/analytics_path_internal/);
  });

  it("inserts a SiteSettings singleton with key='SITE'", async () => {
    await db.siteSettings.create({ data: { key: "SITE" } });
    const found = await db.siteSettings.findUnique({ where: { key: "SITE" } });
    expect(found?.key).toBe("SITE");
  });

  it("rejects a second SiteSettings with key != 'SITE'", async () => {
    await db.siteSettings.create({ data: { key: "SITE" } });
    await expect(
      db.siteSettings.create({ data: { key: "OTHER" } }),
    ).rejects.toThrow();
  });
});

describe("search_vector trigger (integration)", () => {
  it("populates the tsvector column on insert", async () => {
    const { id: authorId } = await seedAdminUser(db);
    await db.post.create({
      data: {
        title: "Operations Spine",
        slug: "operations-spine",
        excerpt: "intro excerpt",
        content: { type: "doc", content: [] },
        searchText: "spine chapters journey",
        readingTimeMinutes: 1,
        authorId,
        status: "DRAFT",
      },
    });

    const rows = await db.$queryRaw<{ slug: string; vector: string }[]>`
      SELECT "slug", "search_vector"::text AS vector FROM "posts"
    `;
    expect(rows).toHaveLength(1);
    expect(rows[0]?.vector).toContain("operations");
    expect(rows[0]?.vector).toContain("intro");
    expect(rows[0]?.vector).toContain("spine");
  });
});