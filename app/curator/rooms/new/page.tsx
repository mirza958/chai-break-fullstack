import type { Metadata } from "next";
import Link from "next/link";
import RoomForm from "@/components/RoomForm";
import SectionHeading from "@/components/SectionHeading";
import { requireRole } from "@/lib/authz";

export const metadata: Metadata = { title: "New room" };

export default async function NewRoomPage() {
  const user = await requireRole(["CURATOR", "ADMIN"], "/curator/rooms/new");
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <Link href="/curator" className="w-fit text-sm font-semibold text-ink/70 hover:text-ink">← My rooms</Link>
      <SectionHeading as="h1" eyebrow="curator studio" title="Create a focus room ✨" />
      <RoomForm isAdmin={user.role === "ADMIN"} />
    </div>
  );
}
