import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/auth.config";
import { homeFor } from "@/lib/constants";

// The proxy runs BEFORE a page loads. It is our first line of defence:
//  - logged out + protected page   -> /login?callbackUrl=<page they wanted>
//  - logged in  + /login /register -> their own dashboard
//  - wrong role + /admin or /curator -> /forbidden
// Pages, Server Actions and API routes still check again on their own.
const { auth } = NextAuth(authConfig);

const PROTECTED = ["/dashboard", "/curator", "/admin"];

function startsWith(path: string, base: string) {
  return path === base || path.startsWith(base + "/");
}

export default auth((req) => {
  const { pathname, search, origin } = req.nextUrl;
  const user = req.auth?.user;

  // 1. not logged in and trying to open a protected page
  if (!user && PROTECTED.some((p) => startsWith(pathname, p))) {
    const login = new URL("/login", origin);
    login.searchParams.set("callbackUrl", pathname + search);
    return NextResponse.redirect(login);
  }

  if (user) {
    // 2. already logged in, no need to see login/register again
    if (pathname === "/login" || pathname === "/register") {
      return NextResponse.redirect(new URL(homeFor(user.role), origin));
    }
    // 3. role checks
    if (startsWith(pathname, "/admin") && user.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/forbidden", origin));
    }
    if (startsWith(pathname, "/curator") && user.role !== "CURATOR" && user.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/forbidden", origin));
    }
  }

  return NextResponse.next();
});

// only run the proxy on these paths (API routes check auth themselves and answer with JSON)
export const config = {
  matcher: ["/dashboard/:path*", "/curator/:path*", "/admin/:path*", "/login", "/register"],
};
