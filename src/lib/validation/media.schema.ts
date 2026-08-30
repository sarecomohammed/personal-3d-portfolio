import { z } from "zod";
import { boundedInt, longString, shortString } from "./zod-helpers";

export const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
  "image/svg+xml",
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "audio/mpeg",
  "audio/ogg",
  "audio/wav",
  "application/pdf",
] as const;
export type AllowedMimeType = (typeof ALLOWED_MIME_TYPES)[number];

export function isAllowedMimeType(value: string): value is AllowedMimeType {
  return (ALLOWED_MIME_TYPES as readonly string[]).includes(value);
}

export const mediaKindSchema = z.enum([
  "IMAGE",
  "VIDEO",
  "AUDIO",
  "DOCUMENT",
  "OTHER",
]);

export const mediaUploadInputSchema = z.object({
  filename: shortString(260),
  mimeType: z.string().refine(isAllowedMimeType, {
    message: "unsupported MIME type",
  }),
  sizeBytes: z.number().int().min(1).max(50 * 1024 * 1024),
  alt: longString(500).optional(),
  caption: longString(500).optional(),
  provider: shortString(40).default("default"),
  folder: shortString(120).default("uploads"),
});

export type MediaUploadInput = z.infer<typeof mediaUploadInputSchema>;

export const mediaUpdateSchema = z.object({
  id: z.string().uuid(),
  alt: longString(500).optional(),
  caption: longString(500).optional(),
  folder: shortString(120).optional(),
});

export type MediaUpdateInput = z.infer<typeof mediaUpdateSchema>;

export const mediaListQuerySchema = z.object({
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(100).default(25),
  kind: mediaKindSchema.optional(),
  q: z.string().max(200).optional(),
  minUsage: boundedInt(1000).optional(),
});

export type MediaListQuery = z.infer<typeof mediaListQuerySchema>;