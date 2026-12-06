"use client";

// Client Component because search, the All/Active/Done filter and the "Focus"
// button are browser state. The tasks themselves come from the database
// (the server page passes them in), and tick/delete call Server Actions.

import Link from "next/link";
import { useState } from "react";
import { deleteTask, toggleTask } from "@/app/actions/tasks";
import type { TaskItem } from "@/types";
import Badge from "./Badge";
import Button from "./Button";
import EmptyState from "./EmptyState";
import { useFocus } from "./FocusProvider";
import SearchBar from "./SearchBar";

type Filter = "all" | "active" | "done";

type TaskListProps = {
  tasks: TaskItem[];
  variant?: "full" | "compact"; // compact = small list next to the timer
  title?: string;
};

const priorityColor: Record<string, "tomato" | "butter" | "matcha"> = {
  high: "tomato",
  medium: "butter",
  low: "matcha",
};

export default function TaskList({ tasks, variant = "full", title = "Your tasks" }: TaskListProps) {
  const { activeTaskId, setActiveTaskId } = useFocus();
  const compact = variant === "compact";
  const [filter, setFilter] = useState<Filter>(compact ? "active" : "all");
  const [query, setQuery] = useState("");

  const visible = tasks
    .filter((t) => (filter === "all" ? true : filter === "done" ? t.done : !t.done))
    .filter((t) => t.title.toLowerCase().includes(query.trim().toLowerCase()));
  const doneCount = tasks.filter((t) => t.done).length;

  return (
    <section className="card flex flex-col gap-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-2xl font-bold">{title}</h2>
        <span className="text-sm font-semibold text-ink/60">
          {doneCount}/{tasks.length} done
        </span>
      </div>

      <div className="h-3 overflow-hidden rounded-full border-2 border-ink bg-paper">
        <div
          className="h-full bg-matcha transition-all duration-500"
          style={{ width: `${tasks.length ? (doneCount / tasks.length) * 100 : 0}%` }}
        />
      </div>

      {!compact && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex-1">
            <SearchBar value={query} onChange={setQuery} placeholder="Search tasks…" label="Search tasks" />
          </div>
          <div className="flex gap-1.5">
            {(["all", "active", "done"] as Filter[]).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                aria-pressed={filter === f}
                className={`rounded-full border-2 border-ink px-3 py-1.5 text-sm font-semibold capitalize ${
                  filter === f ? "bg-ink text-cream" : "bg-paper hover:bg-butter"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      )}

      {visible.length === 0 ? (
        <EmptyState
          emoji={filter === "done" ? "🌱" : "🎉"}
          title={filter === "done" ? "Nothing finished yet" : "All clear!"}
          message={filter === "done" ? "Complete a task and it shows up here." : "No tasks here. Add one and start a pomodoro."}
          action={compact ? <Button href="/dashboard/tasks" size="sm">+ Add a task</Button> : undefined}
        />
      ) : (
        <ul className="flex flex-col gap-2.5">
          {visible.map((task) => {
            const isActive = task.id === activeTaskId;
            return (
              <li
                key={task.id}
                className={`flex items-center gap-3 rounded-2xl border-2 border-ink p-3 ${
                  isActive ? "bg-butter/60" : "bg-paper"
                } ${task.done ? "opacity-60" : ""}`}
              >
                {/* tick: a tiny form whose action is the toggleTask Server Action */}
                <form action={toggleTask.bind(null, task.id)}>
                  <button
                    type="submit"
                    aria-label={task.done ? `Mark ${task.title} as not done` : `Mark ${task.title} as done`}
                    className={`grid size-7 shrink-0 place-items-center rounded-full border-2 border-ink text-sm font-bold ${
                      task.done ? "bg-matcha" : "bg-paper hover:bg-matcha/40"
                    }`}
                  >
                    {task.done ? "✓" : ""}
                  </button>
                </form>

                <div className="min-w-0 flex-1">
                  {compact ? (
                    <p className={`truncate font-semibold ${task.done ? "line-through" : ""}`}>{task.title}</p>
                  ) : (
                    <Link
                      href={`/dashboard/tasks/${task.id}`}
                      className={`block truncate font-semibold hover:underline ${task.done ? "line-through" : ""}`}
                    >
                      {task.title}
                    </Link>
                  )}
                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="font-bold">
                      🍅 {task.completedPomodoros}/{task.estimatedPomodoros}
                    </span>
                    {!compact && <Badge color={priorityColor[task.priority] ?? "butter"}>{task.priority}</Badge>}
                    {!compact && <Badge>{task.tag}</Badge>}
                    {!compact && task.dueDate && <span className="text-ink/60">due {task.dueDate}</span>}
                  </div>
                </div>

                {compact && !task.done && (
                  <button
                    type="button"
                    onClick={() => setActiveTaskId(isActive ? null : task.id)}
                    className={`shrink-0 rounded-full border-2 border-ink px-3 py-1 text-xs font-bold ${
                      isActive ? "bg-tomato text-white" : "bg-paper hover:bg-butter"
                    }`}
                  >
                    {isActive ? "Focusing" : "Focus"}
                  </button>
                )}
                {!compact && (
                  <form action={deleteTask.bind(null, task.id)}>
                    <button type="submit" aria-label={`Delete ${task.title}`} className="shrink-0 rounded-full p-1 text-lg hover:bg-tomato/20">
                      🗑️
                    </button>
                  </form>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
