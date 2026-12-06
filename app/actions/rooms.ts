"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { actionUser, AuthzError } from "@/lib/authz";
import { canManageRoom, uniqueSlug } from "@/lib/rooms";
import { fieldErrors, objectId, reviewSchema, roomSchema, roomStatusSchema } from "@/lib/validation";
import { formValues, splitList, type FormState } from "@/lib/form";

function parseRoomForm(values: Record<string, string>) {
  return roomSchema.safeParse({
    ...values,
    sounds: splitList(values.sounds),
    bestFor: splitList(values.bestFor),
  });
}

async function findRoom(roomId: string) {
  if (!objectId.safeParse(roomId).success) return null;
  return prisma.room.findUnique({ where: { id: roomId } });
}

/** CURATOR or ADMIN creates a room. Curator rooms wait for admin approval. */
export async function createRoom(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData);
  try {
    const user = await actionUser(["CURATOR", "ADMIN"]);
    const parsed = parseRoomForm(values);
    if (!parsed.success) return { errors: fieldErrors(parsed.error), values };

    await prisma.room.create({
      data: {
        ...parsed.data,
        slug: await uniqueSlug(parsed.data.name),
        status: user.role === "ADMIN" ? "APPROVED" : "PENDING",
        curatorId: user.id,
      },
    });
  } catch (err) {
    if (err instanceof AuthzError) return { message: err.message, values };
    throw err;
  }
  revalidatePath("/", "layout");
  redirect("/curator?created=1");
}

/** Owner curator or admin edits a room. A curator's edit sends it back for approval. */
export async function updateRoom(roomId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData);
  try {
    const user = await actionUser(["CURATOR", "ADMIN"]);
    const room = await findRoom(roomId);
    if (!room) return { message: "Room not found." };
    if (!canManageRoom(room, user)) return { message: "You can only edit rooms you created." };

    const parsed = parseRoomForm(values);
    if (!parsed.success) return { errors: fieldErrors(parsed.error), values };

    await prisma.room.update({
      where: { id: room.id },
      data: {
        ...parsed.data,
        slug: await uniqueSlug(parsed.data.name, room.id),
        status: user.role === "ADMIN" ? room.status : "PENDING",
      },
    });
  } catch (err) {
    if (err instanceof AuthzError) return { message: err.message, values };
    throw err;
  }
  revalidatePath("/", "layout");
  redirect("/curator?updated=1");
}

export async function deleteRoom(roomId: string) {
  const user = await actionUser(["CURATOR", "ADMIN"]);
  const room = await findRoom(roomId);
  if (!room) throw new AuthzError("Room not found.");
  if (!canManageRoom(room, user)) throw new AuthzError("You can only delete rooms you created.");
  await prisma.room.delete({ where: { id: room.id } });
  revalidatePath("/", "layout");
}

/** ADMIN only: approve or reject a curator's room. */
export async function setRoomStatus(roomId: string, status: string) {
  await actionUser(["ADMIN"]);
  const parsed = roomStatusSchema.safeParse(status);
  if (!parsed.success) throw new AuthzError("Invalid status.");
  const room = await findRoom(roomId);
  if (!room) throw new AuthzError("Room not found.");
  await prisma.room.update({ where: { id: room.id }, data: { status: parsed.data } });
  revalidatePath("/", "layout");
}

/** Any logged-in user saves / unsaves a room (the many-to-many relation). */
export async function toggleSaveRoom(roomId: string) {
  const user = await actionUser();
  const room = await findRoom(roomId);
  if (!room || room.status !== "APPROVED") throw new AuthzError("Room not found.");
  const saved = room.savedByIds.includes(user.id);
  await prisma.user.update({
    where: { id: user.id },
    data: { savedRooms: saved ? { disconnect: { id: room.id } } : { connect: { id: room.id } } },
  });
  revalidatePath("/", "layout");
}

/** Any logged-in user reviews a room once (writing again updates their review). */
export async function addReview(roomId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData);
  try {
    const user = await actionUser();
    const room = await findRoom(roomId);
    if (!room || room.status !== "APPROVED") return { message: "Room not found." };
    const parsed = reviewSchema.safeParse(values);
    if (!parsed.success) return { errors: fieldErrors(parsed.error), values };

    await prisma.review.upsert({
      where: { userId_roomId: { userId: user.id, roomId: room.id } },
      create: { ...parsed.data, userId: user.id, roomId: room.id },
      update: parsed.data,
    });
    revalidatePath(`/rooms/${room.slug}`);
    return { ok: true, message: "Thanks! Your review is saved ⭐" };
  } catch (err) {
    if (err instanceof AuthzError) return { message: err.message, values };
    throw err;
  }
}
