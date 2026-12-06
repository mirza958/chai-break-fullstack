import type { Room } from "@prisma/client";

// Types used by the UI. Database types come straight from Prisma.

/** What a room card needs. */
export type RoomCardData = Pick<
  Room,
  "id" | "slug" | "name" | "emoji" | "tagline" | "category" | "focusMinutes" | "breakMinutes" | "intensity" | "image"
>;

/** What the timer needs to know about a room. */
export type RoomPreset = Pick<
  Room,
  "slug" | "name" | "emoji" | "focusMinutes" | "breakMinutes" | "longBreakMinutes" | "image"
>;

export type TimerMode = "focus" | "short" | "long";

/** A task as the task list shows it. */
export type TaskItem = {
  id: string;
  title: string;
  tag: string;
  priority: string;
  estimatedPomodoros: number;
  completedPomodoros: number;
  done: boolean;
  dueDate: string | null; // yyyy-mm-dd
};

/** A finished pomodoro as the history page shows it. */
export type SessionItem = {
  id: string;
  minutes: number;
  completedAt: string; // ISO date
  roomName: string;
  taskTitle: string | null;
};

export type TeamMember = {
  name: string;
  rollNo: string;
  role: string;
  emoji: string;
  built: string[];
};
