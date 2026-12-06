import "server-only";
import { prisma } from "@/lib/prisma";
import { toDateInput } from "@/lib/format";
import type { RoomPreset, SessionItem, TaskItem } from "@/types";

// Small database helpers shared by the dashboard pages.
// Every one of them takes the userId, so a page can only ever load its own user's data.

export async function getMyTasks(userId: string): Promise<TaskItem[]> {
  const tasks = await prisma.task.findMany({ where: { userId }, orderBy: [{ done: "asc" }, { createdAt: "desc" }] });
  return tasks.map((t) => ({
    id: t.id,
    title: t.title,
    tag: t.tag,
    priority: t.priority,
    estimatedPomodoros: t.estimatedPomodoros,
    completedPomodoros: t.completedPomodoros,
    done: t.done,
    dueDate: toDateInput(t.dueDate),
  }));
}

export async function getMySessions(userId: string): Promise<SessionItem[]> {
  const sessions = await prisma.focusSession.findMany({
    where: { userId },
    orderBy: { completedAt: "desc" },
    include: { room: { select: { name: true } }, task: { select: { title: true } } },
  });
  return sessions.map((s) => ({
    id: s.id,
    minutes: s.minutes,
    completedAt: s.completedAt.toISOString(),
    roomName: s.room.name,
    taskTitle: s.task?.title ?? null,
  }));
}

export async function getRoomPresets(): Promise<RoomPreset[]> {
  return prisma.room.findMany({
    where: { status: "APPROVED" },
    orderBy: { name: "asc" },
    select: { slug: true, name: true, emoji: true, focusMinutes: true, breakMinutes: true, longBreakMinutes: true, image: true },
  });
}
