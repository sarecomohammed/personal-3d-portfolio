import { describe, expect, it } from "vitest";
import {
  collapsePath,
  isPublicPath,
  normalisePath,
} from "@/domains/analytics/path";

describe("normalisePath", () => {
  it("lower-cases the path", () => {
    expect(
      normalisePath({ pathname: "/Blog/Post-1" }).path,
    ).toBe("/blog/post-1");
  });

  it("strips the search and hash but echoes them back to the caller", () => {
    const r = normalisePath({
      pathname: "/about",
      search: "?email=ada@example.com",
      hash: "#section",
    });
    expect(r.path).toBe("/about");
    expect(r.search).toBe("?email=ada@example.com");
    expect(r.hash).toBe("#section");
  });

  it("returns / when the input is empty or invalid", () => {
    expect(normalisePath({ pathname: "" }).path).toBe("/");
    expect(normalisePath({ pathname: "/.." }).path).toBe("/");
    expect(normalisePath({ pathname: "/foo/../../etc" }).path).toBe("/");
  });

  it("rejects overly long paths", () => {
    const huge = "/" + "a".repeat(1024);
    expect(normalisePath({ pathname: huge }).path).toBe("/");
  });

  it("ensures the path starts with /", () => {
    expect(normalisePath({ pathname: "about" }).path).toBe("/about");
  });
});

describe("isPublicPath", () => {
  it("accepts the documented public paths", () => {
    for (const p of [
      "/",
      "/about",
      "/experience",
      "/projects",
      "/projects/calculator",
      "/blog",
      "/blog/post-1",
      "/blog/category/tech",
      "/blog/tag/web",
      "/contact",
      "/privacy",
    ]) {
      expect(isPublicPath(p)).toBe(true);
    }
  });

  it("rejects admin paths", () => {
    expect(isPublicPath("/admin")).toBe(false);
    expect(isPublicPath("/admin/posts")).toBe(false);
  });

  it("rejects arbitrary paths", () => {
    expect(isPublicPath("/wp-admin")).toBe(false);
    expect(isPublicPath("/api/secret")).toBe(false);
  });
});

describe("collapsePath", () => {
  it("returns / for any admin path", () => {
    expect(collapsePath("/admin")).toBe("/");
    expect(collapsePath("/admin/posts/abc")).toBe("/");
  });

  it("preserves public paths", () => {
    expect(collapsePath("/blog/post-1")).toBe("/blog/post-1");
  });

  it("returns / for unknown paths", () => {
    expect(collapsePath("/wp-admin")).toBe("/");
  });
});