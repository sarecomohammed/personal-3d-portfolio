/**
 * Server-side session helpers.
 *
 * `requireAdmin()` is the gate every admin Server Component, Server Action
 * and mutation Route Handler must call. It verifies the Auth.js session AND
 * re-checks `tokenVersion` against the database so bumped versions
 * invalidate live cookies immediately (ARCHITECTURE §9).
 */
import { auth } from "@/lib/auth/config";
import { db } from "@/lib/db/client";

export interface AdminSession {
  userId: string;
  email: string;
  name: string;
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const session = await auth();
  const user = session?.user;
  if (!user?.id || !user.email) return null;

  const row = await db.user.findUnique({
    where: { id: user.id },
    select: { id: true, email: true, name: true, tokenVersion: true },
  });
  if (!row) return null;

  const sessionVersion = (user as { tokenVersion?: number }).tokenVersion ?? 1;
  if (row.tokenVersion !== sessionVersion) return null;

  return { userId: row.id, email: row.email, name: row.name };
}

export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) {
    throw new Error("UNAUTHORIZED");
  }
  return session;
}
