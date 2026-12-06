import type { Metadata } from "next";
import FocusTimer from "@/components/FocusTimer";
import TaskList from "@/components/TaskList";
import { requireUser } from "@/lib/authz";
import { getMyTasks, getRoomPresets } from "@/lib/queries";

export const metadata: Metadata = { title: "Focus timer" };

// Server Component: loads the rooms and MY open tasks, then hands them to the
// Client Components that need clicks and live state (the timer and the list).
export default async function FocusPage() {
  const user = await requireUser("/dashboard/focus");
  const [rooms, tasks] = await Promise.all([getRoomPresets(), getMyTasks(user.id)]);
  const open = tasks.filter((t) => !t.done);

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.4fr_1fr]">
      <h1 className="sr-only">Focus timer</h1>
      <FocusTimer rooms={rooms} tasks={open} />
      <TaskList tasks={open} variant="compact" title="Up next" />
    </div>
  );
}
