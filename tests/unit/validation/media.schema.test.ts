import { describe, expect, it } from "vitest";
import {
  ALLOWED_MIME_TYPES,
  isAllowedMimeType,
  mediaKindSchema,
  mediaListQuerySchema,
  mediaUpdateSchema,
  mediaUploadInputSchema,
} from "@/lib/validation/media.schema";

describe("mediaMimeType allowlist", () => {
  it("rejects executable / html types", () => {
    expect(isAllowedMimeType("text/html")).toBe(false);
    expect(isAllowedMimeType("application/javascript")).toBe(false);
    expect(isAllowedMimeType("application/x-msdownload")).toBe(false);
  });

  it("accepts known image and media types", () => {
    expect(isAllowedMimeType("image/png")).toBe(true);
    expect(isAllowedMimeType("video/mp4")).toBe(true);
    expect(isAllowedMimeType("application/pdf")).toBe(true);
  });

  it("has no overlap with executable extensions in MIME list", () => {
    const dangerous = [
      "text/html",
      "application/javascript",
      "application/x-msdownload",
    ];
    for (const d of dangerous) {
      expect((ALLOWED_MIME_TYPES as readonly string[]).includes(d)).toBe(
        false,
      );
    }
  });
});

describe("mediaKindSchema", () => {
  it("accepts the documented kinds", () => {
    expect(mediaKindSchema.parse("IMAGE")).toBe("IMAGE");
    expect(mediaKindSchema.parse("VIDEO")).toBe("VIDEO");
    expect(mediaKindSchema.parse("AUDIO")).toBe("AUDIO");
    expect(mediaKindSchema.parse("DOCUMENT")).toBe("DOCUMENT");
    expect(mediaKindSchema.parse("OTHER")).toBe("OTHER");
  });
  it("rejects unknown kinds", () => {
    expect(() => mediaKindSchema.parse("SPREADSHEET")).toThrow();
  });
});

describe("mediaUploadInputSchema", () => {
  it("accepts a valid image upload payload", () => {
    const parsed = mediaUploadInputSchema.parse({
      filename: "cover.png",
      mimeType: "image/png",
      sizeBytes: 1024,
    });
    expect(parsed.provider).toBe("default");
    expect(parsed.folder).toBe("uploads");
  });

  it("rejects oversized payloads", () => {
    expect(() =>
      mediaUploadInputSchema.parse({
        filename: "huge.bin",
        mimeType: "application/pdf",
        sizeBytes: 60 * 1024 * 1024,
      }),
    ).toThrow();
  });

  it("rejects mime types outside the allowlist", () => {
    expect(() =>
      mediaUploadInputSchema.parse({
        filename: "evil.html",
        mimeType: "text/html",
        sizeBytes: 100,
      }),
    ).toThrow();
  });
});

describe("mediaUpdateSchema", () => {
  it("requires id", () => {
    expect(() => mediaUpdateSchema.parse({ alt: "hi" })).toThrow();
    const parsed = mediaUpdateSchema.parse({
      id: "123e4567-e89b-12d3-a456-426614174000",
      alt: "  trimmed  ",
    });
    expect(parsed.alt).toBe("trimmed");
  });
});

describe("mediaListQuerySchema", () => {
  it("applies defaults", () => {
    const parsed = mediaListQuerySchema.parse({});
    expect(parsed.page).toBe(1);
    expect(parsed.pageSize).toBe(25);
  });

  it("caps pageSize at 100", () => {
    expect(() => mediaListQuerySchema.parse({ pageSize: 101 })).toThrow();
  });
});