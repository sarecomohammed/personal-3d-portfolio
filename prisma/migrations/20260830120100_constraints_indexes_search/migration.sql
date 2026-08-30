-- =========================================================================
-- 20260830120100_constraints_indexes_search
--
-- Adds:
--   1. CHECK constraints not expressible in Prisma schema (citext slugs,
--      jsonb shape, status/date alignment, media dimensions, etc.).
--   2. Partial indexes for hot query paths (public listings, unread inbox,
--      pending-delete media, revalidation backlog).
--   3. GIN index on posts.search_vector and a BEFORE INSERT/UPDATE trigger
--      that keeps the tsvector in sync with title/excerpt/search_text.
--      The language config used in the trigger is a placeholder for the
--      runtime launch language — change to 'arabic' or keep 'simple' /
--      'english' after the launch language is approved (DATABASE.md §6).
-- =========================================================================

-- -------------------------------------------------------------------------
-- CHECK constraints
-- -------------------------------------------------------------------------

ALTER TABLE "users"
  ADD CONSTRAINT "users_single_admin" CHECK ("adminKey" = 'ADMIN'),
  ADD CONSTRAINT "users_token_version_positive" CHECK ("tokenVersion" >= 1);

ALTER TABLE "site_settings"
  ADD CONSTRAINT "site_settings_singleton" CHECK ("key" = 'SITE');

ALTER TABLE "posts"
  ADD CONSTRAINT "posts_slug_format"
    CHECK ("slug"::text ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' AND length("slug"::text) <= 120),
  ADD CONSTRAINT "posts_reading_time_positive" CHECK ("readingTimeMinutes" >= 1),
  ADD CONSTRAINT "posts_content_object" CHECK (jsonb_typeof("content") = 'object'),
  ADD CONSTRAINT "posts_published_has_date"
    CHECK ("status" <> 'PUBLISHED' OR "publishedAt" IS NOT NULL);

ALTER TABLE "categories"
  ADD CONSTRAINT "categories_slug_format"
    CHECK ("slug"::text ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' AND length("slug"::text) <= 120);
ALTER TABLE "tags"
  ADD CONSTRAINT "tags_slug_format"
    CHECK ("slug"::text ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' AND length("slug"::text) <= 120);
ALTER TABLE "technologies"
  ADD CONSTRAINT "technologies_slug_format"
    CHECK ("slug"::text ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' AND length("slug"::text) <= 120);

ALTER TABLE "projects"
  ADD CONSTRAINT "projects_slug_format"
    CHECK ("slug"::text ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' AND length("slug"::text) <= 120),
  ADD CONSTRAINT "projects_published_has_date"
    CHECK ("status" <> 'PUBLISHED' OR "publishedAt" IS NOT NULL),
  ADD CONSTRAINT "projects_sort_nonnegative" CHECK ("sortOrder" >= 0);

ALTER TABLE "experiences"
  ADD CONSTRAINT "experiences_months_valid" CHECK (
    ("startMonth" IS NULL OR "startMonth" BETWEEN 1 AND 12) AND
    ("endMonth" IS NULL OR "endMonth" BETWEEN 1 AND 12)
  ),
  ADD CONSTRAINT "experiences_month_requires_year" CHECK (
    ("startMonth" IS NULL OR "startYear" IS NOT NULL) AND
    ("endMonth" IS NULL OR "endYear" IS NOT NULL)
  ),
  ADD CONSTRAINT "experiences_current_has_no_end" CHECK (
    NOT "isCurrent" OR ("endYear" IS NULL AND "endMonth" IS NULL)
  ),
  ADD CONSTRAINT "experiences_content_object" CHECK (jsonb_typeof("content") = 'object'),
  ADD CONSTRAINT "experiences_sort_nonnegative" CHECK ("sortOrder" >= 0);

ALTER TABLE "skill_groups"
  ADD CONSTRAINT "skill_groups_slug_format"
    CHECK ("slug"::text ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' AND length("slug"::text) <= 120),
  ADD CONSTRAINT "skill_groups_sort_nonnegative" CHECK ("sortOrder" >= 0);
ALTER TABLE "skills"
  ADD CONSTRAINT "skills_sort_nonnegative" CHECK ("sortOrder" >= 0);

ALTER TABLE "contact_messages"
  ADD CONSTRAINT "contact_attempts_nonnegative" CHECK ("notificationAttempts" >= 0),
  ADD CONSTRAINT "contact_read_state_consistent" CHECK (
    ("status" <> 'READ' OR "readAt" IS NOT NULL) AND
    ("status" <> 'ARCHIVED' OR "archivedAt" IS NOT NULL)
  );

ALTER TABLE "media"
  ADD CONSTRAINT "media_size_positive" CHECK ("sizeBytes" > 0),
  ADD CONSTRAINT "media_dimensions_valid" CHECK (
    ("width" IS NULL OR "width" > 0) AND
    ("height" IS NULL OR "height" > 0) AND
    ("durationMs" IS NULL OR "durationMs" >= 0)
  ),
  ADD CONSTRAINT "media_checksum_format" CHECK (
    "checksumSha256" IS NULL OR "checksumSha256" ~ '^[0-9a-f]{64}$'
  );

ALTER TABLE "analytics_events"
  ADD CONSTRAINT "analytics_hash_format" CHECK ("sessionIdHash" ~ '^[0-9a-f]{64}$'),
  ADD CONSTRAINT "analytics_path_internal" CHECK ("path" LIKE '/%');

ALTER TABLE "project_technologies"
  ADD CONSTRAINT "project_technologies_sort_nonnegative" CHECK ("sortOrder" >= 0);
ALTER TABLE "social_links"
  ADD CONSTRAINT "social_links_sort_nonnegative" CHECK ("sortOrder" >= 0),
  ADD CONSTRAINT "social_links_url_nonempty" CHECK (length(trim("url")) > 0);
ALTER TABLE "revalidation_jobs"
  ADD CONSTRAINT "revalidation_attempts_nonnegative" CHECK ("attempts" >= 0);

-- -------------------------------------------------------------------------
-- Partial indexes
-- -------------------------------------------------------------------------

CREATE INDEX "posts_public_listing_idx"
  ON "posts" ("publishedAt" DESC)
  WHERE "status" = 'PUBLISHED';

CREATE INDEX "projects_public_listing_idx"
  ON "projects" ("sortOrder", "publishedAt" DESC)
  WHERE "status" = 'PUBLISHED';

CREATE INDEX "contact_unread_idx"
  ON "contact_messages" ("createdAt" DESC)
  WHERE "status" = 'UNREAD';

CREATE INDEX "media_pending_delete_idx"
  ON "media" ("deleteAfter")
  WHERE "state" = 'PENDING_DELETE';

CREATE INDEX "revalidation_pending_idx"
  ON "revalidation_jobs" ("availableAt", "createdAt")
  WHERE "status" IN ('PENDING', 'FAILED');

-- -------------------------------------------------------------------------
-- Full-text search (post blog)
-- -------------------------------------------------------------------------
-- Language config: keep as 'simple' so the trigger does not crash on text
-- that is not yet final; switch to the launch language once approved.

CREATE INDEX "posts_search_vector_gin"
  ON "posts" USING GIN ("search_vector");

CREATE OR REPLACE FUNCTION posts_search_vector_update()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW."search_vector" :=
    setweight(to_tsvector('simple', coalesce(NEW."title", '')), 'A') ||
    setweight(to_tsvector('simple', coalesce(NEW."excerpt", '')), 'B') ||
    setweight(to_tsvector('simple', coalesce(NEW."search_text", '')), 'C');
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS posts_search_vector_trigger ON "posts";
CREATE TRIGGER posts_search_vector_trigger
  BEFORE INSERT OR UPDATE OF "title", "excerpt", "search_text"
  ON "posts"
  FOR EACH ROW
  EXECUTE FUNCTION posts_search_vector_update();