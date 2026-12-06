import type { Metadata } from "next";
import RoomBrowser from "@/components/RoomBrowser";
import SectionHeading from "@/components/SectionHeading";
import { CATEGORIES } from "@/lib/constants";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Focus rooms",
  description: "Browse cozy focus rooms. Search, filter by category and sort by session length.",
};

export const dynamic = "force-dynamic";

// Server Component: reads the approved rooms from the database and hands them
// to RoomBrowser (a Client Component) for the live search / filter / sort.
export default async function RoomsPage() {
  const rooms = await prisma.room.findMany({
    where: { status: "APPROVED" },
    orderBy: { name: "asc" },
    select: {
      id: true, slug: true, name: true, emoji: true, tagline: true, category: true,
      focusMinutes: true, breakMinutes: true, intensity: true, image: true,
    },
  });

  return (
    <div className="flex flex-col gap-8">
      <SectionHeading
        as="h1"
        eyebrow="Chapter II · the little worlds"
        title="Where do you want to focus today?"
        subtitle="Each room has its own mood, sounds and timer preset. Search, filter or sort to find your vibe."
      />
      <RoomBrowser rooms={rooms} categories={CATEGORIES} />
    </div>
  );
}
