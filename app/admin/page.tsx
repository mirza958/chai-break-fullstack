import type { Metadata } from "next";
import Link from "next/link";
import RoomActions from "@/components/RoomActions";
import SectionHeading from "@/components/SectionHeading";
import StatCard from "@/components/StatCard";
import { requireRole } from "@/lib/authz";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Admin dashboard" };

// ADMIN only: requireRole checks again on the server, even though the proxy already did.
export default async function AdminPage() {
  const admin = await requireRole(["ADMIN"], "/admin");

  const [users, curators, approved, pendingRooms, sessions, minutes] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: "CURATOR" } }),
    prisma.room.count({ where: { status: "APPROVED" } }),
    prisma.room.findMany({ where: { status: "PENDING" }, orderBy: { createdAt: "asc" }, include: { curator: { select: { name: true } } } }),
    prisma.focusSession.count(),
    prisma.focusSession.aggregate({ _sum: { minutes: true } }),
  ]);
  const totalMinutes = minutes._sum.minutes ?? 0;

  return (
    <div className="flex flex-col gap-10">
      <SectionHeading as="h1" eyebrow="admin" title="Control room 🛡️" subtitle={`Logged in as ${admin.name}`} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard emoji="👥" label={`Users (${curators} curators)`} value={users} color="sky" />
        <StatCard emoji="🏠" label="Approved rooms" value={approved} color="matcha" />
        <StatCard emoji="⏳" label="Rooms waiting for you" value={pendingRooms.length} color="butter" />
        <StatCard emoji="🍅" label={`Pomodoros (${Math.round(totalMinutes / 60)}h total)`} value={sessions} color="tomato" />
      </div>

      <section className="flex flex-col gap-4">
        <h2 className="font-display text-2xl font-bold">Waiting for approval</h2>
        {pendingRooms.length === 0 ? (
          <p className="text-ink/60">Nothing to review. All caught up ☕</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {pendingRooms.map((r) => (
              <li key={r.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <Link href={`/rooms/${r.slug}`} className="font-semibold hover:underline">{r.emoji} {r.name}</Link>
                  <p className="text-xs text-ink/60">by {r.curator?.name ?? "unknown"} · {r.category} · {r.focusMinutes}/{r.breakMinutes}</p>
                </div>
                <RoomActions roomId={r.id} status={r.status} canApprove />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
