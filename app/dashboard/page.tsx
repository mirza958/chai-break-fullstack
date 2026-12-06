import type { Metadata } from "next";
import Link from "next/link";
import Button from "@/components/Button";
import SectionHeading from "@/components/SectionHeading";
import StatCard from "@/components/StatCard";
import { requireUser } from "@/lib/authz";
import { formatDateTime } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "My dashboard" };

// Server Component: checks the session, then reads THIS user's numbers from the database.
export default async function DashboardPage() {
  const user = await requireUser("/dashboard");

  const [taskCount, doneCount, sessionAgg, recent, savedCount] = await Promise.all([
    prisma.task.count({ where: { userId: user.id } }),
    prisma.task.count({ where: { userId: user.id, done: true } }),
    prisma.focusSession.aggregate({ where: { userId: user.id }, _count: true, _sum: { minutes: true } }),
    prisma.focusSession.findMany({
      where: { userId: user.id },
      orderBy: { completedAt: "desc" },
      take: 4,
      include: { room: { select: { name: true, emoji: true } }, task: { select: { title: true } } },
    }),
    prisma.room.count({ where: { savedByIds: { has: user.id } } }),
  ]);
  const minutes = sessionAgg._sum.minutes ?? 0;

  return (
    <div className="flex flex-col gap-10">
      <SectionHeading
        as="h1"
        eyebrow="your desk"
        title={`Salaam, ${user.name ?? "friend"} ☕`}
        subtitle="Here's how your focus is going."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard emoji="🍅" label="Pomodoros done" value={sessionAgg._count} color="tomato" />
        <StatCard emoji="⏳" label="Time focused" value={`${Math.floor(minutes / 60)}h ${minutes % 60}m`} color="butter" />
        <StatCard emoji="✅" label="Tasks finished" value={`${doneCount}/${taskCount}`} color="matcha" />
        <StatCard emoji="💛" label="Saved rooms" value={savedCount} color="lilac" />
      </div>

      <div className="flex flex-wrap gap-3">
        <Button href="/dashboard/focus" size="lg">▶ Start a pomodoro</Button>
        <Button href="/dashboard/tasks" size="lg" variant="ghost">+ Add a task</Button>
      </div>

      <section className="flex flex-col gap-4">
        <h2 className="font-display text-2xl font-bold">Recent pomodoros</h2>
        {recent.length === 0 ? (
          <p className="text-ink/60">Nothing yet. Your finished pomodoros will show up here.</p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {recent.map((s) => (
              <li key={s.id} className="card flex items-center gap-3 p-4">
                <span className="text-2xl">{s.room.emoji}</span>
                <div className="min-w-0">
                  <p className="truncate font-semibold">{s.task?.title ?? "Free focus"}</p>
                  <p className="truncate text-xs text-ink/60">
                    {s.room.name} · {s.minutes} min · {formatDateTime(s.completedAt.toISOString())}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
        <Link href="/dashboard/history" className="w-fit text-sm font-bold text-tomato underline">See full history →</Link>
      </section>
    </div>
  );
}
