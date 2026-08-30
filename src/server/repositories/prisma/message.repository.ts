import type { Prisma } from "@prisma/client";

import type { PrismaTx } from "@/server/repositories/prisma/_shared";

/**
 * Repository for the message/communication namespace.
 *
 * Reserved for a future private messaging feature (e.g. admin-to-user
 * threads). For now this just exposes a stub so the directory layout
 * matches the rest of the repositories and the revalidation outbox can
 * reference it without conditional imports.
 */

export const messageRepository = {
  /** Placeholder — to be filled in by a later phase. */
  async noop(db: PrismaTx, _args?: Prisma.InputJsonValue): Promise<void> {
    void db;
  },
};

export type MessageRepository = typeof messageRepository;