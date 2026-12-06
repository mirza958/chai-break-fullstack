import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiUser, jsonError, readJson, serverError } from "@/lib/authz";
import { fieldErrors, sessionSchema } from "@/lib/validation";

/** GET /api/sessions  Logged in. The current user's finished pomodoros, newest first. */
export async function GET() {
  try {
    const { user, response } = await apiUser();
    if (response) return response;
    const sessions = await prisma.focusSession.findMany({
      where: { userId: user.id },
      orderBy: { completedAt: "desc" },
      select: {
        id: true,
        minutes: true,
        completedAt: true,
        room: { select: { name: true, slug: true, emoji: true } },
        task: { select: { id: true, title: true } },
      },
    });
    return NextResponse.json({ sessions });
  } catch (err) {
    return serverError(err);
  }
}

/**
 * POST /api/sessions  { roomSlug, taskId? }
 * The timer calls this when a pomodoro finishes. Minutes come from the room,
 * never from the browser, so nobody can log a fake 500-minute session.
 */
export async function POST(req: Request) {
  try {
    const { user, response } = await apiUser();
    if (response) return response;
    const body = await readJson(req);
    if (!body) return jsonError("Body must be valid JSON", 400);
    const parsed = sessionSchema.safeParse(body);
    if (!parsed.success) return jsonError("Invalid session", 400, fieldErrors(parsed.error));

    const room = await prisma.room.findUnique({ where: { slug: parsed.data.roomSlug } });
    if (!room || room.status !== "APPROVED") return jsonError("Room not found", 404);

    let taskId: string | null = null;
    if (parsed.data.taskId) {
      const task = await prisma.task.findUnique({ where: { id: parsed.data.taskId } });
      if (!task) return jsonError("Task not found", 404);
      if (task.userId !== user.id) return jsonError("You can only log time on your own tasks", 403);
      taskId = task.id;
      await prisma.task.update({ where: { id: task.id }, data: { completedPomodoros: { increment: 1 } } });
    }

    const session = await prisma.focusSession.create({
      data: { minutes: room.focusMinutes, userId: user.id, roomId: room.id, taskId },
      select: { id: true, minutes: true, completedAt: true },
    });
    return NextResponse.json({ session }, { status: 201 });
  } catch (err) {
    return serverError(err);
  }
}
