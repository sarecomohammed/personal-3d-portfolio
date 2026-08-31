/**
 * Unit tests for `src/lib/content/content-approval.ts`.
 *
 * These tests run against the on-disk
 * `docs/approvals/content-approval.md` so they double as a snapshot
 * of the approved and pending fields. If you change the approval
 * document and break an approved field, these tests fail loudly —
 * exactly the behaviour Path A wants.
 */
import { afterEach, describe, expect, it } from "vitest";
import {
  getContentApproval,
  resetApprovalCache,
  sanitizeSocialUrl,
} from "@/lib/content/content-approval";

afterEach(() => {
  resetApprovalCache();
});

describe("sanitizeSocialUrl", () => {
  it("strips utm_* params from LinkedIn URLs", () => {
    const raw =
      "https://www.linkedin.com/in/mohammed-al-adeeb?utm_source=test&utm_medium=email&ref=hero";
    const out = sanitizeSocialUrl("linkedin", raw);
    expect(out).not.toContain("utm_");
    expect(out).toContain("ref=hero");
    expect(out.startsWith("https://www.linkedin.com/in/mohammed-al-adeeb?")).toBe(true);
  });

  it("strips the igsi token from Instagram URLs", () => {
    const raw = "https://www.instagram.com/aladeebx?igsi=abc123&utm_source=x";
    const out = sanitizeSocialUrl("instagram", raw);
    expect(out).not.toContain("igsi");
    expect(out).not.toContain("utm_");
    expect(out).toBe("https://www.instagram.com/aladeebx");
  });

  it("preserves valid params and hash fragments", () => {
    const raw = "https://www.facebook.com/share/1GNSLRxQvt/#main";
    const out = sanitizeSocialUrl("facebook", raw);
    expect(out).toBe("https://www.facebook.com/share/1GNSLRxQvt/#main");
  });

  it("returns the input untouched for malformed URLs", () => {
    const out = sanitizeSocialUrl("linkedin", "not a url");
    expect(out).toBe("not a url");
  });
});

describe("getContentApproval", () => {
  it("parses the approval document from disk", () => {
    const approval = getContentApproval();
    expect(approval.sourcePath).toContain("content-approval.md");
    // The document is currently PARTIALLY APPROVED overall.
    expect(["APPROVED", "PARTIALLY", "PENDING", "REJECTED"]).toContain(
      approval.overallStatus,
    );
  });

  it("exposes only APPROVED identity fields", () => {
    const approval = getContentApproval();
    // The seed document has APPROVED rows for name, role, hero subtitle.
    expect(approval.identity.name.status).toBe("APPROVED");
    expect(approval.identity.name.value).toBe("Mohammed AL-adeeb");
    expect(approval.identity.role.status).toBe("APPROVED");
    expect(approval.identity.role.value).toBe("Software and AI engineering");
    expect(approval.identity.heroSubtitle.status).toBe("APPROVED");
    expect(approval.identity.heroSubtitle.value).toBe("اصنع المستقبل بخطوات واضحه");
  });

  it("exposes the approved portrait and its public asset", () => {
    const approval = getContentApproval();
    expect(approval.portrait.approved).toBe(true);
    expect(approval.portrait.assetPath).toContain("portrait-source.jpg");
    expect(approval.portrait.publicPath).toBe("/portrait.webp");
  });

  it("exposes approved CTAs and privacy copy", () => {
    const approval = getContentApproval();
    expect(approval.cta.primary).toEqual({
      label: "تواصل معي",
      href: "/contact",
      status: "APPROVED",
    });
    expect(approval.cta.secondary).toEqual({
      label: "اقرأ الرحلة",
      href: "/about",
      status: "APPROVED",
    });
    expect(approval.privacyCopy.status).toBe("APPROVED");
    expect(approval.privacyCopy.value).toContain("12 شهرًا");
    expect(approval.privacyCopy.value).toContain("sarefcomohammed@gmail.com");
  });

  it("lists every social link that has an APPROVED row", () => {
    const approval = getContentApproval();
    const platforms = approval.social.map((s) => s.platform).sort();
    expect(platforms).toContain("linkedin");
    expect(platforms).toContain("facebook");
    expect(platforms).toContain("instagram");
    expect(platforms).toContain("x");
    expect(platforms).toContain("whatsapp");
  });

  it("does not include PENDING YouTube in the social list", () => {
    const approval = getContentApproval();
    const platforms = approval.social.map((s) => s.platform);
    expect(platforms).not.toContain("youtube");
  });

  it("exposes the temporary experience rows", () => {
    const approval = getContentApproval();
    expect(approval.temporaryExperiences.length).toBeGreaterThan(0);
    const cto = approval.temporaryExperiences.find((e) => e.key === "cto");
    expect(cto).toBeDefined();
    expect(cto?.endLabel).toBe("Present");
  });

  it("surfaces the PENDING fields as placeholders", () => {
    const approval = getContentApproval();
    const keys = approval.pendingFields.map((f) => f.key);
    // APPROVED on 2026-08-31: portrait, ctaPrimary, ctaSecondary, privacyCopy, portraitDesign
    expect(keys).toContain("youtube");
    expect(keys).toContain("chapterText");
    expect(keys).toContain("projectsList");
    expect(keys).not.toContain("portraitDesign");
    expect(keys).not.toContain("ctaPrimary");
    expect(keys).not.toContain("privacyCopy");
  });
});