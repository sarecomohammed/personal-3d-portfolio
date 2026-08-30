import type { Prisma, Skill, SkillGroup } from "@prisma/client";

import type { PrismaTx } from "@/server/repositories/prisma/_shared";

/**
 * Skill & SkillGroup repository.
 *
 * Skills always belong to a group; the repository manages both because
 * the admin UI edits them as a unit. Public reads collapse both layers
 * into a single response so the home page can render without N+1.
 */

export const SKILL_GROUP_PUBLIC_SELECT = {
  id: true,
  name: true,
  slug: true,
  description: true,
  sortOrder: true,
} satisfies Prisma.SkillGroupSelect;

export const SKILL_PUBLIC_SELECT = {
  id: true,
  name: true,
  description: true,
  sortOrder: true,
  isVisible: true,
} satisfies Prisma.SkillSelect;

export type SkillGroupPublic = Prisma.SkillGroupGetPayload<{
  select: typeof SKILL_GROUP_PUBLIC_SELECT;
}>;

export type SkillPublic = Prisma.SkillGetPayload<{
  select: typeof SKILL_PUBLIC_SELECT;
}>;

export type SkillGroupWithSkills = SkillGroupPublic & {
  skills: SkillPublic[];
};

export async function findSkillGroupBySlug(
  db: PrismaTx,
  slug: string,
): Promise<SkillGroupWithSkills | null> {
  const group = await db.skillGroup.findUnique({
    where: { slug },
    select: {
      ...SKILL_GROUP_PUBLIC_SELECT,
      skills: {
        where: { isVisible: true },
        select: SKILL_PUBLIC_SELECT,
        orderBy: { sortOrder: "asc" },
      },
    },
  });
  return group;
}

export async function listVisibleSkillGroupsWithSkills(
  db: PrismaTx,
): Promise<SkillGroupWithSkills[]> {
  return db.skillGroup.findMany({
    where: { isVisible: true },
    select: {
      ...SKILL_GROUP_PUBLIC_SELECT,
      skills: {
        where: { isVisible: true },
        select: SKILL_PUBLIC_SELECT,
        orderBy: { sortOrder: "asc" },
      },
    },
    orderBy: { sortOrder: "asc" },
  });
}

export type UpsertSkillGroupInput = {
  id?: string;
  name: string;
  slug: string;
  description?: string | null;
  sortOrder: number;
  isVisible?: boolean;
};

export async function upsertSkillGroup(
  db: PrismaTx,
  input: UpsertSkillGroupInput,
): Promise<SkillGroup> {
  if (input.id) {
    return db.skillGroup.update({
      where: { id: input.id },
      data: {
        name: input.name,
        slug: input.slug,
        description: input.description ?? null,
        sortOrder: input.sortOrder,
        isVisible: input.isVisible ?? true,
      },
    });
  }
  return db.skillGroup.create({
    data: {
      name: input.name,
      slug: input.slug,
      description: input.description ?? null,
      sortOrder: input.sortOrder,
      isVisible: input.isVisible ?? true,
    },
  });
}

export type UpsertSkillInput = {
  id?: string;
  groupId: string;
  name: string;
  description?: string | null;
  sortOrder: number;
  isVisible?: boolean;
};

export async function upsertSkill(
  db: PrismaTx,
  input: UpsertSkillInput,
): Promise<Skill> {
  if (input.id) {
    return db.skill.update({
      where: { id: input.id },
      data: {
        groupId: input.groupId,
        name: input.name,
        description: input.description ?? null,
        sortOrder: input.sortOrder,
        isVisible: input.isVisible ?? true,
      },
    });
  }
  return db.skill.create({
    data: {
      groupId: input.groupId,
      name: input.name,
      description: input.description ?? null,
      sortOrder: input.sortOrder,
      isVisible: input.isVisible ?? true,
    },
  });
}

export async function deleteSkill(db: PrismaTx, id: string): Promise<void> {
  await db.skill.delete({ where: { id } });
}

export async function deleteSkillGroup(
  db: PrismaTx,
  id: string,
): Promise<void> {
  // Cascade from skill_groups → skills handles the children.
  await db.skillGroup.delete({ where: { id } });
}

export const skillRepository = {
  findSkillGroupBySlug,
  listVisibleSkillGroupsWithSkills,
  upsertSkillGroup,
  upsertSkill,
  deleteSkill,
  deleteSkillGroup,
};

export type SkillRepository = typeof skillRepository;