import { afterEach, describe, expect, it } from "vitest";
import { resetApprovalCache } from "@/lib/content/content-approval";
import { getSiteContent, resetSiteContentCache } from "@/lib/content/site-content";

afterEach(() => {
  resetSiteContentCache();
  resetApprovalCache();
});

describe("getSiteContent", () => {
  it("surfaces approved identity fields verbatim", () => {
    const site = getSiteContent();
    expect(site.name).toBe("Mohammed AL-adeeb");
    expect(site.role).toBe("Software and AI engineering");
    expect(site.tagline).toBe("اصنع المستقبل بخطوات واضحه");
    expect(site.locale).toBe("en");
  });

  it("exposes the approved portrait, CTAs, and privacy copy", () => {
    const site = getSiteContent();
    expect(site.portraitApproved).toBe(true);
    expect(site.portraitSrc).toBe("/portrait.webp");
    expect(site.ctaPrimary).toEqual({ label: "تواصل معي", href: "/contact" });
    expect(site.ctaSecondary).toEqual({ label: "اقرأ الرحلة", href: "/about" });
    expect(site.privacyCopy).toContain("12 شهرًا");
  });

  it("lists cleaned social links only (no utm_*, no igsi)", () => {
    const site = getSiteContent();
    for (const link of site.socialLinks) {
      expect(link.url).not.toMatch(/utm_/);
      if (link.platform === "instagram") {
        expect(link.url).not.toMatch(/igsi/);
      }
    }
    const whatsapp = site.socialLinks.find((l) => l.platform === "whatsapp");
    expect(whatsapp?.url).toBe("https://wa.me/967771091150");
    const linkedin = site.socialLinks.find((l) => l.platform === "linkedin");
    expect(linkedin?.url).not.toContain("utm_");
    expect(linkedin?.url).toContain("mohammed-al-adeeb");
  });

  it("includes the temporary experience badge label", () => {
    const site = getSiteContent();
    expect(site.experienceBadge).toBe("Temporary values");
  });

  it("surfaces the PENDING fields so the UI can render badges", () => {
    const site = getSiteContent();
    const keys = site.pendingFields.map((f) => f.key);
    expect(keys).toContain("youtube");
    expect(keys).toContain("chapterText");
    expect(keys).toContain("projectsList");
    // APPROVED: ctaPrimary, portraitDesign, privacyCopy
    expect(keys).not.toContain("ctaPrimary");
    expect(keys).not.toContain("portraitDesign");
    expect(keys).not.toContain("privacyCopy");
  });
});