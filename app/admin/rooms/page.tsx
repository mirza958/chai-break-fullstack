import type { Metadata } from "next";
import Link from "next/link";
import Badge from "@/components/Badge";
import Button from "@/components/Button";
import RoomActions from "@/components/RoomActions";
import SectionHeading from "@/components/SectionHeading";
import { requireRole } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { roomStatusSchema } from "@/lib/validation";

export const metadata: Metadata = { title: "All rooms (admin)" };

const statusColor = { APPROVED: "matcha", PENDING: "butter", REJECTED: "tomato" } as const;

export default async function AdminRoomsPage({ searchParams }: PageProps<"/admin/rooms">) {
  await requireRole(["ADMIN"], "/admin/rooms");
  const { status } = await searchParams;
  const filter = roomStatusSchema.safeParse(status);

  const rooms = await prisma.room.findMany({
    where: filter.success ? { status: filter.data } : {},
    orderBy: [{ status: "asc" }, { name: "asc" }],
    include: { curator: { select: { name: true } }, _count: { select: { sessions: true } } },
  });
  const chip = (label: string, value?: string) => {
    const active = (value ?? "") === (filter.success ? filter.data : "");
    return (
      <Link href={value ? `/admin/rooms?status=${value}` : "/admin/rooms"} className={`rounded-full border-2 border-ink px-3 py-1 text-sm font-semibold ${active ? "bg-ink text-cream" : "bg-paper"}`}>
        {label}
      </Link>
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading as="h1" eyebrow="admin" title="Every room" subtitle="Approve, reject, edit or delete any room." />
        <Button href="/curator/rooms/new">+ New room</Button>
      </div>
      <div className="flex flex-wrap gap-2">
        {chip("All")}
        {chip("Pending", "PENDING")}
        {chip("Approved", "APPROVED")}
        {chip("Rejected", "REJECTED")}
      </div>
      <div className="card overflow-x-auto p-2">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b-2 border-ink/20">
              <th className="p-3">Room</th>
              <th className="p-3">Curator</th>
              <th className="p-3">Status</th>
              <th className="p-3">🍅</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rooms.map((r) => (
              <tr key={r.id} className="border-b border-ink/10 last:border-0">
                <td className="p-3 font-semibold"><Link href={`/rooms/${r.slug}`} className="hover:underline">{r.emoji} {r.name}</Link></td>
                <td className="p-3">{r.curator?.name ?? "—"}</td>
                <td className="p-3"><Badge color={statusColor[r.status]}>{r.status}</Badge></td>
                <td className="p-3">{r._count.sessions}</td>
                <td className="p-3"><RoomActions roomId={r.id} status={r.status} canApprove /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
