import type { Metadata } from "next";
import SectionHeading from "@/components/SectionHeading";
import TaskForm from "@/components/TaskForm";
import TaskList from "@/components/TaskList";
import { requireUser } from "@/lib/authz";
import { getMyTasks } from "@/lib/queries";

export const metadata: Metadata = { title: "Tasks" };

export default async function TasksPage() {
  const user = await requireUser("/dashboard/tasks");
  const tasks = await getMyTasks(user.id); // only this user's tasks

  return (
    <div className="flex flex-col gap-8">
      <SectionHeading
        as="h1"
        eyebrow="Chapter III · the list"
        title="Brain dump → to-do list"
        subtitle="Add what you need to do, then tick it off. Click a task's name to edit it."
      />
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_1.3fr]">
        <TaskForm />
        <TaskList tasks={tasks} variant="full" />
      </div>
    </div>
  );
}
