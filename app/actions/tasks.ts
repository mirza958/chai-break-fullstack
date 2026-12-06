"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { actionUser, AuthzError } from "@/lib/authz";
import { fieldErrors, objectId, taskSchema } from "@/lib/validation";
import { formValues, type FormState } from "@/lib/form";

/** Finds a task ONLY if it belongs to this user. Someone else's id -> null. */
async function ownTask(taskId: string, userId: string) {
  if (!objectId.safeParse(taskId).success) return null;
  return prisma.task.findFirst({ where: { id: taskId, userId } });
}

export async function createTask(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData);
  try {
    const user = await actionUser(); // check the session on the server
    const parsed = taskSchema.safeParse(values);
    if (!parsed.success) return { errors: fieldErrors(parsed.error), values };

    const { dueDate, ...rest } = parsed.data;
    await prisma.task.create({
      data: { ...rest, dueDate: dueDate ? new Date(dueDate) : null, userId: user.id },
    });
    revalidatePath("/dashboard", "layout"); // refresh every dashboard page that shows tasks
    return { ok: true, message: `✅ "${parsed.data.title}" added to your list` };
  } catch (err) {
    if (err instanceof AuthzError) return { message: err.message, values };
    throw err;
  }
}

export async function updateTask(taskId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData);
  try {
    const user = await actionUser();
    const task = await ownTask(taskId, user.id);
    if (!task) return { message: "Task not found." }; // not yours = doesn't exist for you

    const parsed = taskSchema.safeParse(values);
    if (!parsed.success) return { errors: fieldErrors(parsed.error), values };
    const { dueDate, ...rest } = parsed.data;
    await prisma.task.update({
      where: { id: task.id },
      data: { ...rest, dueDate: dueDate ? new Date(dueDate) : null },
    });
  } catch (err) {
    if (err instanceof AuthzError) return { message: err.message, values };
    throw err;
  }
  revalidatePath("/dashboard", "layout");
  redirect("/dashboard/tasks"); // redirect must be outside try/catch
}

export async function toggleTask(taskId: string) {
  const user = await actionUser();
  const task = await ownTask(taskId, user.id);
  if (!task) throw new AuthzError("Task not found.");
  await prisma.task.update({ where: { id: task.id }, data: { done: !task.done } });
  revalidatePath("/dashboard", "layout");
}

export async function deleteTask(taskId: string) {
  const user = await actionUser();
  const task = await ownTask(taskId, user.id);
  if (!task) throw new AuthzError("Task not found.");
  await prisma.task.delete({ where: { id: task.id } });
  revalidatePath("/dashboard", "layout");
}

export async function clearHistory() {
  const user = await actionUser();
  await prisma.focusSession.deleteMany({ where: { userId: user.id } }); // only MY sessions
  revalidatePath("/dashboard", "layout");
}
