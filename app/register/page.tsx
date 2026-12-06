import type { Metadata } from "next";
import AuthForm from "@/components/AuthForm";

export const metadata: Metadata = { title: "Sign up", description: "Create a free Chai Break account." };

export default function RegisterPage() {
  return (
    <div className="mx-auto flex max-w-md flex-col gap-6">
      <div className="text-center">
        <p className="text-5xl">🍅</p>
        <h1 className="mt-2 font-display text-4xl font-bold">Join Chai Break</h1>
        <p className="text-ink/70">Save your tasks, your pomodoros and your favourite rooms.</p>
      </div>
      <AuthForm mode="register" />
    </div>
  );
}
