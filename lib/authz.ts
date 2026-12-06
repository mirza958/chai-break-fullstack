import "server-only";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import type { AppRole } from "@/lib/constants";

// Server-side authorisation helpers.
// The proxy is only the FIRST check. Every page, Server Action and API route
// calls one of these again, because hiding a button is not security.

export type SessionUser = { id: string; role: AppRole; name?: string | null; email?: string | null };

export async function getCurrentUser(): Promise<SessionUser | null> {
  const session = await auth();
  return session?.user?.id ? (session.user as SessionUser) : null;
}

/** For pages: not logged in -> /login?callbackUrl=... */
export async function requireUser(callbackUrl = "/dashboard"): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  return user;
}

/** For pages: logged in but wrong role -> /forbidden */
export async function requireRole(roles: AppRole[], callbackUrl: string): Promise<SessionUser> {
  const user = await requireUser(callbackUrl);
  if (!roles.includes(user.role)) redirect("/forbidden");
  return user;
}

/** For Server Actions: throws instead of redirecting, the action turns it into a message. */
export async function actionUser(roles?: AppRole[]): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) throw new AuthzError("Please log in first.");
  if (roles && !roles.includes(user.role)) throw new AuthzError("You don't have permission to do that.");
  return user;
}

export class AuthzError extends Error {}

/**
 * For API routes. Returns the user, or a ready JSON response:
 * 401 when not logged in, 403 when logged in with the wrong role.
 */
export async function apiUser(
  roles?: AppRole[],
): Promise<{ user: SessionUser; response?: never } | { user?: never; response: NextResponse }> {
  const user = await getCurrentUser();
  if (!user) return { response: jsonError("You need to log in first", 401) };
  if (roles && !roles.includes(user.role)) {
    return { response: jsonError("You don't have permission to do this", 403) };
  }
  return { user };
}

/** Every API error has the same shape: { "error": "message" } */
export function jsonError(message: string, status: number, details?: Record<string, string>) {
  return NextResponse.json(details ? { error: message, details } : { error: message }, { status });
}

/** Unknown errors: log the real error on the server, send a calm 500 to the client (no stack trace). */
export function serverError(err: unknown) {
  console.error("[api]", err);
  return jsonError("Something went wrong on our side. Please try again.", 500);
}

/** Safely read a JSON body. Bad JSON -> null (the route answers 400). */
export async function readJson(req: Request): Promise<unknown | null> {
  try {
    return await req.json();
  } catch {
    return null;
  }
}
