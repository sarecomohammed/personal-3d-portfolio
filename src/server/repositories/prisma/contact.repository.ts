import type { Prisma } from "@prisma/client";

import type { PrismaTx } from "@/server/repositories/prisma/_shared";

/**
 * ContactMessage repository.
 *
 * Admin-only reads; writes happen through the public contact form.
 * Status transitions (READ/ARCHIVED/UNREAD) live here so the admin UI
 * doesn't have to encode business rules.
 */

export const CONTACT_ADMIN_SELECT = {
  id: true,
  name: true,
  email: true,
  phone: true,
  company: true,
  subject: true,
  message: true,
  serviceInterest: true,
  status: true,
  readAt: true,
  archivedAt: true,
  notificationStatus: true,
  notificationAttempts: true,
  notificationSentAt: true,
  notificationLastTried: true,
  notificationNextTryAt: true,
  notificationErrorCode: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.ContactMessageSelect;

export type ContactMessageAdmin = Prisma.ContactMessageGetPayload<{
  select: typeof CONTACT_ADMIN_SELECT;
}>;

export type CreateContactMessageInput = {
  name: string;
  email: string;
  phone?: string | null;
  company?: string | null;
  subject: string;
  message: string;
  serviceInterest?: string | null;
};

export async function createContactMessage(
  db: PrismaTx,
  input: CreateContactMessageInput,
): Promise<{ id: string; createdAt: Date }> {
  const created = await db.contactMessage.create({
    data: {
      name: input.name,
      email: input.email,
      phone: input.phone ?? null,
      company: input.company ?? null,
      subject: input.subject,
      message: input.message,
      serviceInterest: input.serviceInterest ?? null,
    },
    select: { id: true, createdAt: true },
  });
  return created;
}

export async function listContactMessages(
  db: PrismaTx,
  input: {
    status?: "UNREAD" | "READ" | "ARCHIVED";
    cursor?: string | null;
    limit?: number;
  } = {},
): Promise<{ items: ContactMessageAdmin[]; nextCursor: string | null }> {
  const limit = Math.min(Math.max(input.limit ?? 20, 1), 100);
  const items = await db.contactMessage.findMany({
    where: input.status ? { status: input.status } : undefined,
    select: CONTACT_ADMIN_SELECT,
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

export async function findContactMessageById(
  db: PrismaTx,
  id: string,
): Promise<ContactMessageAdmin | null> {
  return db.contactMessage.findUnique({
    where: { id },
    select: CONTACT_ADMIN_SELECT,
  });
}

export async function countUnread(db: PrismaTx): Promise<number> {
  return db.contactMessage.count({ where: { status: "UNREAD" } });
}

export async function markRead(
  db: PrismaTx,
  id: string,
): Promise<ContactMessageAdmin> {
  return db.contactMessage.update({
    where: { id },
    data: { status: "READ", readAt: new Date() },
    select: CONTACT_ADMIN_SELECT,
  });
}

export async function markUnread(
  db: PrismaTx,
  id: string,
): Promise<ContactMessageAdmin> {
  return db.contactMessage.update({
    where: { id },
    data: { status: "UNREAD", readAt: null },
    select: CONTACT_ADMIN_SELECT,
  });
}

export async function archiveContactMessage(
  db: PrismaTx,
  id: string,
): Promise<ContactMessageAdmin> {
  return db.contactMessage.update({
    where: { id },
    data: {
      status: "ARCHIVED",
      archivedAt: new Date(),
      readAt: undefined,
    },
    select: CONTACT_ADMIN_SELECT,
  });
}

export type RecordNotificationAttemptInput = {
  id: string;
  status: "PENDING" | "SENT" | "FAILED";
  errorCode?: string | null;
  nextTryAt?: Date | null;
};

export async function recordNotificationAttempt(
  db: PrismaTx,
  input: RecordNotificationAttemptInput,
): Promise<ContactMessageAdmin> {
  return db.$transaction(async (tx) => {
    const current = await tx.contactMessage.findUniqueOrThrow({
      where: { id: input.id },
      select: { notificationAttempts: true },
    });
    return tx.contactMessage.update({
      where: { id: input.id },
      data: {
        notificationStatus: input.status,
        notificationAttempts: current.notificationAttempts + 1,
        notificationLastTried: new Date(),
        notificationNextTryAt: input.nextTryAt ?? null,
        notificationErrorCode: input.errorCode ?? null,
        ...(input.status === "SENT" ? { notificationSentAt: new Date() } : {}),
      },
      select: CONTACT_ADMIN_SELECT,
    });
  });
}

export async function deleteContactMessage(
  db: PrismaTx,
  id: string,
): Promise<void> {
  await db.contactMessage.delete({ where: { id } });
}

export const contactMessageRepository = {
  createContactMessage,
  listContactMessages,
  findContactMessageById,
  countUnread,
  markRead,
  markUnread,
  archiveContactMessage,
  recordNotificationAttempt,
  deleteContactMessage,
};

export type ContactMessageRepository = typeof contactMessageRepository;