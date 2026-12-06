import type { Metadata } from "next";
import Button from "@/components/Button";
import EmptyState from "@/components/EmptyState";
import RoomCard from "@/components/RoomCard";
import SectionHeading from "@/components/SectionHeading";
import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Saved rooms" };

// Reads the many-to-many relation: the rooms this user has saved.
export default async function SavedRoomsPage() {
  const user = await requireUser("/dashboard/saved");
  const me = await prisma.user.findUnique({
    where: { id: user.id },
    select: { savedRooms: { where: { status: "APPROVED" }, orderBy: { name: "asc" } } },
  });
  const rooms = me?.savedRooms ?? [];

  return (
    <div className="flex flex-col gap-8">
      <SectionHeading as="h1" eyebrow="favourites" title="Your saved rooms 💛" subtitle="Rooms you saved for later." />
      {rooms.length === 0 ? (
        <EmptyState emoji="🤍" title="No saved rooms yet" message="Open any room and press 'Save room'." action={<Button href="/rooms">Browse rooms</Button>} />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {rooms.map((r) => <RoomCard key={r.id} room={r} />)}
        </div>
      )}
    </div>
  );
}
