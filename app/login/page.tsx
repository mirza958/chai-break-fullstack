import type { Metadata } from "next";
import AuthForm from "@/components/AuthForm";

export const metadata: Metadata = { title: "Log in", description: "Log in to save your pomodoros and tasks." };

// Server Component. If you were sent here by the proxy, ?callbackUrl= remembers the page you wanted.
export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { callbackUrl } = await searchParams;
  const back = typeof callbackUrl === "string" ? callbackUrl : undefined;
  return (
    <div className="mx-auto flex max-w-md flex-col gap-6">
      <div className="text-center">
        <p className="text-5xl">☕</p>
        <h1 className="mt-2 font-display text-4xl font-bold">Welcome back</h1>
        <p className="text-ink/70">
          {back ? "Please log in to continue to that page." : "Log in to pick up where you left off."}
        </p>
      </div>
      <AuthForm mode="login" callbackUrl={back} />
    </div>
  );
}
