import { redirect } from "next/navigation";
import { auth as getSession } from "@/lib/auth/config";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Edge proxy (Next.js 15 proxy.ts convention, formerly middleware).
 *
 * Fast-path gate for /admin: unauthenticated visitors are redirected to the
 * login page before any admin shell renders. The authoritative check remains
 * `requireAdmin()` server-side (defense in depth) — this only avoids
 * rendering protected shells for anonymous traffic.
 */
export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");
  const isLoginPage = pathname === "/admin/login";
  const isAuthApi = pathname.startsWith("/api/auth");

  if (!isAdminRoute || isAuthApi) {
    return NextResponse.next();
  }

  const session = await getSession();
  if (!session?.user) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = "";
    if (!isLoginPage) {
      return NextResponse.redirect(url);
    }
  }
  if (isLoginPage && session?.user) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/auth/:path*"],
};

void redirect;
