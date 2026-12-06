import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiUser, jsonError, readJson, serverError, type SessionUser } from "@/lib/authz";
import { fieldErrors, objectId, taskUpdateSchema } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };

/**
 * Ownership check: 404 if the task doesn't exist, 403 if it belongs to someone else.
 * Changing the id in the URL can never show another user's task.
 */
async function loadOwnTask(id: string, user: SessionUser) {
  if (!objectId.safeParse(id).success) return { response: jsonError("Task not found", 404) };
  const task = await prisma.task.findUnique({ where: { id } });
  if (!task) return { response: jsonError("Task not found", 404) };
  if (task.userId !== user.id) return { response: jsonError("You can only access your own tasks", 403) };
  return { task };
}

export async function GET(_req: Request, { params }: Ctx) {
  try {
    const { user, response: authFail } = await apiUser();
    if (authFail) return authFail;
    const { task, response } = await loadOwnTask((await params).id, user);
    if (response) return response;
    return NextResponse.json({ task });
  } catch (err) {
    return serverError(err);
  }
}

export async function PATCH(req: Request, { params }: Ctx) {
  try {
    const { user, response: authFail } = await apiUser();
    if (authFail) return authFail;
    const { task, response } = await loadOwnTask((await params).id, user);
    if (response) return response;

    const body = await readJson(req);
    if (!body) return jsonError("Body must be valid JSON", 400);
    const parsed = taskUpdateSchema.safeParse(body);
    if (!parsed.success) return jsonError("Invalid task", 400, fieldErrors(parsed.error));

    const { dueDate, ...rest } = parsed.data;
    const updated = await prisma.task.update({
      where: { id: task.id },
      data: { ...rest, ...(dueDate !== undefined ? { dueDate: new Date(dueDate) } : {}) },
    });
    return NextResponse.json({ task: updated });
  } catch (err) {
    return serverError(err);
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  try {
    const { user, response: authFail } = await apiUser();
    if (authFail) return authFail;
    const { task, response } = await loadOwnTask((await params).id, user);
    if (response) return response;
    await prisma.task.delete({ where: { id: task.id } });
    return NextResponse.json({ message: "Task deleted" });
  } catch (err) {
    return serverError(err);
  }
}
