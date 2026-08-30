import type { Media, MediaKind, MediaState, Prisma } from "@prisma/client";

import type { PrismaTx } from "@/server/repositories/prisma/_shared";

/**
 * Media repository.
 *
 * `Media` rows store metadata about uploaded objects; the binary lives
 * in object storage. Writes happen on upload; transitions to
 * `PENDING_DELETE` and `DELETED` are owned by the reconciliation worker.
 */

export const MEDIA_ADMIN_SELECT = {
  id: true,
  storageKey: true,
  url: true,
  kind: true,
  state: true,
  mimeType: true,
  fileName: true,
  sizeBytes: true,
  checksumSha256: true,
  alt: true,
  width: true,
  height: true,
  durationMs: true,
  metadata: true,
  deleteAfter: true,
  deletedAt: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.MediaSelect;

export type MediaAdmin = Prisma.MediaGetPayload<{
  select: typeof MEDIA_ADMIN_SELECT;
}>;

export type RegisterMediaInput = {
  storageKey: string;
  url: string;
  kind: MediaKind;
  mimeType: string;
  fileName: string;
  sizeBytes: bigint;
  checksumSha256?: string | null;
  alt?: string | null;
  width?: number | null;
  height?: number | null;
  durationMs?: number | null;
  metadata?: Prisma.InputJsonValue;
};

export async function registerMedia(
  db: PrismaTx,
  input: RegisterMediaInput,
): Promise<MediaAdmin> {
  return db.media.create({
    data: {
      storageKey: input.storageKey,
      url: input.url,
      kind: input.kind,
      mimeType: input.mimeType,
      fileName: input.fileName,
      sizeBytes: input.sizeBytes,
      checksumSha256: input.checksumSha256 ?? null,
      alt: input.alt ?? null,
      width: input.width ?? null,
      height: input.height ?? null,
      durationMs: input.durationMs ?? null,
      metadata: input.metadata ?? null,
    },
    select: MEDIA_ADMIN_SELECT,
  });
}

export async function findMediaById(
  db: PrismaTx,
  id: string,
): Promise<MediaAdmin | null> {
  return db.media.findUnique({
    where: { id },
    select: MEDIA_ADMIN_SELECT,
  });
}

export async function listActiveMedia(
  db: PrismaTx,
  input: { cursor?: string | null; limit?: number } = {},
): Promise<{ items: MediaAdmin[]; nextCursor: string | null }> {
  const limit = Math.min(Math.max(input.limit ?? 20, 1), 100);
  const items = await db.media.findMany({
    where: { state: "ACTIVE" },
    select: MEDIA_ADMIN_SELECT,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: limit + 1,
    ...(input.cursor ? { cursor: { id: input.cursor }, skip: 1 } : {}),
  });
  const hasMore = items.length > limit;
  const trimmed = hasMore ? items.slice(0, limit) : items;
  const last = trimmed.at(-1);
  return {
    items: trimmed,
    nextCursor: hasMore && last?.id ? last.id : null,
  };
}

export async function listMediaPendingDelete(
  db: PrismaTx,
  limit = 50,
): Promise<MediaAdmin[]> {
  return db.media.findMany({
    where: { state: "PENDING_DELETE" },
    select: MEDIA_ADMIN_SELECT,
    orderBy: { deleteAfter: "asc" },
    take: Math.min(Math.max(limit, 1), 200),
  });
}

export async function setMediaState(
  db: PrismaTx,
  id: string,
  state: MediaState,
  options: { deleteAfter?: Date | null } = {},
): Promise<Media> {
  return db.media.update({
    where: { id },
    data: {
      state,
      ...(options.deleteAfter !== undefined
        ? { deleteAfter: options.deleteAfter }
        : {}),
      ...(state === "DELETED" ? { deletedAt: new Date() } : {}),
    },
  });
}

export async function setMediaAlt(
  db: PrismaTx,
  id: string,
  alt: string | null,
): Promise<Media> {
  return db.media.update({ where: { id }, data: { alt } });
}

export const mediaRepository = {
  registerMedia,
  findMediaById,
  listActiveMedia,
  listMediaPendingDelete,
  setMediaState,
  setMediaAlt,
};

export type MediaRepository = typeof mediaRepository;