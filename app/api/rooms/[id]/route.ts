import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiUser, getCurrentUser, jsonError, readJson, serverError } from "@/lib/authz";
import { canManageRoom, publicRoomSelect, uniqueSlug } from "@/lib/rooms";
import { fieldErrors, objectId, roomUpdateSchema } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };

/** Finds the room, or returns the right error response. */
async function loadRoom(id: string) {
  if (!objectId.safeParse(id).success) return { response: jsonError("Room not found", 404) };
  const room = await prisma.room.findUnique({ where: { id } });
  if (!room) return { response: jsonError("Room not found", 404) };
  return { room };
}

/** GET /api/rooms/:id  Public for approved rooms. Pending rooms: only their curator or an admin. */
export async function GET(_req: Request, { params }: Ctx) {
  try {
    const { id } = await params;
    const { room, response } = await loadRoom(id);
    if (response) return response;

    if (room.status !== "APPROVED") {
      const user = await getCurrentUser();
      if (!user || !canManageRoom(room, user)) return jsonError("Room not found", 404);
    }
    const full = await prisma.room.findUnique({ where: { id }, select: publicRoomSelect });
    return NextResponse.json({ room: full });
  } catch (err) {
    return serverError(err);
  }
}

/** PATCH /api/rooms/:id  The room's curator or an admin. Only admins can change status. */
export async function PATCH(req: Request, { params }: Ctx) {
  try {
    const { user, response: authFail } = await apiUser(["CURATOR", "ADMIN"]);
    if (authFail) return authFail;
    const { id } = await params;
    const { room, response } = await loadRoom(id);
    if (response) return response;
    if (!canManageRoom(room, user)) return jsonError("You can only edit rooms you created", 403);

    const body = await readJson(req);
    if (!body) return jsonError("Body must be valid JSON", 400);
    const parsed = roomUpdateSchema.safeParse(body);
    if (!parsed.success) return jsonError("Invalid room data", 400, fieldErrors(parsed.error));
    if (parsed.data.status && user.role !== "ADMIN") {
      return jsonError("Only admins can approve or reject rooms", 403);
    }

    const { status, ...fields } = parsed.data;
    const updated = await prisma.room.update({
      where: { id },
      data: {
        ...fields,
        ...(fields.name ? { slug: await uniqueSlug(fields.name, id) } : {}),
        // admins may set any status; a curator's edit goes back for approval
        status: user.role === "ADMIN" ? (status ?? room.status) : "PENDING",
      },
      select: publicRoomSelect,
    });
    return NextResponse.json({ room: updated });
  } catch (err) {
    return serverError(err);
  }
}

/** DELETE /api/rooms/:id  The room's curator or an admin. */
export async function DELETE(_req: Request, { params }: Ctx) {
  try {
    const { user, response: authFail } = await apiUser(["CURATOR", "ADMIN"]);
    if (authFail) return authFail;
    const { id } = await params;
    const { room, response } = await loadRoom(id);
    if (response) return response;
    if (!canManageRoom(room, user)) return jsonError("You can only delete rooms you created", 403);

    await prisma.room.delete({ where: { id } });
    return NextResponse.json({ message: "Room deleted" });
  } catch (err) {
    return serverError(err);
  }
}
