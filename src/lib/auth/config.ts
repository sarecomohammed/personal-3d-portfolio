/**
 * Auth.js (next-auth v5) configuration for the single-admin portfolio.
 *
 * ADR-0003:
 *   - Credentials provider only; the user is seeded via prisma/seed.ts.
 *   - JWT session strategy (encrypted JWE cookie) — no Session table in V1.
 *   - `tokenVersion` is embedded in the JWT and compared against the DB on
 *     every sensitive mutation, so bumping it in the DB invalidates every
 *     previously issued session (password rotation / sign-out everywhere).
 */
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

import { db } from "@/lib/db/client";
import { verifyPassword } from "@/lib/auth/password";
import { createRateLimiter } from "@/server/security/rate-limit";

export const AUTH_SESSION_MAX_AGE = 60 * 60 * 12; // 12 hours

/** Process-wide login limiter (5 attempts / minute per email+IP). */
const loginRateLimiter = createRateLimiter();

const GENERIC_CREDENTIALS_ERROR = new Error("INVALID_CREDENTIALS");

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt", maxAge: AUTH_SESSION_MAX_AGE },
  pages: { signIn: "/admin/login" },
  trustHost: true,
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(raw, request) {
        const email = typeof raw?.email === "string" ? raw.email.trim().toLowerCase() : "";
        const password = typeof raw?.password === "string" ? raw.password : "";
        if (!email || !password) throw GENERIC_CREDENTIALS_ERROR;

        // Rate limit per identifier+IP. Fail closed on limiter errors.
        const ipHeader = request?.headers?.get("x-forwarded-for") ?? "local";
        const ip = ipHeader.split(",")[0]!.trim();
        const limited = loginRateLimiter.hit("login", `${email}:${ip}`);
        if (!limited.allowed) throw new Error("TOO_MANY_ATTEMPTS");

        const user = await db.user.findUnique({ where: { email } });
        // Always run a verification pass to keep timing uniform for
        // unknown accounts.
        const stored = user?.passwordHash ?? "scrypt$16384$8$1$AAAA$AAAA";
        const result = verifyPassword(password, stored);
        if (!user || !result.ok) throw GENERIC_CREDENTIALS_ERROR;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          tokenVersion: user.tokenVersion,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.uid = user.id as string;
        token.tokenVersion = (user as { tokenVersion?: number }).tokenVersion ?? 1;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.uid) {
        session.user.id = token.uid as string;
        (session.user as { tokenVersion?: number }).tokenVersion =
          token.tokenVersion as number;
      }
      return session;
    },
  },
});
