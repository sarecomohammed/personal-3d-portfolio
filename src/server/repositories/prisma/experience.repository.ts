import type { Experience, ExperienceKey, Prisma } from "@prisma/client";

import type { PrismaTx } from "@/server/repositories/prisma/_shared";

/**
 * Experience repository.
 */

export const EXPERIENCE_PUBLIC_SELECT = {
  id: true,
  experienceKey: true,
  title: true,
  organization: true,
  startYear: true,
  startMonth: true,
  endYear: true,
  endMonth: true,
  isCurrent: true,
  dateLabel: true,
  summary: true,
  storyMessage: true,
  content: true,
  sortOrder: true,
  isVisible: true,
} satisfies Prisma.ExperienceSelect;

export type ExperiencePublic = Prisma.ExperienceGetPayload<{
  select: typeof EXPERIENCE_PUBLIC_SELECT;
}>;

/**
 * The Prisma enum stores lowercase values (via `@map`); this returns
 * the lowercase string the rest of the application consumes.
 */
export function toExperienceDomainKey(
  key: ExperienceKey,
): Lowercase<ExperienceKey> {
  return key.toLowerCase() as Lowercase<ExperienceKey>;
}

export async function findExperienceByKey(
  db: PrismaTx,
  key: ExperienceKey,
): Promise<ExperiencePublic | null> {
  return db.experience.findUnique({
    where: { experienceKey: key },
    select: EXPERIENCE_PUBLIC_SELECT,
  });
}

export async function findExperienceById(
  db: PrismaTx,
  id: string,
): Promise<Experience | null> {
  return db.experience.findUnique({ where: { id } });
}

export async function listVisibleExperiences(
  db: PrismaTx,
): Promise<ExperiencePublic[]> {
  return db.experience.findMany({
    where: { isVisible: true },
    select: EXPERIENCE_PUBLIC_SELECT,
    orderBy: { sortOrder: "asc" },
  });
}

export async function listAllExperiences(
  db: PrismaTx,
): Promise<Experience[]> {
  return db.experience.findMany({ orderBy: { sortOrder: "asc" } });
}

export type UpsertExperienceInput = {
  id?: string;
  experienceKey: ExperienceKey;
  title: string;
  organization?: string | null;
  startYear?: number | null;
  startMonth?: number | null;
  endYear?: number | null;
  endMonth?: number | null;
  isCurrent?: boolean;
  dateLabel?: string | null;
  summary: string;
  storyMessage?: string | null;
  content: Prisma.InputJsonValue;
  contentSchemaVersion?: number;
  sortOrder: number;
  isVisible?: boolean;
};

export async function upsertExperience(
  db: PrismaTx,
  input: UpsertExperienceInput,
): Promise<Experience> {
  if (input.id) {
    return db.experience.update({
      where: { id: input.id },
      data: {
        experienceKey: input.experienceKey,
        title: input.title,
        organization: input.organization ?? null,
        startYear: input.startYear ?? null,
        startMonth: input.startMonth ?? null,
        endYear: input.endYear ?? null,
        endMonth: input.endMonth ?? null,
        isCurrent: input.isCurrent ?? false,
        dateLabel: input.dateLabel ?? null,
        summary: input.summary,
        storyMessage: input.storyMessage ?? null,
        content: input.content,
        contentSchemaVersion: input.contentSchemaVersion ?? 1,
        sortOrder: input.sortOrder,
        isVisible: input.isVisible ?? true,
      },
    });
  }
  return db.experience.create({
    data: {
      experienceKey: input.experienceKey,
      title: input.title,
      organization: input.organization ?? null,
      startYear: input.startYear ?? null,
      startMonth: input.startMonth ?? null,
      endYear: input.endYear ?? null,
      endMonth: input.endMonth ?? null,
      isCurrent: input.isCurrent ?? false,
      dateLabel: input.dateLabel ?? null,
      summary: input.summary,
      storyMessage: input.storyMessage ?? null,
      content: input.content,
      contentSchemaVersion: input.contentSchemaVersion ?? 1,
      sortOrder: input.sortOrder,
      isVisible: input.isVisible ?? true,
    },
  });
}

export const experienceRepository = {
  findExperienceByKey,
  findExperienceById,
  listVisibleExperiences,
  listAllExperiences,
  upsertExperience,
  toExperienceDomainKey,
};

export type ExperienceRepository = typeof experienceRepository;