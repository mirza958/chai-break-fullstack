"use client";

// Client Component because useActionState() keeps the login/register result
// (field errors or "wrong password") in state. Checking the password,
// hashing it and creating the session all happen on the server.

import Link from "next/link";
import { useActionState } from "react";
import { loginAction, registerAction } from "@/app/actions/auth";
import { emptyForm } from "@/lib/form";
import FieldError from "./FieldError";
import FormMessage from "./FormMessage";
import SubmitButton from "./SubmitButton";

type AuthFormProps = {
  mode: "login" | "register";
  callbackUrl?: string; // where to go after login (set by the proxy)
};

export default function AuthForm({ mode, callbackUrl }: AuthFormProps) {
  const [state, formAction] = useActionState(mode === "login" ? loginAction : registerAction, emptyForm);
  const e = state.errors ?? {};
  const input = (field: string) =>
    `w-full rounded-2xl border-2 bg-paper px-4 py-3 outline-none transition focus:ring-4 ${
      e[field] ? "border-tomato focus:ring-tomato/30" : "border-ink focus:ring-butter"
    }`;

  return (
    <form action={formAction} noValidate className="card flex flex-col gap-4 p-6">
      <FormMessage message={state.message} />
      {callbackUrl && <input type="hidden" name="callbackUrl" value={callbackUrl} />}

      {mode === "register" && (
        <div className="flex flex-col gap-1.5">
          <label htmlFor="name" className="text-sm font-bold">Name</label>
          <input id="name" name="name" autoComplete="name" defaultValue={state.values?.name ?? ""} className={input("name")} />
          <FieldError message={e.name} />
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-sm font-bold">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" defaultValue={state.values?.email ?? ""} className={input("email")} />
        <FieldError message={e.email} />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="password" className="text-sm font-bold">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          className={input("password")}
        />
        <FieldError message={e.password} />
        {mode === "register" && !e.password && (
          <p className="text-xs text-ink/60">At least 8 characters, with a letter and a number.</p>
        )}
      </div>

      <SubmitButton className="w-full" pendingText={mode === "login" ? "Logging in…" : "Creating account…"}>
        {mode === "login" ? "Log in" : "Create account"}
      </SubmitButton>

      <p className="text-center text-sm text-ink/70">
        {mode === "login" ? (
          <>New here? <Link href="/register" className="font-bold text-tomato underline">Create an account</Link></>
        ) : (
          <>Already have an account? <Link href="/login" className="font-bold text-tomato underline">Log in</Link></>
        )}
      </p>
    </form>
  );
}
