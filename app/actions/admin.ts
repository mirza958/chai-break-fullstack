"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { actionUser, AuthzError } from "@/lib/authz";
import { objectId, roleSchema } from "@/lib/validation";

/** ADMIN only: change another user's role (e.g. make someone a CURATOR). */
export async function changeUserRole(userId: string, formData: FormData) {
  const admin = await actionUser(["ADMIN"]);
  if (!objectId.safeParse(userId).success) throw new AuthzError("User not found.");
  if (userId === admin.id) throw new AuthzError("You can't change your own role.");
  const parsed = roleSchema.safeParse({ role: formData.get("role") });
  if (!parsed.success) throw new AuthzError("Invalid role.");

  await prisma.user.update({ where: { id: userId }, data: { role: parsed.data.role } });
  revalidatePath("/admin/users");
}
