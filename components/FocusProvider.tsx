"use client";

// Client Component because it holds the live timer (useState + setInterval).
// It wraps the whole app in layout.tsx, so the timer keeps ticking while you
// move between pages. Tasks and history are NOT kept here any more: they live
// in the database, and a finished pomodoro is saved with POST /api/sessions.

import { useRouter } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { RoomPreset, TimerMode } from "@/types";

type FocusContextValue = {
  room: RoomPreset;
  mode: TimerMode;
  secondsLeft: number;
  totalSeconds: number;
  isRunning: boolean;
  turbo: boolean;
  pomodorosToday: number;
  activeTaskId: string | null;
  start: () => void;
  pause: () => void;
  reset: () => void;
  skip: () => void;
  changeMode: (mode: TimerMode) => void;
  changeRoom: (room: RoomPreset) => void;
  toggleTurbo: () => void;
  setActiveTaskId: (id: string | null) => void;
  toast: string | null;
  showToast: (message: string) => void;
};

const FocusContext = createContext<FocusContextValue | null>(null);

// the room you start in before picking one
const DEFAULT_ROOM: RoomPreset = {
  slug: "lofi-bedroom",
  name: "Lofi Bedroom",
  emoji: "🎧",
  focusMinutes: 25,
  breakMinutes: 5,
  longBreakMinutes: 15,
  image: "/rooms/lofi-bedroom.webp",
};

function durationFor(room: RoomPreset, mode: TimerMode): number {
  if (mode === "focus") return room.focusMinutes * 60;
  if (mode === "short") return room.breakMinutes * 60;
  return room.longBreakMinutes * 60;
}

/** A tiny "ding" made with the Web Audio API, so we don't need a sound file. */
function playDing() {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.setValueAtTime(1320, ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.25, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.8);
  } catch {
    // audio is optional
  }
}

export function FocusProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [room, setRoom] = useState<RoomPreset>(DEFAULT_ROOM);
  const [mode, setMode] = useState<TimerMode>("focus");
  const [secondsLeft, setSecondsLeft] = useState(durationFor(DEFAULT_ROOM, "focus"));
  const [isRunning, setIsRunning] = useState(false);
  const [turbo, setTurbo] = useState(false);
  const [pomodorosToday, setPomodorosToday] = useState(0);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const totalSeconds = durationFor(room, mode);

  function showToast(message: string) {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  }

  function changeMode(next: TimerMode, forRoom: RoomPreset = room) {
    setMode(next);
    setSecondsLeft(durationFor(forRoom, next));
    setIsRunning(false);
  }

  /** Save the finished pomodoro in the database through our API. */
  async function saveSession() {
    try {
      const res = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roomSlug: room.slug, taskId: activeTaskId }),
      });
      if (res.status === 401) {
        showToast("Log in to save your pomodoros 🔐");
        return;
      }
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        showToast(`Couldn't save: ${data.error ?? "unknown error"}`);
        return;
      }
      showToast("🍅 Pomodoro saved! Chai break time ☕");
      router.refresh(); // reload server data (task counts, history)
    } catch {
      showToast("No internet? The pomodoro wasn't saved.");
    }
  }

  /** Called when the clock hits 00:00. */
  function finishSession() {
    playDing();
    if (mode === "focus") {
      void saveSession();
      const count = pomodorosToday + 1;
      setPomodorosToday(count);
      changeMode(count % 4 === 0 ? "long" : "short"); // every 4th break is a long one
    } else {
      changeMode("focus");
      showToast("Break over — back to it, champ 💪");
    }
  }

  // useEffectEvent lets the interval always see the latest state
  const onTick = useEffectEvent(() => {
    const next = secondsLeft - (turbo ? 3 : 1);
    if (next <= 0) {
      setSecondsLeft(0);
      finishSession();
    } else {
      setSecondsLeft(next);
    }
  });

  useEffect(() => {
    if (!isRunning) return;
    // turbo = 1 real second counts as 1 minute (handy for the demo video)
    const id = setInterval(() => onTick(), turbo ? 50 : 1000);
    return () => clearInterval(id);
  }, [isRunning, turbo]);

  const value: FocusContextValue = {
    room,
    mode,
    secondsLeft,
    totalSeconds,
    isRunning,
    turbo,
    pomodorosToday,
    activeTaskId,
    start: () => setIsRunning(true),
    pause: () => setIsRunning(false),
    reset: () => changeMode(mode),
    // skipping moves on WITHOUT saving: only a pomodoro that really finished counts
    skip: () => changeMode(mode === "focus" ? "short" : "focus"),
    changeMode: (next) => changeMode(next),
    changeRoom: (next) => {
      setRoom(next);
      changeMode("focus", next);
      showToast(`${next.emoji} Moved into ${next.name}`);
    },
    toggleTurbo: () => setTurbo((t) => !t),
    setActiveTaskId,
    toast,
    showToast,
  };

  return <FocusContext.Provider value={value}>{children}</FocusContext.Provider>;
}

export function useFocus(): FocusContextValue {
  const ctx = useContext(FocusContext);
  if (!ctx) throw new Error("useFocus must be used inside <FocusProvider>");
  return ctx;
}
