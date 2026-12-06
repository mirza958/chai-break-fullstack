import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiUser, jsonError, readJson, serverError } from "@/lib/authz";
import { fieldErrors, taskSchema } from "@/lib/validation";

/** GET /api/tasks?done=false  Logged in. Returns ONLY the current user's tasks. */
export async function GET(req: NextRequest) {
  try {
    const { user, response } = await apiUser();
    if (response) return response;
    const done = req.nextUrl.searchParams.get("done");
    if (done !== null && done !== "true" && done !== "false") {
      return jsonError("done must be true or false", 400);
    }
    const tasks = await prisma.task.findMany({
      where: { userId: user.id, ...(done !== null ? { done: done === "true" } : {}) },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ tasks });
  } catch (err) {
    return serverError(err);
  }
}

/** POST /api/tasks  Logged in. Creates a task for the current user. */
export async function POST(req: Request) {
  try {
    const { user, response } = await apiUser();
    if (response) return response;
    const body = await readJson(req);
    if (!body) return jsonError("Body must be valid JSON", 400);
    const parsed = taskSchema.safeParse(body);
    if (!parsed.success) return jsonError("Invalid task", 400, fieldErrors(parsed.error));

    const { dueDate, ...rest } = parsed.data;
    const task = await prisma.task.create({
      data: { ...rest, dueDate: dueDate ? new Date(dueDate) : null, userId: user.id },
    });
    return NextResponse.json({ task }, { status: 201 });
  } catch (err) {
    return serverError(err);
  }
}
