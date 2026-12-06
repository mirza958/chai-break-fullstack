import type { Metadata } from "next";
import Link from "next/link";
import Badge from "@/components/Badge";
import Button from "@/components/Button";
import EmptyState from "@/components/EmptyState";
import FormMessage from "@/components/FormMessage";
import RoomActions from "@/components/RoomActions";
import SectionHeading from "@/components/SectionHeading";
import { requireRole } from "@/lib/authz";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "My rooms (curator)" };

const statusColor = { APPROVED: "matcha", PENDING: "butter", REJECTED: "tomato" } as const;

// CURATOR area. A curator sees ONLY the rooms they created (admins see their own here too).
export default async function CuratorPage({ searchParams }: PageProps<"/curator">) {
  const user = await requireRole(["CURATOR", "ADMIN"], "/curator");
  const { created, updated } = await searchParams;

  const rooms = await prisma.room.findMany({
    where: { curatorId: user.id },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { sessions: true, reviews: true, savedBy: true } } },
  });

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading as="h1" eyebrow="curator studio" title="Rooms you've created 🎨" subtitle="Create rooms, edit them, and see how people use them." />
        <Button href="/curator/rooms/new">+ New room</Button>
      </div>

      {created && <FormMessage ok message="Room created! It will appear once an admin approves it." />}
      {updated && <FormMessage ok message="Room saved." />}

      {rooms.length === 0 ? (
        <EmptyState emoji="🖌️" title="No rooms yet" message="Create your first focus room." action={<Button href="/curator/rooms/new">+ New room</Button>} />
      ) : (
        <div className="card overflow-x-auto p-2">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b-2 border-ink/20">
                <th className="p-3">Room</th>
                <th className="p-3">Status</th>
                <th className="p-3">🍅 Sessions</th>
                <th className="p-3">⭐ Reviews</th>
                <th className="p-3">💛 Saves</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rooms.map((r) => (
                <tr key={r.id} className="border-b border-ink/10 last:border-0">
                  <td className="p-3 font-semibold">
                    <Link href={`/rooms/${r.slug}`} className="hover:underline">{r.emoji} {r.name}</Link>
                  </td>
                  <td className="p-3"><Badge color={statusColor[r.status]}>{r.status}</Badge></td>
                  <td className="p-3">{r._count.sessions}</td>
                  <td className="p-3">{r._count.reviews}</td>
                  <td className="p-3">{r._count.savedBy}</td>
                  <td className="p-3"><RoomActions roomId={r.id} status={r.status} canApprove={user.role === "ADMIN"} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
