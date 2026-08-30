/* eslint-disable no-console */
/**
 * Prisma seed — bootstrap only.
 *
 * Policy (DATABASE.md §11):
 *   - No fake emails, phones, social links, bios or images.
 *   - Admin user is created ONLY when `ADMIN_BOOTSTRAP_PASSWORD` (and
 *     `ADMIN_EMAIL`, `ADMIN_NAME`) are explicitly provided. Default
 *     `pnpm db seed` fails closed without these vars.
 *   - `SiteSettings` singleton is created with all fields nullable; the
 *     operator fills them later via the admin UI.
 *   - Categories / Tags / Technologies / SocialLinks are never created
 *     automatically. They appear only when an admin explicitly adds
 *     them in the CMS.
 *
 * Idempotency:
 *   - Running the seed twice does NOT change any existing data.
 *   - Admin user is matched by email (citext). If a row already exists,
 *     we refuse to overwrite the password hash — operators must use the
 *     admin UI for password rotation.
 */

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { createHash, randomBytes, scryptSync } from "node:crypto";

type SeedEnv = {
  DATABASE_URL: string;
  ADMIN_EMAIL?: string;
  ADMIN_BOOTSTRAP_PASSWORD?: string;
  ADMIN_NAME?: string;
};

function readSeedEnv(): SeedEnv {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required to run the seed.");
  }
  return {
    DATABASE_URL: databaseUrl,
    ADMIN_EMAIL: process.env.ADMIN_EMAIL,
    ADMIN_BOOTSTRAP_PASSWORD: process.env.ADMIN_BOOTSTRAP_PASSWORD,
    ADMIN_NAME: process.env.ADMIN_NAME,
  };
}

/**
 * Hash a password using scrypt with a random salt. We use scrypt here
 * instead of Argon2id to avoid a native dependency in the seed (which
 * runs in CI and on operators' machines). The hash format is
 * `scrypt$N$r$p$saltB64$hashB64`, which a future password-verifier
 * service can recognize. The admin UI password rotation flow should
 * upgrade to Argon2id; this seed keeps the bootstrap operation
 * dependency-free.
 *
 * NOTE: This is a SEED-only helper. Production auth uses Argon2id —
 * see DATABASE.md §5.1.
 */
function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const N = 16384;
  const r = 8;
  const p = 1;
  const keylen = 64;
  const derived = scryptSync(password, salt, keylen, { N, r, p });
  return [
    "scrypt",
    N,
    r,
    p,
    salt.toString("base64"),
    derived.toString("base64"),
  ].join("$");
}

/**
 * Guard: refuse to run without a complete admin bootstrap triplet.
 * `ADMIN_BOOTSTRAP_PASSWORD` alone is meaningless because the email is
 * the public identifier we key on.
 */
function assertAdminBootstrap(env: SeedEnv): asserts env is SeedEnv & {
  ADMIN_EMAIL: string;
  ADMIN_BOOTSTRAP_PASSWORD: string;
  ADMIN_NAME: string;
} {
  const missing: string[] = [];
  if (!env.ADMIN_EMAIL) missing.push("ADMIN_EMAIL");
  if (!env.ADMIN_BOOTSTRAP_PASSWORD) missing.push("ADMIN_BOOTSTRAP_PASSWORD");
  if (!env.ADMIN_NAME) missing.push("ADMIN_NAME");
  if (missing.length > 0) {
    throw new Error(
      `Seed refuses to create an admin user without: ${missing.join(", ")}. ` +
        `DATABASE.md §11 requires an explicit bootstrap. Pass them via env or run without admin bootstrap.`,
    );
  }
  if (env.ADMIN_BOOTSTRAP_PASSWORD.length < 12) {
    throw new Error(
      "ADMIN_BOOTSTRAP_PASSWORD must be at least 12 characters (DATABASE.md §5.1).",
    );
  }
}

async function main(): Promise<void> {
  const env = readSeedEnv();
  const adapter = new PrismaPg({ connectionString: env.DATABASE_URL });
  const db = new PrismaClient({ adapter });

  try {
    // -----------------------------------------------------------------
    // 1) SiteSettings singleton (idempotent, all-nullable).
    // -----------------------------------------------------------------
    const existingSettings = await db.siteSettings.findUnique({
      where: { key: "SITE" },
    });
    if (!existingSettings) {
      await db.siteSettings.create({ data: { key: "SITE" } });
      console.log("seed: created SiteSettings(key='SITE') with nullable fields");
    } else {
      console.log("seed: SiteSettings(key='SITE') already exists, leaving untouched");
    }

    // -----------------------------------------------------------------
    // 2) Admin user — only when explicitly bootstrapped.
    // -----------------------------------------------------------------
    if (
      env.ADMIN_EMAIL ||
      env.ADMIN_BOOTSTRAP_PASSWORD ||
      env.ADMIN_NAME
    ) {
      assertAdminBootstrap(env);
      const email = env.ADMIN_EMAIL.toLowerCase().trim();
      const existingUser = await db.user.findUnique({ where: { email } });
      if (existingUser) {
        console.log(
          `seed: admin user with email ${email} already exists, leaving password untouched`,
        );
      } else {
        await db.user.create({
          data: {
            adminKey: "ADMIN",
            email,
            passwordHash: hashPassword(env.ADMIN_BOOTSTRAP_PASSWORD),
            name: env.ADMIN_NAME,
          },
        });
        console.log(`seed: created admin user ${email}`);
      }
    } else {
      console.log(
        "seed: ADMIN_EMAIL/ADMIN_BOOTSTRAP_PASSWORD/ADMIN_NAME not provided; skipping admin bootstrap (DATABASE.md §11)",
      );
    }

    console.log("seed: done");
  } finally {
    await db.$disconnect();
  }
}

// Run when invoked directly (tsx prisma/seed.ts); export for tests.
export { main as runSeed, hashPassword, assertAdminBootstrap, readSeedEnv };

// Auto-execute only when this is the entrypoint.
const isEntrypoint =
  typeof process !== "undefined" &&
  process.argv[1] &&
  process.argv[1].endsWith("seed.ts");

if (isEntrypoint) {
  main().catch((err: unknown) => {
    console.error("seed failed:", err);
    process.exit(1);
  });
}

// Avoid an unused-symbol lint warning on `createHash` while keeping the
// import for future use (e.g. checksum helpers).
void createHash;