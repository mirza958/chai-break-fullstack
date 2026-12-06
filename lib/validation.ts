import { z } from "zod";
import { CATEGORIES, PRIORITIES, ROLES, ROOM_IMAGES, TAGS } from "@/lib/constants";

// Every input (forms AND API bodies) goes through one of these schemas.

/** MongoDB ids are 24 hex characters. Checking first avoids a Prisma crash (500) on junk ids. */
export const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id");

export const loginSchema = z.object({
  email: z.string("Email is required").trim().toLowerCase().min(1, "Email is required").pipe(z.email("Enter a valid email")),
  password: z.string("Password is required").min(1, "Password is required"),
});

export const registerSchema = z.object({
  name: z.string("Name is required").trim().min(2, "Name must be at least 2 characters").max(40, "Name is too long"),
  email: z.string("Email is required").trim().toLowerCase().min(1, "Email is required").pipe(z.email("Enter a valid email")),
  password: z
    .string("Password is required")
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Za-z]/, "Password needs at least one letter")
    .regex(/\d/, "Password needs at least one number"),
});

function todayISO() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export const taskSchema = z.object({
  title: z.string("Give your task a name").trim().min(3, "Too short! Use at least 3 characters.").max(60, "Keep it under 60 characters."),
  tag: z.enum(TAGS, "Pick a category for this task."),
  priority: z.enum(PRIORITIES, "Pick a priority."),
  estimatedPomodoros: z.coerce
    .number("Choose a number")
    .int("Choose a whole number")
    .min(1, "Choose a number from 1 to 8.")
    .max(8, "Choose a number from 1 to 8. Big task? Split it!"),
  dueDate: z
    .string()
    .optional()
    .transform((v) => (v ? v : undefined))
    .refine((v) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v), "Use a valid date")
    .refine((v) => !v || v >= todayISO(), "That date has already passed."),
});

/** For PATCH: every field optional, plus the done flag. */
export const taskUpdateSchema = taskSchema.partial().extend({ done: z.boolean().optional() });

const list = z
  .array(z.string().trim().min(1).max(40), "Add at least one")
  .min(1, "Add at least one")
  .max(6, "Six is the maximum");

const roomBase = z.object({
  name: z.string("Name is required").trim().min(3, "Name must be at least 3 characters").max(40, "Name is too long"),
  emoji: z.string("Pick an emoji").trim().min(1, "Pick an emoji").max(8, "Just one emoji please"),
  tagline: z.string("Tagline is required").trim().min(5, "Tagline is too short").max(80, "Tagline is too long"),
  description: z.string("Description is required").trim().min(20, "Write at least 20 characters").max(500, "Keep it under 500 characters"),
  category: z.enum(CATEGORIES, "Pick a category"),
  focusMinutes: z.coerce.number("Focus minutes must be a number").int().min(5, "At least 5 minutes").max(90, "At most 90 minutes"),
  breakMinutes: z.coerce.number("Break minutes must be a number").int().min(1, "At least 1 minute").max(30, "At most 30 minutes"),
  longBreakMinutes: z.coerce.number("Long break minutes must be a number").int().min(5, "At least 5 minutes").max(60, "At most 60 minutes"),
  intensity: z.coerce.number("Intensity must be 1, 2 or 3").int().min(1, "Intensity is 1, 2 or 3").max(3, "Intensity is 1, 2 or 3"),
  sounds: list,
  bestFor: list,
  image: z.enum(ROOM_IMAGES as [string, ...string[]], "Pick a cover painting"),
});

export const roomStatusSchema = z.enum(["PENDING", "APPROVED", "REJECTED"]);

/** Creating a room: every field required, and the long break can't be shorter than the short one. */
export const roomSchema = roomBase.refine((r) => r.longBreakMinutes >= r.breakMinutes, {
  message: "Long break should be at least as long as the short break",
  path: ["longBreakMinutes"],
});

/** PATCH /api/rooms/[id]: any field may be sent. Only admins may send status. */
export const roomUpdateSchema = roomBase.partial().extend({ status: roomStatusSchema.optional() });

export const sessionSchema = z.object({
  roomSlug: z.string("roomSlug is required").trim().min(1, "roomSlug is required").max(60),
  taskId: objectId.optional().nullable(),
});

export const reviewSchema = z.object({
  rating: z.coerce.number("Pick a rating").int().min(1, "Rating is 1 to 5").max(5, "Rating is 1 to 5"),
  comment: z.string("Write a few words").trim().min(3, "Write a few words").max(300, "Keep it under 300 characters"),
});

export const roleSchema = z.object({ role: z.enum(ROLES, "Role must be USER, CURATOR or ADMIN") });

/** Turns a zod error into { fieldName: "first message" } for showing under inputs. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
