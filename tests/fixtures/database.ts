import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

import { getServerEnv } from "@/lib/env/server";

/**
 * Integration-test database fixture.
 *
 * Tests that need a database call `getTestDb()` once and reuse the
 * singleton across the suite. `truncateAll()` wipes every table in
 * dependency order between cases so each test starts from a clean
 * schema without paying the migration cost.
 *
 * Use `TEST_DATABASE_URL` if the test DB differs from `DATABASE_URL`
 * (CI matrix).
 */

let prisma: PrismaClient | undefined;

export function getTestDb(): PrismaClient {
  if (!prisma) {
    const url = process.env.TEST_DATABASE_URL ?? getServerEnv().DATABASE_URL;
    const adapter = new PrismaPg({ connectionString: url });
    prisma = new PrismaClient({ adapter });
  }
  return prisma;
}

export async function disconnectTestDb(): Promise<void> {
  if (prisma) {
    await prisma.$disconnect();
    prisma = undefined;
  }
}

const TRUNCATE_ORDER = [
  "revalidation_jobs",
  "social_links",
  "site_settings",
  "analytics_events",
  "media_usages",
  "project_links",
  "project_media",
  "project_technologies",
  "skills",
  "skill_groups",
  "experiences",
  "contact_messages",
  "post_tags",
  "tags",
  "categories",
  "projects",
  "technologies",
  "posts",
  "media",
  "users",
] as const;

export async function truncateAll(): Promise<void> {
  const db = getTestDb();
  await db.$executeRawUnsafe(
    `TRUNCATE TABLE ${TRUNCATE_ORDER.map((t) => `"${t}"`).join(", ")} RESTART IDENTITY CASCADE`,
  );
}

export async function seedAdminUser(
  db: PrismaClient,
): Promise<{ id: string }> {
  return db.user.create({
    data: {
      email: "admin@example.com",
      passwordHash: "$argon2id$dummyhashfortests",
      name: "Test Admin",
    },
    select: { id: true },
  });
}

export async function seedSiteSettingsSingleton(
  db: PrismaClient,
  overrides: Partial<{ siteName: string }> = {},
): Promise<void> {
  await db.siteSettings.upsert({
    where: { key: "SITE" },
    update: {},
    create: {
      key: "SITE",
      siteName: overrides.siteName ?? null,
    },
  });
}

export async function seedMedia(
  db: PrismaClient,
  overrides: Partial<{
    storageKey: string;
    url: string;
    fileName: string;
    mimeType: string;
  }> = {},
): Promise<{ id: string }> {
  return db.media.create({
    data: {
      storageKey:
        overrides.storageKey ?? `key-${Math.random().toString(36).slice(2)}`,
      url: overrides.url ?? "https://cdn.example.com/test.png",
      kind: "IMAGE",
      mimeType: overrides.mimeType ?? "image/png",
      fileName: overrides.fileName ?? "test.png",
      sizeBytes: BigInt(1024),
    },
    select: { id: true },
  });
}