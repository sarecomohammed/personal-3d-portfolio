-- Required PostgreSQL extensions (idempotent).
-- citext provides case-insensitive text used for emails and slugs.
CREATE EXTENSION IF NOT EXISTS citext;

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "PostStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "ProjectStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "ExperienceKey" AS ENUM ('education', 'support', 'analysis', 'growth', 'leadership', 'calculator', 'engineering', 'cto');

-- CreateEnum
CREATE TYPE "ContactStatus" AS ENUM ('UNREAD', 'READ', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "NotificationStatus" AS ENUM ('PENDING', 'SENT', 'FAILED');

-- CreateEnum
CREATE TYPE "MediaKind" AS ENUM ('IMAGE', 'VIDEO', 'DOCUMENT');

-- CreateEnum
CREATE TYPE "MediaState" AS ENUM ('ACTIVE', 'PENDING_DELETE', 'DELETED');

-- CreateEnum
CREATE TYPE "MediaOwnerType" AS ENUM ('POST', 'PROJECT', 'EXPERIENCE', 'SITE_SETTINGS');

-- CreateEnum
CREATE TYPE "AnalyticsEventType" AS ENUM ('PAGE_VIEW');

-- CreateEnum
CREATE TYPE "SocialPlatform" AS ENUM ('LINKEDIN', 'GITHUB', 'X', 'YOUTUBE', 'EMAIL', 'OTHER');

-- CreateEnum
CREATE TYPE "RevalidationEntityType" AS ENUM ('POST', 'PROJECT', 'CATEGORY', 'TAG', 'EXPERIENCE', 'SITE_SETTINGS', 'SOCIAL_LINK');

-- CreateEnum
CREATE TYPE "RevalidationStatus" AS ENUM ('PENDING', 'PROCESSING', 'SUCCEEDED', 'FAILED');

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "adminKey" VARCHAR(16) NOT NULL DEFAULT 'ADMIN',
    "email" CITEXT NOT NULL,
    "passwordHash" VARCHAR(255) NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "tokenVersion" INTEGER NOT NULL DEFAULT 1,
    "passwordChangedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastLoginAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "posts" (
    "id" UUID NOT NULL,
    "title" VARCHAR(180) NOT NULL,
    "slug" CITEXT NOT NULL,
    "excerpt" VARCHAR(500) NOT NULL,
    "content" JSONB NOT NULL,
    "search_text" TEXT NOT NULL DEFAULT '',
    "contentSchemaVersion" SMALLINT NOT NULL DEFAULT 1,
    "status" "PostStatus" NOT NULL DEFAULT 'DRAFT',
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "readingTimeMinutes" SMALLINT NOT NULL DEFAULT 1,
    "seoTitle" VARCHAR(70),
    "seoDescription" VARCHAR(170),
    "canonicalUrl" VARCHAR(2048),
    "noIndex" BOOLEAN NOT NULL DEFAULT false,
    "publishedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    "authorId" UUID NOT NULL,
    "categoryId" UUID,
    "coverImageId" UUID,
    "ogImageId" UUID,
    "search_vector" tsvector,

    CONSTRAINT "posts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "categories" (
    "id" UUID NOT NULL,
    "name" CITEXT NOT NULL,
    "slug" CITEXT NOT NULL,
    "description" VARCHAR(500),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tags" (
    "id" UUID NOT NULL,
    "name" CITEXT NOT NULL,
    "slug" CITEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "tags_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "post_tags" (
    "postId" UUID NOT NULL,
    "tagId" UUID NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "post_tags_pkey" PRIMARY KEY ("postId","tagId")
);

-- CreateTable
CREATE TABLE "projects" (
    "id" UUID NOT NULL,
    "title" VARCHAR(180) NOT NULL,
    "slug" CITEXT NOT NULL,
    "shortDescription" VARCHAR(500) NOT NULL,
    "problem" JSONB,
    "context" JSONB,
    "role" JSONB,
    "solution" JSONB,
    "architecture" JSONB,
    "challenges" JSONB,
    "outcome" JSONB,
    "contentSchemaVersion" SMALLINT NOT NULL DEFAULT 1,
    "status" "ProjectStatus" NOT NULL DEFAULT 'DRAFT',
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" SMALLINT NOT NULL DEFAULT 0,
    "seoTitle" VARCHAR(70),
    "seoDescription" VARCHAR(170),
    "canonicalUrl" VARCHAR(2048),
    "noIndex" BOOLEAN NOT NULL DEFAULT false,
    "publishedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    "coverImageId" UUID,
    "ogImageId" UUID,

    CONSTRAINT "projects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "technologies" (
    "id" UUID NOT NULL,
    "name" CITEXT NOT NULL,
    "slug" CITEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "technologies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_technologies" (
    "projectId" UUID NOT NULL,
    "technologyId" UUID NOT NULL,
    "sortOrder" SMALLINT NOT NULL DEFAULT 0,

    CONSTRAINT "project_technologies_pkey" PRIMARY KEY ("projectId","technologyId")
);

-- CreateTable
CREATE TABLE "project_media" (
    "id" UUID NOT NULL,
    "projectId" UUID NOT NULL,
    "mediaId" UUID NOT NULL,
    "role" VARCHAR(40) NOT NULL,
    "caption" VARCHAR(500),
    "sortOrder" SMALLINT NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "project_media_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_links" (
    "id" UUID NOT NULL,
    "projectId" UUID NOT NULL,
    "label" VARCHAR(100) NOT NULL,
    "url" VARCHAR(2048) NOT NULL,
    "kind" VARCHAR(32) NOT NULL DEFAULT 'OTHER',
    "sortOrder" SMALLINT NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "project_links_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "experiences" (
    "id" UUID NOT NULL,
    "experienceKey" "ExperienceKey" NOT NULL,
    "title" VARCHAR(160) NOT NULL,
    "organization" VARCHAR(160),
    "startYear" SMALLINT,
    "startMonth" SMALLINT,
    "endYear" SMALLINT,
    "endMonth" SMALLINT,
    "isCurrent" BOOLEAN NOT NULL DEFAULT false,
    "dateLabel" VARCHAR(80),
    "summary" VARCHAR(700) NOT NULL,
    "storyMessage" VARCHAR(700),
    "content" JSONB NOT NULL,
    "contentSchemaVersion" SMALLINT NOT NULL DEFAULT 1,
    "sortOrder" SMALLINT NOT NULL,
    "isVisible" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "experiences_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "skill_groups" (
    "id" UUID NOT NULL,
    "name" CITEXT NOT NULL,
    "slug" CITEXT NOT NULL,
    "description" VARCHAR(300),
    "sortOrder" SMALLINT NOT NULL,
    "isVisible" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "skill_groups_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "skills" (
    "id" UUID NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "description" VARCHAR(300),
    "sortOrder" SMALLINT NOT NULL DEFAULT 0,
    "isVisible" BOOLEAN NOT NULL DEFAULT true,
    "groupId" UUID NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "skills_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contact_messages" (
    "id" UUID NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "email" CITEXT NOT NULL,
    "phone" VARCHAR(40),
    "company" VARCHAR(160),
    "subject" VARCHAR(200) NOT NULL,
    "message" TEXT NOT NULL,
    "serviceInterest" VARCHAR(120),
    "status" "ContactStatus" NOT NULL DEFAULT 'UNREAD',
    "readAt" TIMESTAMPTZ(3),
    "archivedAt" TIMESTAMPTZ(3),
    "notificationStatus" "NotificationStatus" NOT NULL DEFAULT 'PENDING',
    "notificationAttempts" SMALLINT NOT NULL DEFAULT 0,
    "notificationSentAt" TIMESTAMPTZ(3),
    "notificationLastTried" TIMESTAMPTZ(3),
    "notificationNextTryAt" TIMESTAMPTZ(3),
    "notificationErrorCode" VARCHAR(80),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "contact_messages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "media" (
    "id" UUID NOT NULL,
    "storageKey" VARCHAR(1024) NOT NULL,
    "url" VARCHAR(2048) NOT NULL,
    "kind" "MediaKind" NOT NULL,
    "state" "MediaState" NOT NULL DEFAULT 'ACTIVE',
    "mimeType" VARCHAR(120) NOT NULL,
    "fileName" VARCHAR(255) NOT NULL,
    "sizeBytes" BIGINT NOT NULL,
    "checksumSha256" CHAR(64),
    "alt" VARCHAR(300),
    "width" INTEGER,
    "height" INTEGER,
    "durationMs" INTEGER,
    "metadata" JSONB,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    "deleteAfter" TIMESTAMPTZ(3),
    "deletedAt" TIMESTAMPTZ(3),

    CONSTRAINT "media_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "media_usages" (
    "id" UUID NOT NULL,
    "mediaId" UUID NOT NULL,
    "ownerType" "MediaOwnerType" NOT NULL,
    "ownerKey" VARCHAR(64) NOT NULL,
    "field" VARCHAR(80) NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "media_usages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "analytics_events" (
    "id" UUID NOT NULL,
    "eventType" "AnalyticsEventType" NOT NULL DEFAULT 'PAGE_VIEW',
    "sessionIdHash" CHAR(64) NOT NULL,
    "path" VARCHAR(1024) NOT NULL,
    "referrerHost" VARCHAR(253),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "analytics_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "site_settings" (
    "key" VARCHAR(16) NOT NULL DEFAULT 'SITE',
    "siteName" VARCHAR(120),
    "siteDescription" VARCHAR(300),
    "ownerName" VARCHAR(120),
    "currentRole" VARCHAR(180),
    "heroTitle" VARCHAR(180),
    "heroSubtitle" VARCHAR(500),
    "heroPrimaryCtaLabel" VARCHAR(80),
    "heroPrimaryCtaHref" VARCHAR(2048),
    "heroSecondaryCtaLabel" VARCHAR(80),
    "heroSecondaryCtaHref" VARCHAR(2048),
    "shortBio" VARCHAR(1200),
    "professionalPhilosophy" JSONB,
    "productApproach" JSONB,
    "whatICareAbout" JSONB,
    "aboutSchemaVersion" SMALLINT NOT NULL DEFAULT 1,
    "contactEmail" CITEXT,
    "portraitMediaId" UUID,
    "defaultSeoTitle" VARCHAR(70),
    "defaultSeoDescription" VARCHAR(170),
    "defaultOgImageId" UUID,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "site_settings_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "social_links" (
    "id" UUID NOT NULL,
    "settingsKey" VARCHAR(16) NOT NULL,
    "platform" "SocialPlatform" NOT NULL,
    "label" VARCHAR(80) NOT NULL,
    "url" VARCHAR(2048) NOT NULL,
    "sortOrder" SMALLINT NOT NULL DEFAULT 0,
    "isVisible" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "social_links_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "revalidation_jobs" (
    "id" UUID NOT NULL,
    "entityType" "RevalidationEntityType" NOT NULL,
    "entityKey" VARCHAR(160) NOT NULL,
    "entityVersion" TIMESTAMPTZ(3) NOT NULL,
    "payload" JSONB NOT NULL,
    "status" "RevalidationStatus" NOT NULL DEFAULT 'PENDING',
    "attempts" SMALLINT NOT NULL DEFAULT 0,
    "availableAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lockedAt" TIMESTAMPTZ(3),
    "completedAt" TIMESTAMPTZ(3),
    "lastErrorCode" VARCHAR(80),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "revalidation_jobs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_adminKey_key" ON "users"("adminKey");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "posts_slug_key" ON "posts"("slug");

-- CreateIndex
CREATE INDEX "posts_status_publishedAt_idx" ON "posts"("status", "publishedAt" DESC);

-- CreateIndex
CREATE INDEX "posts_featured_status_publishedAt_idx" ON "posts"("featured", "status", "publishedAt" DESC);

-- CreateIndex
CREATE INDEX "posts_categoryId_status_publishedAt_idx" ON "posts"("categoryId", "status", "publishedAt" DESC);

-- CreateIndex
CREATE INDEX "posts_authorId_idx" ON "posts"("authorId");

-- CreateIndex
CREATE INDEX "posts_coverImageId_idx" ON "posts"("coverImageId");

-- CreateIndex
CREATE INDEX "posts_ogImageId_idx" ON "posts"("ogImageId");

-- CreateIndex
CREATE UNIQUE INDEX "categories_name_key" ON "categories"("name");

-- CreateIndex
CREATE UNIQUE INDEX "categories_slug_key" ON "categories"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "tags_name_key" ON "tags"("name");

-- CreateIndex
CREATE UNIQUE INDEX "tags_slug_key" ON "tags"("slug");

-- CreateIndex
CREATE INDEX "post_tags_tagId_postId_idx" ON "post_tags"("tagId", "postId");

-- CreateIndex
CREATE UNIQUE INDEX "projects_slug_key" ON "projects"("slug");

-- CreateIndex
CREATE INDEX "projects_status_sortOrder_publishedAt_idx" ON "projects"("status", "sortOrder", "publishedAt" DESC);

-- CreateIndex
CREATE INDEX "projects_featured_status_sortOrder_idx" ON "projects"("featured", "status", "sortOrder");

-- CreateIndex
CREATE INDEX "projects_coverImageId_idx" ON "projects"("coverImageId");

-- CreateIndex
CREATE INDEX "projects_ogImageId_idx" ON "projects"("ogImageId");

-- CreateIndex
CREATE UNIQUE INDEX "technologies_name_key" ON "technologies"("name");

-- CreateIndex
CREATE UNIQUE INDEX "technologies_slug_key" ON "technologies"("slug");

-- CreateIndex
CREATE INDEX "project_technologies_projectId_sortOrder_idx" ON "project_technologies"("projectId", "sortOrder");

-- CreateIndex
CREATE INDEX "project_technologies_technologyId_projectId_idx" ON "project_technologies"("technologyId", "projectId");

-- CreateIndex
CREATE INDEX "project_media_mediaId_idx" ON "project_media"("mediaId");

-- CreateIndex
CREATE UNIQUE INDEX "project_media_projectId_mediaId_role_key" ON "project_media"("projectId", "mediaId", "role");

-- CreateIndex
CREATE UNIQUE INDEX "project_media_projectId_sortOrder_key" ON "project_media"("projectId", "sortOrder");

-- CreateIndex
CREATE INDEX "project_links_projectId_kind_idx" ON "project_links"("projectId", "kind");

-- CreateIndex
CREATE UNIQUE INDEX "project_links_projectId_sortOrder_key" ON "project_links"("projectId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "experiences_experienceKey_key" ON "experiences"("experienceKey");

-- CreateIndex
CREATE UNIQUE INDEX "experiences_sortOrder_key" ON "experiences"("sortOrder");

-- CreateIndex
CREATE INDEX "experiences_isVisible_sortOrder_idx" ON "experiences"("isVisible", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "skill_groups_name_key" ON "skill_groups"("name");

-- CreateIndex
CREATE UNIQUE INDEX "skill_groups_slug_key" ON "skill_groups"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "skill_groups_sortOrder_key" ON "skill_groups"("sortOrder");

-- CreateIndex
CREATE INDEX "skill_groups_isVisible_sortOrder_idx" ON "skill_groups"("isVisible", "sortOrder");

-- CreateIndex
CREATE INDEX "skills_groupId_isVisible_sortOrder_idx" ON "skills"("groupId", "isVisible", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "skills_groupId_name_key" ON "skills"("groupId", "name");

-- CreateIndex
CREATE UNIQUE INDEX "skills_groupId_sortOrder_key" ON "skills"("groupId", "sortOrder");

-- CreateIndex
CREATE INDEX "contact_messages_status_createdAt_idx" ON "contact_messages"("status", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "contact_messages_notificationStatus_notificationNextTryAt_idx" ON "contact_messages"("notificationStatus", "notificationNextTryAt");

-- CreateIndex
CREATE INDEX "contact_messages_email_idx" ON "contact_messages"("email");

-- CreateIndex
CREATE UNIQUE INDEX "media_storageKey_key" ON "media"("storageKey");

-- CreateIndex
CREATE INDEX "media_state_createdAt_idx" ON "media"("state", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "media_checksumSha256_idx" ON "media"("checksumSha256");

-- CreateIndex
CREATE INDEX "media_deleteAfter_idx" ON "media"("deleteAfter");

-- CreateIndex
CREATE INDEX "media_usages_ownerType_ownerKey_idx" ON "media_usages"("ownerType", "ownerKey");

-- CreateIndex
CREATE UNIQUE INDEX "media_usages_mediaId_ownerType_ownerKey_field_key" ON "media_usages"("mediaId", "ownerType", "ownerKey", "field");

-- CreateIndex
CREATE INDEX "analytics_events_createdAt_idx" ON "analytics_events"("createdAt" DESC);

-- CreateIndex
CREATE INDEX "analytics_events_path_createdAt_idx" ON "analytics_events"("path", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "analytics_events_sessionIdHash_createdAt_idx" ON "analytics_events"("sessionIdHash", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "site_settings_portraitMediaId_idx" ON "site_settings"("portraitMediaId");

-- CreateIndex
CREATE INDEX "site_settings_defaultOgImageId_idx" ON "site_settings"("defaultOgImageId");

-- CreateIndex
CREATE INDEX "social_links_settingsKey_isVisible_sortOrder_idx" ON "social_links"("settingsKey", "isVisible", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "social_links_settingsKey_platform_url_key" ON "social_links"("settingsKey", "platform", "url");

-- CreateIndex
CREATE UNIQUE INDEX "social_links_settingsKey_sortOrder_key" ON "social_links"("settingsKey", "sortOrder");

-- CreateIndex
CREATE INDEX "revalidation_jobs_status_availableAt_createdAt_idx" ON "revalidation_jobs"("status", "availableAt", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "revalidation_jobs_entityType_entityKey_entityVersion_key" ON "revalidation_jobs"("entityType", "entityKey", "entityVersion");

-- AddForeignKey
ALTER TABLE "posts" ADD CONSTRAINT "posts_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "posts" ADD CONSTRAINT "posts_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "posts" ADD CONSTRAINT "posts_coverImageId_fkey" FOREIGN KEY ("coverImageId") REFERENCES "media"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "posts" ADD CONSTRAINT "posts_ogImageId_fkey" FOREIGN KEY ("ogImageId") REFERENCES "media"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "post_tags" ADD CONSTRAINT "post_tags_postId_fkey" FOREIGN KEY ("postId") REFERENCES "posts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "post_tags" ADD CONSTRAINT "post_tags_tagId_fkey" FOREIGN KEY ("tagId") REFERENCES "tags"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "projects" ADD CONSTRAINT "projects_coverImageId_fkey" FOREIGN KEY ("coverImageId") REFERENCES "media"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "projects" ADD CONSTRAINT "projects_ogImageId_fkey" FOREIGN KEY ("ogImageId") REFERENCES "media"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_technologies" ADD CONSTRAINT "project_technologies_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_technologies" ADD CONSTRAINT "project_technologies_technologyId_fkey" FOREIGN KEY ("technologyId") REFERENCES "technologies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_media" ADD CONSTRAINT "project_media_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_media" ADD CONSTRAINT "project_media_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_links" ADD CONSTRAINT "project_links_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "skills" ADD CONSTRAINT "skills_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "skill_groups"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "media_usages" ADD CONSTRAINT "media_usages_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_portraitMediaId_fkey" FOREIGN KEY ("portraitMediaId") REFERENCES "media"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_defaultOgImageId_fkey" FOREIGN KEY ("defaultOgImageId") REFERENCES "media"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "social_links" ADD CONSTRAINT "social_links_settingsKey_fkey" FOREIGN KEY ("settingsKey") REFERENCES "site_settings"("key") ON DELETE CASCADE ON UPDATE CASCADE;

