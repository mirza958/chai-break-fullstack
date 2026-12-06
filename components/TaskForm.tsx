"use client";

// Client Component because useActionState() keeps the form's result (errors,
// success message) in state. The real work and the validation happen on the
// server, in the createTask / updateTask Server Actions.

import { useActionState } from "react";
import { createTask, updateTask } from "@/app/actions/tasks";
import { emptyForm } from "@/lib/form";
import { PRIORITIES, TAGS } from "@/lib/constants";
import type { TaskItem } from "@/types";
import FieldError from "./FieldError";
import FormMessage from "./FormMessage";
import SubmitButton from "./SubmitButton";

type TaskFormProps = {
  task?: TaskItem; // given -> edit mode, missing -> create mode
};

const priorityLabels: Record<string, string> = { low: "🌱 Low", medium: "🌤️ Medium", high: "🔥 High" };

export default function TaskForm({ task }: TaskFormProps) {
  // in edit mode we "bind" the task id as the first argument of the action
  const action = task ? updateTask.bind(null, task.id) : createTask;
  const [state, formAction] = useActionState(action, emptyForm);

  // after an error, show what the user typed; otherwise the task's values (edit) or blanks (create)
  const v = state.values ?? {
    title: task?.title ?? "",
    tag: task?.tag ?? "",
    priority: task?.priority ?? "medium",
    estimatedPomodoros: String(task?.estimatedPomodoros ?? 2),
    dueDate: task?.dueDate ?? "",
  };
  const e = state.errors ?? {};
  const input = (field: string) =>
    `w-full rounded-2xl border-2 bg-paper px-4 py-3 outline-none transition focus:ring-4 ${
      e[field] ? "border-tomato focus:ring-tomato/30" : "border-ink focus:ring-butter"
    }`;

  return (
    <form action={formAction} noValidate className="card flex flex-col gap-5 bg-blush/30 p-5">
      <div>
        <h2 className="font-display text-2xl font-bold">{task ? "Edit task ✏️" : "Add a task ✍️"}</h2>
        <p className="text-sm text-ink/70">{task ? "Change anything and save." : "What are we finishing today?"}</p>
      </div>

      <FormMessage ok={state.ok} message={state.message} />

      <div className="flex flex-col gap-1.5">
        <label htmlFor="title" className="text-sm font-bold">Task name</label>
        <input id="title" name="title" defaultValue={v.title} placeholder="e.g. Read chapter 4 of OS"
          className={input("title")} aria-invalid={!!e.title} />
        <FieldError message={e.title} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="tag" className="text-sm font-bold">Category</label>
          <select id="tag" name="tag" defaultValue={v.tag} className={input("tag")} aria-invalid={!!e.tag}>
            <option value="">Choose one…</option>
            {TAGS.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <FieldError message={e.tag} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="estimate" className="text-sm font-bold">Pomodoros needed 🍅</label>
          <input id="estimate" name="estimatedPomodoros" type="number" min={1} max={8}
            defaultValue={v.estimatedPomodoros} className={input("estimatedPomodoros")} />
          <FieldError message={e.estimatedPomodoros} />
        </div>
      </div>

      <fieldset className="flex flex-col gap-1.5">
        <legend className="mb-1.5 text-sm font-bold">Priority</legend>
        <div className="flex flex-wrap gap-2">
          {PRIORITIES.map((p) => (
            <label key={p} className="cursor-pointer rounded-full border-2 border-ink bg-paper px-4 py-2 text-sm font-semibold transition hover:bg-butter has-[:checked]:bg-ink has-[:checked]:text-cream">
              <input type="radio" name="priority" value={p} defaultChecked={v.priority === p} className="sr-only" />
              {priorityLabels[p]}
            </label>
          ))}
        </div>
        <FieldError message={e.priority} />
      </fieldset>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="due" className="text-sm font-bold">
          Due date <span className="font-normal text-ink/60">(optional)</span>
        </label>
        <input id="due" name="dueDate" type="date" defaultValue={v.dueDate} className={input("dueDate")} />
        <FieldError message={e.dueDate} />
      </div>

      <SubmitButton className="w-full" pendingText={task ? "Saving…" : "Adding…"}>
        {task ? "💾 Save changes" : "+ Add to my list"}
      </SubmitButton>
    </form>
  );
}
