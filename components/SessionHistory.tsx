"use client";

// Client Component because the newest/oldest sort is browser state.
// The sessions come from the database (the server page passes them in),
// and "Clear" calls the clearHistory Server Action.

import { useState } from "react";
import Button from "./Button";
import EmptyState from "./EmptyState";
import { clearHistory } from "@/app/actions/tasks";
import type { SessionItem } from "@/types";
import StatCard from "./StatCard";
import { dayKey, formatDateTime } from "@/lib/format";

const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

type SessionHistoryProps = { sessions: SessionItem[] };

export default function SessionHistory({ sessions }: SessionHistoryProps) {
  const [newestFirst, setNewestFirst] = useState(true);

  const totalMinutes = sessions.reduce((sum, s) => sum + s.minutes, 0);

  // count sessions per room to find the favourite
  const roomCounts: Record<string, number> = {};
  for (const s of sessions) roomCounts[s.roomName] = (roomCounts[s.roomName] ?? 0) + 1;
  const favourite = Object.entries(roomCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "—";

  // minutes per weekday for the little bar chart
  const minutesByDay: Record<string, number> = {};
  for (const s of sessions) {
    const day = dayKey(s.completedAt);
    minutesByDay[day] = (minutesByDay[day] ?? 0) + s.minutes;
  }
  const maxDay = Math.max(1, ...Object.values(minutesByDay));

  const sorted = [...sessions].sort((a, b) =>
    newestFirst ? b.completedAt.localeCompare(a.completedAt) : a.completedAt.localeCompare(b.completedAt),
  );

  return (
    <div className="flex flex-col gap-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard emoji="🍅" label="Pomodoros done" value={sessions.length} color="tomato" />
        <StatCard
          emoji="⏳"
          label="Time focused"
          value={`${Math.floor(totalMinutes / 60)}h ${totalMinutes % 60}m`}
          color="butter"
        />
        <StatCard emoji="☕" label="Chai breaks earned" value={sessions.length} color="matcha" />
        <StatCard emoji="💜" label="Favourite room" value={favourite} color="lilac" />
      </div>

      <section className="card p-5">
        <h2 className="font-display text-2xl font-bold">This week</h2>
        <p className="text-sm text-ink/60">Minutes of focus per day</p>
        <div className="mt-6 flex h-48 items-end gap-2 sm:gap-4">
          {weekDays.map((day) => {
            const mins = minutesByDay[day] ?? 0;
            return (
              <div key={day} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <span className="text-xs font-bold">{mins > 0 ? mins : ""}</span>
                <div
                  className="w-full rounded-t-xl border-2 border-ink bg-tomato transition-all duration-500"
                  style={{ height: `${(mins / maxDay) * 100}%`, minHeight: mins > 0 ? 8 : 2 }}
                />
                <span className="text-xs font-semibold text-ink/70">{day}</span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-bold">All sessions</h2>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={() => setNewestFirst((v) => !v)}>
              {newestFirst ? "⬇ Newest first" : "⬆ Oldest first"}
            </Button>
            <form action={clearHistory}>
              <Button type="submit" variant="ghost" size="sm" disabled={sessions.length === 0}>
                🧹 Clear
              </Button>
            </form>
          </div>
        </div>

        {sorted.length === 0 ? (
          <EmptyState
            emoji="🫙"
            title="No sessions yet"
            message="Finish a pomodoro and it will be saved here. Tip: turn on Demo speed to finish one in 25 seconds!"
            action={<Button href="/dashboard/focus">Start a pomodoro</Button>}
          />
        ) : (
          <ul className="flex flex-col gap-2.5">
            {sorted.map((s) => (
              <li key={s.id} className="flex items-center gap-3 rounded-2xl border-2 border-ink bg-paper p-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl border-2 border-ink bg-tomato/15 text-lg">
                  🍅
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{s.taskTitle ?? "Free focus (no task)"}</p>
                  <p className="truncate text-xs text-ink/60">
                    {s.roomName} · {formatDateTime(s.completedAt)}
                  </p>
                </div>
                <span className="shrink-0 font-display font-bold">{s.minutes}m</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
