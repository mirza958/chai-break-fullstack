import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import RoomForm from "@/components/RoomForm";
import SectionHeading from "@/components/SectionHeading";
import { requireRole } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { canManageRoom } from "@/lib/rooms";
import { objectId } from "@/lib/validation";

export const metadata: Metadata = { title: "Edit room" };

// Ownership check: a curator can only open the edit page of THEIR rooms.
// Another curator's room id in the URL -> 404. Admins can edit any room.
export default async function EditRoomPage({ params }: PageProps<"/curator/rooms/[id]/edit">) {
  const { id } = await params;
  const user = await requireRole(["CURATOR", "ADMIN"], `/curator/rooms/${id}/edit`);
  if (!objectId.safeParse(id).success) notFound();
  const room = await prisma.room.findUnique({ where: { id } });
  if (!room || !canManageRoom(room, user)) notFound();

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <Link href={user.role === "ADMIN" ? "/admin/rooms" : "/curator"} className="w-fit text-sm font-semibold text-ink/70 hover:text-ink">← Back</Link>
      <SectionHeading as="h1" eyebrow="curator studio" title={`Edit ${room.emoji} ${room.name}`} />
      <RoomForm isAdmin={user.role === "ADMIN"} room={room} />
    </div>
  );
}
