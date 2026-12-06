import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiUser, serverError } from "@/lib/authz";

/** GET /api/admin/users  ADMIN only. `select` makes sure passwordHash is never sent. */
export async function GET() {
  try {
    const { response } = await apiUser(["ADMIN"]);
    if (response) return response;
    const users = await prisma.user.findMany({
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        _count: { select: { tasks: true, sessions: true, curatedRooms: true } },
      },
    });
    return NextResponse.json({ users });
  } catch (err) {
    return serverError(err);
  }
}
