import { z } from "zod";
import {
  email,
  hexColor,
  httpUrl,
  isoDateTime,
  longString,
  shortString,
} from "./zod-helpers";

export const siteSettingsSocialLinkSchema = z.object({
  id: z.string().uuid().optional(),
  platform: shortString(40),
  url: httpUrl,
  order: z.number().int().min(0).max(1000).default(0),
});

export const siteSettingsUpdateSchema = z.object({
  siteName: shortString(120).optional(),
  siteTagline: shortString(200).optional(),
  siteDescription: longString(500).optional(),
  contactEmail: email.optional(),
  heroHeadline: shortString(200).optional(),
  heroSubhead: shortString(400).optional(),
  aboutMd: longString(20_000).optional(),
  primaryColor: hexColor.optional(),
  accentColor: hexColor.optional(),
  socialLinks: z.array(siteSettingsSocialLinkSchema).max(20).optional(),
  defaultLocale: z
    .string()
    .regex(/^[a-z]{2}(-[A-Z]{2})?$/)
    .optional(),
  analyticsEnabled: z.boolean().optional(),
  analyticsSalt: shortString(64).optional(),
  maintenanceMode: z.boolean().optional(),
  updatedAt: isoDateTime.optional(),
});

export type SiteSettingsUpdateInput = z.infer<typeof siteSettingsUpdateSchema>;

export const publicSiteSettingsSchema = z.object({
  siteName: z.string(),
  siteTagline: z.string(),
  siteDescription: z.string(),
  contactEmail: z.string().email().optional(),
  heroHeadline: z.string().optional(),
  heroSubhead: z.string().optional(),
  primaryColor: hexColor.optional(),
  accentColor: hexColor.optional(),
  socialLinks: z.array(
    z.object({ platform: z.string(), url: httpUrl, order: z.number().int() }),
  ),
  defaultLocale: z.string(),
  analyticsEnabled: z.boolean(),
  maintenanceMode: z.boolean(),
});
export type PublicSiteSettings = z.infer<typeof publicSiteSettingsSchema>;