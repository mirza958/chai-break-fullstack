import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import TaskForm from "@/components/TaskForm";
import { requireUser } from "@/lib/authz";
import { toDateInput } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { objectId } from "@/lib/validation";

export const metadata: Metadata = { title: "Edit task" };

// OWNERSHIP CHECK: we search for a task with this id AND this user's id.
// If you change the id in the URL to someone else's task, nothing is found -> 404.
export default async function TaskDetailPage({ params }: PageProps<"/dashboard/tasks/[id]">) {
  const { id } = await params;
  const user = await requireUser(`/dashboard/tasks/${id}`);
  if (!objectId.safeParse(id).success) notFound();

  const task = await prisma.task.findFirst({
    where: { id, userId: user.id },
    include: { sessions: { orderBy: { completedAt: "desc" }, take: 5, include: { room: { select: { name: true } } } } },
  });
  if (!task) notFound();

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <Link href="/dashboard/tasks" className="w-fit text-sm font-semibold text-ink/70 hover:text-ink">← All tasks</Link>
      <TaskForm
        task={{
          id: task.id,
          title: task.title,
          tag: task.tag,
          priority: task.priority,
          estimatedPomodoros: task.estimatedPomodoros,
          completedPomodoros: task.completedPomodoros,
          done: task.done,
          dueDate: toDateInput(task.dueDate),
        }}
      />
      <section className="card p-5">
        <h2 className="font-display text-xl font-bold">🍅 {task.completedPomodoros} pomodoros spent on this</h2>
        <ul className="mt-3 flex flex-col gap-1 text-sm text-ink/70">
          {task.sessions.map((s) => (
            <li key={s.id}>{s.minutes} min in {s.room.name}</li>
          ))}
          {task.sessions.length === 0 && <li>No pomodoros yet. Pick this task on the timer page.</li>}
        </ul>
      </section>
    </div>
  );
}
