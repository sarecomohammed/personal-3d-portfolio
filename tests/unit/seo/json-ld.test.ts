import { describe, expect, it } from "vitest";
import {
  buildBreadcrumbJsonLd,
  buildPersonJsonLd,
  buildWebSiteJsonLd,
  encodeJsonLd,
} from "@/lib/seo/json-ld";
import type { SocialLink } from "@/lib/content/content-approval";

const APPROVED_LINKS: ReadonlyArray<SocialLink> = [
  {
    platform: "linkedin",
    raw: "https://www.linkedin.com/in/mohammed-al-adeeb",
    url: "https://www.linkedin.com/in/mohammed-al-adeeb",
    label: "LinkedIn",
    status: "APPROVED",
  },
];

const PENDING_LINKS: ReadonlyArray<SocialLink> = [
  {
    platform: "youtube",
    raw: "https://www.youtube.com/@pending",
    url: "https://www.youtube.com/@pending",
    label: "YouTube",
    status: "PENDING",
  },
];

describe("buildPersonJsonLd", () => {
  it("emits required context, type and name fields", () => {
    const out = buildPersonJsonLd({
      name: "Mohammed AL-adeeb",
      jobTitle: "Software and AI engineering",
      description: "اصنع المستقبل بخطوات واضحه",
      url: "https://example.com",
      social: APPROVED_LINKS,
    });
    expect(out["@context"]).toBe("https://schema.org");
    expect(out["@type"]).toBe("Person");
    expect(out.name).toBe("Mohammed AL-adeeb");
    expect(out.jobTitle).toBe("Software and AI engineering");
    expect(out.sameAs).toEqual(["https://www.linkedin.com/in/mohammed-al-adeeb"]);
  });

  it("drops PENDING social links from sameAs", () => {
    const out = buildPersonJsonLd({
      name: "Test",
      social: PENDING_LINKS,
    });
    expect(out.sameAs).toBeUndefined();
  });

  it("omits fields that are not provided", () => {
    const out = buildPersonJsonLd({ name: "Test", social: [] });
    expect(out.jobTitle).toBeUndefined();
    expect(out.description).toBeUndefined();
    expect(out.url).toBeUndefined();
    expect(out.email).toBeUndefined();
    expect(out.telephone).toBeUndefined();
  });
});

describe("buildWebSiteJsonLd", () => {
  it("emits the canonical WebSite payload", () => {
    const out = buildWebSiteJsonLd({
      name: "Mohammed AL-adeeb",
      url: "https://example.com",
      description: "Test",
      inLanguage: "en",
    });
    expect(out["@type"]).toBe("WebSite");
    expect(out.name).toBe("Mohammed AL-adeeb");
    expect(out.url).toBe("https://example.com");
  });
});

describe("buildBreadcrumbJsonLd", () => {
  it("returns a list item per input with absolute URLs", () => {
    const out = buildBreadcrumbJsonLd("https://example.com", [
      { name: "Home", url: "/" },
      { name: "Journey", url: "/experience" },
    ]);
    expect(out.itemListElement).toHaveLength(2);
    expect(out.itemListElement[0]?.item).toBe("https://example.com/");
    expect(out.itemListElement[1]?.item).toBe("https://example.com/experience");
  });
});

describe("encodeJsonLd", () => {
  it("escapes </script> tags inside the JSON body", () => {
    const out = encodeJsonLd({ x: "</script><script>alert(1)</script>" });
    expect(out).not.toContain("</script>");
    expect(out).toContain("\\u003c");
  });
});