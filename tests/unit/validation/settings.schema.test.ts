import { describe, expect, it } from "vitest";
import {
  publicSiteSettingsSchema,
  siteSettingsSocialLinkSchema,
  siteSettingsUpdateSchema,
} from "@/lib/validation/settings.schema";

describe("siteSettingsUpdateSchema", () => {
  it("accepts an empty update (no fields required)", () => {
    expect(() => siteSettingsUpdateSchema.parse({})).not.toThrow();
  });

  it("accepts a partial update with valid fields", () => {
    const parsed = siteSettingsUpdateSchema.parse({
      siteName: "My Portfolio",
      primaryColor: "#101010",
      socialLinks: [
        { platform: "github", url: "https://github.com/me", order: 0 },
      ],
    });
    expect(parsed.siteName).toBe("My Portfolio");
    expect(parsed.socialLinks).toHaveLength(1);
  });

  it("rejects non-hex colors", () => {
    expect(() =>
      siteSettingsUpdateSchema.parse({ primaryColor: "navy" }),
    ).toThrow();
  });

  it("rejects javascript: social URLs", () => {
    expect(() =>
      siteSettingsUpdateSchema.parse({
        socialLinks: [
          { platform: "x", url: "javascript:alert(1)", order: 0 },
        ],
      }),
    ).toThrow();
  });

  it("rejects malformed locale", () => {
    expect(() =>
      siteSettingsUpdateSchema.parse({ defaultLocale: "english" }),
    ).toThrow();
  });
});

describe("siteSettingsSocialLinkSchema", () => {
  it("defaults order to 0", () => {
    const parsed = siteSettingsSocialLinkSchema.parse({
      platform: "linkedin",
      url: "https://linkedin.com/in/me",
    });
    expect(parsed.order).toBe(0);
  });
});

describe("publicSiteSettingsSchema", () => {
  it("requires the public-surface fields", () => {
    const parsed = publicSiteSettingsSchema.parse({
      siteName: "Me",
      siteTagline: "Hi",
      siteDescription: "About",
      socialLinks: [],
      defaultLocale: "en",
      analyticsEnabled: true,
      maintenanceMode: false,
    });
    expect(parsed.analyticsEnabled).toBe(true);
  });

  it("rejects when analytics flag is missing", () => {
    expect(() =>
      publicSiteSettingsSchema.parse({
        siteName: "Me",
        siteTagline: "Hi",
        siteDescription: "About",
        socialLinks: [],
        defaultLocale: "en",
        maintenanceMode: false,
      }),
    ).toThrow();
  });
});