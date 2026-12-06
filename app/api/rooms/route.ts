import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { apiUser, getCurrentUser, jsonError, readJson, serverError } from "@/lib/authz";
import { CATEGORIES } from "@/lib/constants";
import { publicRoomSelect, uniqueSlug } from "@/lib/rooms";
import { fieldErrors, roomSchema, roomStatusSchema } from "@/lib/validation";

const listQuery = z.object({
  q: z.string().trim().max(60).optional(),
  category: z.enum(CATEGORIES).optional(),
  status: roomStatusSchema.optional(), // admins only
  page: z.coerce.number("page must be a number").int().min(1, "page starts at 1").default(1),
  limit: z.coerce.number("limit must be a number").int().min(1).max(50, "limit can be at most 50").default(9),
});

/**
 * GET /api/rooms?q=rain&category=Study&page=1&limit=9
 * Public. Everyone sees APPROVED rooms; admins may also pass ?status=PENDING.
 */
export async function GET(req: NextRequest) {
  try {
    const params = Object.fromEntries(req.nextUrl.searchParams);
    const parsed = listQuery.safeParse(params);
    if (!parsed.success) return jsonError("Invalid query parameters", 400, fieldErrors(parsed.error));
    const { q, category, status, page, limit } = parsed.data;

    const user = await getCurrentUser();
    if (status && status !== "APPROVED" && user?.role !== "ADMIN") {
      return jsonError("Only admins can list rooms that aren't approved", 403);
    }

    const where: Prisma.RoomWhereInput = {
      status: status ?? "APPROVED",
      ...(category ? { category } : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { tagline: { contains: q, mode: "insensitive" } },
              { description: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    };

    const [total, rooms] = await Promise.all([
      prisma.room.count({ where }),
      prisma.room.findMany({
        where,
        select: publicRoomSelect,
        orderBy: { name: "asc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return NextResponse.json({ rooms, page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) });
  } catch (err) {
    return serverError(err);
  }
}

/** POST /api/rooms  (CURATOR or ADMIN) creates a room. Curator rooms start as PENDING. */
export async function POST(req: Request) {
  try {
    const { user, response } = await apiUser(["CURATOR", "ADMIN"]);
    if (response) return response;

    const body = await readJson(req);
    if (!body) return jsonError("Body must be valid JSON", 400);
    const parsed = roomSchema.safeParse(body);
    if (!parsed.success) return jsonError("Invalid room data", 400, fieldErrors(parsed.error));

    const room = await prisma.room.create({
      data: {
        ...parsed.data,
        slug: await uniqueSlug(parsed.data.name),
        status: user.role === "ADMIN" ? "APPROVED" : "PENDING",
        curatorId: user.id,
      },
      select: publicRoomSelect,
    });
    return NextResponse.json({ room }, { status: 201 });
  } catch (err) {
    return serverError(err);
  }
}
