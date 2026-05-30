// file: middleware.ts

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const token = await getToken({
    req,
    secret: process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET,
  });

  const isLoggedIn = !!token;
  const role = token?.role as string | undefined;

  const isAdminRoute = pathname.startsWith("/admin");
  const isAdminLogin = pathname === "/admin/login";
  const isUserProtectedRoute =
    pathname.startsWith("/settings") ||
    pathname.startsWith("/feeds") ||
    pathname.startsWith("/jobs") ||
    pathname.startsWith("/directory") ||
    pathname.startsWith("/messages") ||
    pathname.startsWith("/profile");

  if (isAdminLogin) {
    if (isLoggedIn && role === "admin") {
      return NextResponse.redirect(new URL("/admin/dashboard", req.url));
    }

    return NextResponse.next();
  }

  if (isAdminRoute) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/admin/login", req.url));
    }

    if (role !== "admin") {
      return NextResponse.redirect(new URL("/feeds", req.url));
    }

    return NextResponse.next();
  }

  if (isUserProtectedRoute) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/settings/:path*",
    "/feeds/:path*",
    "/jobs/:path*",
    "/directory/:path*",
    "/messages/:path*",
    "/profile/:path*",
  ],
};