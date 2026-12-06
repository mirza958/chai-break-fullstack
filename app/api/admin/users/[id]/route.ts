import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiUser, jsonError, readJson, serverError } from "@/lib/authz";
import { fieldErrors, objectId, roleSchema } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };

/** PATCH /api/admin/users/:id  { role }  ADMIN only. Promote/demote a user. */
export async function PATCH(req: Request, { params }: Ctx) {
  try {
    const { user: admin, response } = await apiUser(["ADMIN"]);
    if (response) return response;
    const { id } = await params;
    if (!objectId.safeParse(id).success) return jsonError("User not found", 404);
    if (id === admin.id) return jsonError("You can't change your own role", 400);

    const body = await readJson(req);
    if (!body) return jsonError("Body must be valid JSON", 400);
    const parsed = roleSchema.safeParse(body);
    if (!parsed.success) return jsonError("Invalid role", 400, fieldErrors(parsed.error));

    const exists = await prisma.user.findUnique({ where: { id }, select: { id: true } });
    if (!exists) return jsonError("User not found", 404);

    const user = await prisma.user.update({
      where: { id },
      data: { role: parsed.data.role },
      select: { id: true, name: true, email: true, role: true },
    });
    return NextResponse.json({ user });
  } catch (err) {
    return serverError(err);
  }
}
