import { describe, expect, it } from "vitest";

import {
  CACHE_TAGS,
  cacheTags,
  tagsForExperience,
  tagsForMediaReplacement,
  tagsForPublishedPost,
  tagsForSiteSettings,
  tagsForTaxonomyChange,
  tagsForUpdatedProject,
} from "@/server/cache/tags";

describe("CACHE_TAGS", () => {
  it("matches the architecture dictionary", () => {
    expect(CACHE_TAGS).toEqual({
      SITE_SETTINGS: "site-settings",
      EXPERIENCES: "experiences",
      PROJECTS: "projects",
      POSTS: "posts",
      CATEGORIES: "categories",
      TAGS: "tags",
      SITEMAP: "sitemap",
      RSS: "rss",
    });
  });
});

describe("cacheTags factory", () => {
  it("returns simple tag names for collection-level helpers", () => {
    expect(cacheTags.siteSettings()).toBe("site-settings");
    expect(cacheTags.experiences()).toBe("experiences");
    expect(cacheTags.projects()).toBe("projects");
    expect(cacheTags.posts()).toBe("posts");
    expect(cacheTags.categories()).toBe("categories");
    expect(cacheTags.tags()).toBe("tags");
    expect(cacheTags.sitemap()).toBe("sitemap");
    expect(cacheTags.rss()).toBe("rss");
  });

  it("composes slug-scoped tags with a colon separator", () => {
    expect(cacheTags.post("hello-world")).toBe("post:hello-world");
    expect(cacheTags.project("case-study-1")).toBe("project:case-study-1");
    expect(cacheTags.category("frontend")).toBe("category:frontend");
    expect(cacheTags.tag("react")).toBe("tag:react");
    expect(cacheTags.media("abc123")).toBe("media:abc123");
  });

  it("rejects slugs with uppercase letters", () => {
    expect(() => cacheTags.post("Hello-World")).toThrow(/post/);
  });

  it("rejects slugs with spaces", () => {
    expect(() => cacheTags.post("hello world")).toThrow(/post/);
  });

  it("rejects slugs with leading or trailing dashes", () => {
    expect(() => cacheTags.post("-hello")).toThrow(/post/);
    expect(() => cacheTags.post("hello-")).toThrow(/post/);
  });

  it("rejects non-string input", () => {
    // @ts-expect-error -- intentional bad input
    expect(() => cacheTags.post(42)).toThrow();
    // @ts-expect-error -- intentional bad input
    expect(() => cacheTags.post(undefined)).toThrow();
  });

  it("rejects empty media ids", () => {
    expect(() => cacheTags.media("")).toThrow();
  });
});

describe("tagsForPublishedPost", () => {
  it("always includes posts/sitemap/rss plus the new slug", () => {
    const tags = tagsForPublishedPost({ newSlug: "hello-world" });
    expect(tags).toContain("posts");
    expect(tags).toContain("post:hello-world");
    expect(tags).toContain("sitemap");
    expect(tags).toContain("rss");
  });

  it("invalidates the old slug when the slug changes", () => {
    const tags = tagsForPublishedPost({
      oldSlug: "old-name",
      newSlug: "new-name",
    });
    expect(tags).toContain("post:old-name");
    expect(tags).toContain("post:new-name");
  });

  it("does not duplicate the slug tag when old and new match", () => {
    const tags = tagsForPublishedPost({
      oldSlug: "same-name",
      newSlug: "same-name",
    });
    expect(tags.filter((t) => t === "post:same-name")).toHaveLength(1);
  });

  it("invalidates affected categories and tags", () => {
    const tags = tagsForPublishedPost({
      newSlug: "p",
      categorySlugs: ["frontend", null, "backend"],
      tagSlugs: ["react"],
    });
    expect(tags).toContain("categories");
    expect(tags).toContain("category:frontend");
    expect(tags).toContain("category:backend");
    expect(tags).toContain("tags");
    expect(tags).toContain("tag:react");
  });

  it("invalidates referenced media", () => {
    const tags = tagsForPublishedPost({
      newSlug: "p",
      mediaIds: ["abc", "def"],
    });
    expect(tags).toContain("media:abc");
    expect(tags).toContain("media:def");
  });
});

describe("tagsForUpdatedProject", () => {
  it("includes projects + sitemap + new slug", () => {
    const tags = tagsForUpdatedProject({ newSlug: "p" });
    expect(tags).toContain("projects");
    expect(tags).toContain("project:p");
    expect(tags).toContain("sitemap");
  });

  it("invalidates the old slug when the slug changes", () => {
    const tags = tagsForUpdatedProject({ oldSlug: "old", newSlug: "new" });
    expect(tags).toContain("project:old");
    expect(tags).toContain("project:new");
  });

  it("does not include rss (projects do not appear in the feed)", () => {
    const tags = tagsForUpdatedProject({ newSlug: "p" });
    expect(tags).not.toContain("rss");
  });
});

describe("tagsForSiteSettings", () => {
  it("returns only site-settings", () => {
    expect(tagsForSiteSettings()).toEqual(["site-settings"]);
  });
});

describe("tagsForExperience", () => {
  it("returns experiences and site-settings", () => {
    const tags = tagsForExperience();
    expect(tags).toContain("experiences");
    expect(tags).toContain("site-settings");
  });
});

describe("tagsForTaxonomyChange", () => {
  it("busts the list and new slug for category", () => {
    const tags = tagsForTaxonomyChange({
      kind: "category",
      newSlug: "frontend",
    });
    expect(tags).toContain("categories");
    expect(tags).toContain("category:frontend");
  });

  it("busts the old slug on rename", () => {
    const tags = tagsForTaxonomyChange({
      kind: "category",
      oldSlug: "old",
      newSlug: "new",
    });
    expect(tags).toContain("category:old");
    expect(tags).toContain("category:new");
  });

  it("uses tag prefix for the tag kind", () => {
    const tags = tagsForTaxonomyChange({ kind: "tag", newSlug: "react" });
    expect(tags).toContain("tags");
    expect(tags).toContain("tag:react");
    expect(tags).not.toContain("tag:tag:react");
  });

  it("busts affected posts", () => {
    const tags = tagsForTaxonomyChange({
      kind: "category",
      newSlug: "frontend",
      affectedPostSlugs: ["hello", "world"],
    });
    expect(tags).toContain("posts");
    expect(tags).toContain("post:hello");
    expect(tags).toContain("post:world");
  });
});

describe("tagsForMediaReplacement", () => {
  it("invalidates both old and new media ids", () => {
    const tags = tagsForMediaReplacement({
      oldMediaIds: ["a"],
      newMediaIds: ["b"],
    });
    expect(tags).toContain("media:a");
    expect(tags).toContain("media:b");
  });

  it("busts affected posts and projects", () => {
    const tags = tagsForMediaReplacement({
      oldMediaIds: ["a"],
      newMediaIds: [],
      affectedPostSlugs: ["hello"],
      affectedProjectSlugs: ["proj"],
    });
    expect(tags).toContain("post:hello");
    expect(tags).toContain("project:proj");
  });
});