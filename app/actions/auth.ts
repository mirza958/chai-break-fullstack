"use server";

import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";
import { prisma } from "@/lib/prisma";
import { fieldErrors, loginSchema, registerSchema } from "@/lib/validation";
import { formValues, type FormState } from "@/lib/form";

/** Only allow redirects inside our own site ("/dashboard"), never to "//evil.com". */
function safeCallback(url: string | undefined, fallback: string) {
  return url && url.startsWith("/") && !url.startsWith("//") ? url : fallback;
}

export async function registerAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData);
  delete values.password; // never send the password back to the browser

  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };
  const { name, email, password } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (existing) {
    return { errors: { email: "An account with this email already exists. Try logging in." }, values };
  }

  // hash the password with bcrypt (10 salt rounds). The plain password is never stored.
  const passwordHash = await bcrypt.hash(password, 10);
  // everyone signs up as a normal USER; only an admin can make someone a CURATOR or ADMIN
  await prisma.user.create({ data: { name, email, passwordHash, role: "USER" } });

  // log them in straight away
  await signIn("credentials", { email, password, redirectTo: "/dashboard" });
  return {};
}

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = { email: String(formData.get("email") ?? "") };
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };

  const callbackUrl = safeCallback(String(formData.get("callbackUrl") ?? ""), "/dashboard");

  try {
    await signIn("credentials", { ...parsed.data, redirectTo: callbackUrl });
  } catch (err) {
    // wrong email or password -> Auth.js throws CredentialsSignin (an AuthError)
    if (err instanceof AuthError) {
      return { message: "Wrong email or password. Please try again.", values };
    }
    throw err; // a successful login "throws" a redirect, which must be re-thrown
  }
  return {};
}

export async function logoutAction() {
  // ends the session cookie and sends the user home
  await signOut({ redirectTo: "/" });
}
