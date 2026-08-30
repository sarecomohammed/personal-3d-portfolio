import { Prisma } from "@prisma/client";
import type {
  Project,
  ProjectLink,
  ProjectMedia,
  ProjectStatus,
  ProjectTechnology,
} from "@prisma/client";

import type { Page, PrismaTx } from "@/server/repositories/prisma/_shared";

/**
 * Project repository — owns every read/write against `projects` and the
 * related `project_*` tables. Projects are richer than posts because
 * they have case-study sections + technology relations + ordered media
 * galleries + ordered links.
 */

export const PROJECT_PUBLIC_PROJECTION = {
  id: true,
  title: true,
  slug: true,
  shortDescription: true,
  status: true,
  featured: true,
  sortOrder: true,
  seoTitle: true,
  seoDescription: true,
  canonicalUrl: true,
  noIndex: true,
  publishedAt: true,
  coverImageId: true,
  ogImageId: true,
  contentSchemaVersion: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.ProjectSelect;

export type PublicProjectSummary = Prisma.ProjectGetPayload<{
  select: typeof PROJECT_PUBLIC_PROJECTION;
}>;

export const PROJECT_FULL_PROJECTION = {
  ...PROJECT_PUBLIC_PROJECTION,
  problem: true,
  context: true,
  role: true,
  solution: true,
  architecture: true,
  challenges: true,
  outcome: true,
} satisfies Prisma.ProjectSelect;

export type ProjectWithSections = Prisma.ProjectGetPayload<{
  select: typeof PROJECT_FULL_PROJECTION;
}>;

export type ProjectWithRelations = ProjectWithSections & {
  technologies: ProjectTechnology[];
  media: ProjectMedia[];
  links: ProjectLink[];
};

export async function findPublishedProjectBySlug(
  db: PrismaTx,
  slug: string,
): Promise<ProjectWithRelations | null> {
  const project = await db.project.findFirst({
    where: {
      slug,
      status: "PUBLISHED",
      publishedAt: { lte: new Date() },
    },
    select: {
      ...PROJECT_FULL_PROJECTION,
      technologies: {
        orderBy: { sortOrder: "asc" },
        include: {
          technology: { select: { id: true, name: true, slug: true } },
        },
      },
      media: {
        orderBy: { sortOrder: "asc" },
        include: {
          media: {
            select: { id: true, url: true, alt: true, mimeType: true, width: true, height: true },
          },
        },
      },
      links: { orderBy: { sortOrder: "asc" } },
    },
  });
  if (!project) return null;
  // Normalize the relation shapes into the flat arrays our public type
  // declares (relations are easier for callers to consume than nested
  // Prisma payloads).
  return {
    ...project,
    technologies: project.technologies.map((t) => ({
      projectId: t.projectId,
      technologyId: t.technologyId,
      sortOrder: t.sortOrder,
    })),
    media: project.media.map((m) => ({
      id: m.id,
      projectId: m.projectId,
      mediaId: m.mediaId,
      role: m.role,
      caption: m.caption,
      sortOrder: m.sortOrder,
      createdAt: m.createdAt,
    })),
    links: project.links,
  };
}

export async function findProjectById(
  db: PrismaTx,
  id: string,
): Promise<Project | null> {
  return db.project.findUnique({ where: { id } });
}

export async function listPublishedProjects(
  db: PrismaTx,
  input: { cursor?: string | null; limit?: number; featured?: boolean } = {},
): Promise<Page<PublicProjectSummary>> {
  const limit = Math.min(Math.max(input.limit ?? 20, 1), 100);
  const items = await db.project.findMany({
    where: {
      status: "PUBLISHED",
      publishedAt: { lte: new Date() },
      ...(input.featured !== undefined ? { featured: input.featured } : {}),
    },
    select: PROJECT_PUBLIC_PROJECTION,
    orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }, { id: "desc" }],
    take: limit + 1,
    ...(input.cursor ? { cursor: { id: input.cursor }, skip: 1 } : {}),
  });
  const hasMore = items.length > limit;
  const trimmed = hasMore ? items.slice(0, limit) : items;
  const last = trimmed.at(-1);
  return {
    items: trimmed,
    nextCursor: hasMore && last?.id ? last.id : null,
  };
}

export type UpsertProjectInput = {
  id?: string;
  title: string;
  slug: string;
  shortDescription: string;
  problem?: Prisma.InputJsonValue;
  context?: Prisma.InputJsonValue;
  role?: Prisma.InputJsonValue;
  solution?: Prisma.InputJsonValue;
  architecture?: Prisma.InputJsonValue;
  challenges?: Prisma.InputJsonValue;
  outcome?: Prisma.InputJsonValue;
  contentSchemaVersion?: number;
  status: ProjectStatus;
  featured?: boolean;
  sortOrder?: number;
  seoTitle?: string | null;
  seoDescription?: string | null;
  canonicalUrl?: string | null;
  noIndex?: boolean;
  publishedAt?: Date | null;
  coverImageId?: string | null;
  ogImageId?: string | null;
  technologyIds?: readonly string[];
  links?: ReadonlyArray<{
    label: string;
    url: string;
    kind?: string;
    sortOrder: number;
  }>;
};

export async function upsertProject(
  db: PrismaTx,
  input: UpsertProjectInput,
): Promise<Project> {
  const { technologyIds, links, ...data } = input;
  return db.$transaction(async (tx) => {
    const project = data.id
      ? await tx.project.update({
          where: { id: data.id },
          data: {
            title: data.title,
            slug: data.slug,
            shortDescription: data.shortDescription,
            problem: data.problem ?? Prisma.JsonNull,
            context: data.context ?? Prisma.JsonNull,
            role: data.role ?? Prisma.JsonNull,
            solution: data.solution ?? Prisma.JsonNull,
            architecture: data.architecture ?? Prisma.JsonNull,
            challenges: data.challenges ?? Prisma.JsonNull,
            outcome: data.outcome ?? Prisma.JsonNull,
            contentSchemaVersion: data.contentSchemaVersion ?? 1,
            status: data.status,
            featured: data.featured ?? false,
            sortOrder: data.sortOrder ?? 0,
            seoTitle: data.seoTitle ?? null,
            seoDescription: data.seoDescription ?? null,
            canonicalUrl: data.canonicalUrl ?? null,
            noIndex: data.noIndex ?? false,
            publishedAt: data.publishedAt ?? null,
            coverImageId: data.coverImageId ?? null,
            ogImageId: data.ogImageId ?? null,
          },
        })
      : await tx.project.create({
          data: {
            title: data.title,
            slug: data.slug,
            shortDescription: data.shortDescription,
            problem: data.problem ?? Prisma.JsonNull,
            context: data.context ?? Prisma.JsonNull,
            role: data.role ?? Prisma.JsonNull,
            solution: data.solution ?? Prisma.JsonNull,
            architecture: data.architecture ?? Prisma.JsonNull,
            challenges: data.challenges ?? Prisma.JsonNull,
            outcome: data.outcome ?? Prisma.JsonNull,
            contentSchemaVersion: data.contentSchemaVersion ?? 1,
            status: data.status,
            featured: data.featured ?? false,
            sortOrder: data.sortOrder ?? 0,
            seoTitle: data.seoTitle ?? null,
            seoDescription: data.seoDescription ?? null,
            canonicalUrl: data.canonicalUrl ?? null,
            noIndex: data.noIndex ?? false,
            publishedAt: data.publishedAt ?? null,
            coverImageId: data.coverImageId ?? null,
            ogImageId: data.ogImageId ?? null,
          },
        });

    if (technologyIds) {
      await tx.projectTechnology.deleteMany({
        where: { projectId: project.id },
      });
      if (technologyIds.length > 0) {
        await tx.projectTechnology.createMany({
          data: technologyIds.map((technologyId, idx) => ({
            projectId: project.id,
            technologyId,
            sortOrder: idx,
          })),
          skipDuplicates: true,
        });
      }
    }

    if (links) {
      await tx.projectLink.deleteMany({ where: { projectId: project.id } });
      if (links.length > 0) {
        await tx.projectLink.createMany({
          data: links.map((l) => ({
            projectId: project.id,
            label: l.label,
            url: l.url,
            kind: l.kind ?? "OTHER",
            sortOrder: l.sortOrder,
          })),
        });
      }
    }

    return project;
  });
}

export const projectRepository = {
  findPublishedProjectBySlug,
  findProjectById,
  listPublishedProjects,
  upsertProject,
};

export type ProjectRepository = typeof projectRepository;