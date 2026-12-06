"use client";

// Client Component because it has buttons (onClick), reads live timer state
// from FocusProvider, and keeps a small piece of its own state (the quote).
// The rooms and tasks come from the database: the server page passes them in as props.

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import Button from "./Button";
import { useFocus } from "./FocusProvider";
import TimerRing from "./TimerRing";
import { formatClock } from "@/lib/format";
import { quotes } from "@/lib/quotes";
import type { RoomPreset, TaskItem, TimerMode } from "@/types";

const modes: { id: TimerMode; label: string; color: string; bg: string }[] = [
  { id: "focus", label: "🍅 Focus", color: "#d9792b", bg: "bg-tomato/10" },
  { id: "short", label: "☕ Chai break", color: "#7a9b4c", bg: "bg-matcha/20" },
  { id: "long", label: "🛋️ Long break", color: "#4f72b8", bg: "bg-lilac/30" },
];

type FocusTimerProps = {
  rooms: RoomPreset[]; // approved rooms, for the "change room" dropdown
  tasks: TaskItem[]; // this user's open tasks
};

export default function FocusTimer({ rooms, tasks }: FocusTimerProps) {
  const {
    room,
    mode,
    secondsLeft,
    totalSeconds,
    isRunning,
    turbo,
    pomodorosToday,
    start,
    pause,
    reset,
    skip,
    changeMode,
    changeRoom,
    toggleTurbo,
    activeTaskId,
  } = useFocus();

  const [quoteIndex, setQuoteIndex] = useState(0);
  const current = modes.find((m) => m.id === mode) ?? modes[0];
  const progress = 1 - secondsLeft / totalSeconds;
  const activeTask = tasks.find((t) => t.id === activeTaskId);

  return (
    <section className={`card overflow-hidden ${current.bg} transition-colors duration-500`}>
      {/* room banner */}
      <div className="relative h-40 border-b-2 border-ink sm:h-48">
        <Image src={room.image} alt="" fill sizes="(max-width: 1024px) 100vw, 60vw" className="object-cover" priority />
        <div className="absolute inset-0 flex items-end justify-between gap-3 bg-gradient-to-t from-ink/70 to-transparent p-4">
          <div className="min-w-0 text-cream">
            <p className="text-xs font-semibold uppercase tracking-widest opacity-80">Now focusing in</p>
            <Link href={`/rooms/${room.slug}`} className="font-display text-xl font-bold hover:underline sm:text-2xl">
              {room.emoji} {room.name}
            </Link>
          </div>
          <label className="shrink-0">
            <span className="sr-only">Change room</span>
            <select
              value={room.slug}
              onChange={(e) => {
                const next = rooms.find((r) => r.slug === e.target.value);
                if (next) changeRoom(next);
              }}
              className="max-w-40 rounded-full border-2 border-ink bg-paper px-3 py-1.5 text-sm font-semibold shadow-pop outline-none sm:max-w-none"
            >
              {rooms.map((r) => (
                <option key={r.slug} value={r.slug}>
                  {r.emoji} {r.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="flex flex-col items-center gap-6 px-4 py-8">
        {/* mode tabs */}
        <div className="flex flex-wrap justify-center gap-2" role="tablist">
          {modes.map((m) => (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={mode === m.id}
              onClick={() => changeMode(m.id)}
              className={`rounded-full border-2 border-ink px-4 py-1.5 text-sm font-semibold transition ${
                mode === m.id ? "bg-ink text-cream" : "bg-paper hover:bg-butter"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <TimerRing progress={progress} color={current.color} size={260}>
          <div className="text-center">
            <p className="font-display text-6xl font-bold tabular-nums tracking-tight">{formatClock(secondsLeft)}</p>
            <p className="mt-1 text-sm font-semibold text-ink/60">
              {isRunning ? (mode === "focus" ? "deep in the zone…" : "sip, stretch, relax") : "paused"}
            </p>
          </div>
        </TimerRing>

        {/* controls */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button variant="ghost" onClick={reset} ariaLabel="Reset timer">
            ↺ Reset
          </Button>
          {isRunning ? (
            <Button size="lg" variant="secondary" onClick={pause} className="min-w-36">
              ❚❚ Pause
            </Button>
          ) : (
            <Button
              size="lg"
              onClick={() => {
                start();
                setQuoteIndex((i) => (i + 1) % quotes.length);
              }}
              className="min-w-36"
            >
              ▶ Start
            </Button>
          )}
          <Button variant="ghost" onClick={skip} ariaLabel="Skip to next session">
            Skip ⏭
          </Button>
        </div>

        <p className="max-w-md text-center font-display text-lg italic text-ink/80">“{quotes[quoteIndex]}”</p>

        <div className="grid w-full max-w-md gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border-2 border-ink bg-paper p-3 text-sm">
            <p className="font-semibold text-ink/60">Working on</p>
            <p className="truncate font-bold">{activeTask ? activeTask.title : "Nothing picked — choose a task 👇"}</p>
          </div>
          <div className="rounded-2xl border-2 border-ink bg-paper p-3 text-sm">
            <p className="font-semibold text-ink/60">Today</p>
            <p className="font-bold">
              {pomodorosToday === 0 ? "No pomodoros yet" : "🍅".repeat(Math.min(pomodorosToday, 8))}
              {pomodorosToday > 8 && ` +${pomodorosToday - 8}`}
            </p>
          </div>
        </div>

        {/* turbo switch: makes 1 second = 1 minute, great for showing the full cycle in the demo */}
        <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold">
          <span>🐢 Normal</span>
          <button
            type="button"
            role="switch"
            aria-checked={turbo}
            onClick={toggleTurbo}
            className={`relative h-7 w-12 rounded-full border-2 border-ink transition ${turbo ? "bg-tomato" : "bg-paper"}`}
          >
            <span
              className={`absolute top-0.5 size-5 rounded-full border-2 border-ink bg-butter transition-all ${
                turbo ? "left-5.5" : "left-0.5"
              }`}
            />
          </button>
          <span>Demo speed 🚀</span>
        </label>
      </div>
    </section>
  );
}
