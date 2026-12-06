import type { Metadata } from "next";
import { changeUserRole } from "@/app/actions/admin";
import SectionHeading from "@/components/SectionHeading";
import { requireRole } from "@/lib/authz";
import { ROLES } from "@/lib/constants";
import { formatDateTime } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Users (admin)" };

export default async function AdminUsersPage() {
  const admin = await requireRole(["ADMIN"], "/admin/users");
  // select = choose exactly which fields to read. passwordHash is never loaded.
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "asc" },
    select: {
      id: true, name: true, email: true, role: true, createdAt: true,
      _count: { select: { tasks: true, sessions: true, curatedRooms: true } },
    },
  });

  return (
    <div className="flex flex-col gap-6">
      <SectionHeading as="h1" eyebrow="admin" title="Users" subtitle="Promote a user to CURATOR so they can create rooms." />
      <div className="card overflow-x-auto p-2">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead>
            <tr className="border-b-2 border-ink/20">
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Joined</th>
              <th className="p-3">Tasks / 🍅 / Rooms</th>
              <th className="p-3">Role</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-ink/10 last:border-0">
                <td className="p-3 font-semibold">{u.name}</td>
                <td className="p-3">{u.email}</td>
                <td className="p-3 text-ink/60">{formatDateTime(u.createdAt.toISOString())}</td>
                <td className="p-3">{u._count.tasks} / {u._count.sessions} / {u._count.curatedRooms}</td>
                <td className="p-3">
                  {u.id === admin.id ? (
                    <span className="font-bold">{u.role} (you)</span>
                  ) : (
                    <form action={changeUserRole.bind(null, u.id)} className="flex gap-1.5">
                      <select name="role" defaultValue={u.role} className="rounded-full border-2 border-ink bg-paper px-2 py-1 text-xs font-semibold">
                        {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                      <button type="submit" className="rounded-full border-2 border-ink bg-butter px-3 py-1 text-xs font-bold">Save</button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
