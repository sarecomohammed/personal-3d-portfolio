import type { Prisma, SiteSettings, SocialLink } from "@prisma/client";

import type { PrismaTx } from "@/server/repositories/prisma/_shared";

/**
 * SiteSettings + SocialLink repository.
 *
 * `SiteSettings` is a singleton (`key='SITE'` enforced by a CHECK).
 * The repository centralizes read/write so callers never have to
 * remember the literal key. `SocialLink`s are a child collection ordered
 * by `sortOrder`; updates use the replace strategy.
 */

export const SITE_SETTINGS_PUBLIC_SELECT = {
  key: true,
  siteName: true,
  siteDescription: true,
  ownerName: true,
  currentRole: true,
  heroTitle: true,
  heroSubtitle: true,
  heroPrimaryCtaLabel: true,
  heroPrimaryCtaHref: true,
  heroSecondaryCtaLabel: true,
  heroSecondaryCtaHref: true,
  shortBio: true,
  contactEmail: true,
  defaultSeoTitle: true,
  defaultSeoDescription: true,
  professionalPhilosophy: true,
  productApproach: true,
  whatICareAbout: true,
  aboutSchemaVersion: true,
} satisfies Prisma.SiteSettingsSelect;

export type SiteSettingsPublic = Prisma.SiteSettingsGetPayload<{
  select: typeof SITE_SETTINGS_PUBLIC_SELECT;
}>;

const SOCIAL_LINK_PUBLIC_SELECT = {
  id: true,
  settingsKey: true,
  platform: true,
  label: true,
  url: true,
  sortOrder: true,
  isVisible: true,
} satisfies Prisma.SocialLinkSelect;

export type SocialLinkPublic = Prisma.SocialLinkGetPayload<{
  select: typeof SOCIAL_LINK_PUBLIC_SELECT;
}>;

export async function getSiteSettings(
  db: PrismaTx,
): Promise<SiteSettings | null> {
  return db.siteSettings.findUnique({ where: { key: "SITE" } });
}

export async function getSiteSettingsPublic(
  db: PrismaTx,
): Promise<SiteSettingsPublic | null> {
  return db.siteSettings.findUnique({
    where: { key: "SITE" },
    select: SITE_SETTINGS_PUBLIC_SELECT,
  });
}

export type UpsertSiteSettingsInput = Omit<
  SiteSettings,
  "key" | "createdAt" | "updatedAt"
>;

export async function upsertSiteSettings(
  db: PrismaTx,
  input: UpsertSiteSettingsInput,
): Promise<SiteSettings> {
  return db.siteSettings.upsert({
    where: { key: "SITE" },
    create: input,
    update: input,
  });
}

export async function listVisibleSocialLinks(
  db: PrismaTx,
): Promise<SocialLinkPublic[]> {
  return db.socialLink.findMany({
    where: { settingsKey: "SITE", isVisible: true },
    select: SOCIAL_LINK_PUBLIC_SELECT,
    orderBy: { sortOrder: "asc" },
  });
}

export async function listAllSocialLinks(
  db: PrismaTx,
): Promise<SocialLink[]> {
  return db.socialLink.findMany({
    where: { settingsKey: "SITE" },
    orderBy: { sortOrder: "asc" },
  });
}

export type ReplaceSocialLinksInput = {
  links: ReadonlyArray<{
    id?: string;
    platform: SocialLink["platform"];
    label: string;
    url: string;
    sortOrder: number;
    isVisible?: boolean;
  }>;
};

export async function replaceSocialLinks(
  db: PrismaTx,
  input: ReplaceSocialLinksInput,
): Promise<SocialLink[]> {
  return db.$transaction(async (tx) => {
    await tx.socialLink.deleteMany({ where: { settingsKey: "SITE" } });
    if (input.links.length === 0) return [];
    return tx.socialLink.createManyAndReturn({
      data: input.links.map((l) => ({
        settingsKey: "SITE",
        platform: l.platform,
        label: l.label,
        url: l.url,
        sortOrder: l.sortOrder,
        isVisible: l.isVisible ?? true,
      })),
    });
  });
}

export const siteSettingsRepository = {
  getSiteSettings,
  getSiteSettingsPublic,
  upsertSiteSettings,
};

export const socialLinkRepository = {
  listVisibleSocialLinks,
  listAllSocialLinks,
  replaceSocialLinks,
};

export type SiteSettingsRepository = typeof siteSettingsRepository;
export type SocialLinkRepository = typeof socialLinkRepository;