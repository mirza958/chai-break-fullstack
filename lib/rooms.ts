import { prisma } from "@/lib/prisma";
import type { SessionUser } from "@/lib/authz";

/** "Rainy Lahore Night" -> "rainy-lahore-night" (adds -2, -3 ... if taken) */
export async function uniqueSlug(name: string, ignoreId?: string) {
  const base =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "room";
  let slug = base;
  for (let n = 2; ; n++) {
    const clash = await prisma.room.findUnique({ where: { slug }, select: { id: true } });
    if (!clash || clash.id === ignoreId) return slug;
    slug = `${base}-${n}`;
  }
}

/** Admins can manage every room. Curators only the rooms they created. */
export function canManageRoom(room: { curatorId: string | null }, user: SessionUser) {
  return user.role === "ADMIN" || (user.role === "CURATOR" && room.curatorId === user.id);
}

/** Fields that are safe to send to anyone (no internal ids of other users). */
export const publicRoomSelect = {
  id: true,
  slug: true,
  name: true,
  emoji: true,
  tagline: true,
  description: true,
  category: true,
  focusMinutes: true,
  breakMinutes: true,
  longBreakMinutes: true,
  intensity: true,
  sounds: true,
  bestFor: true,
  image: true,
  status: true,
  createdAt: true,
  curator: { select: { name: true } },
} as const;
