import type { Metadata } from "next";
import Button from "@/components/Button";

export const metadata: Metadata = { title: "Not allowed" };

// The proxy sends people here when they're logged in but don't have the right role.
export default function ForbiddenPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-5 text-center">
      <p className="font-display text-8xl font-bold text-tomato sm:text-9xl">403</p>
      <h1 className="font-display text-3xl font-bold">This room is staff only 🛡️</h1>
      <p className="max-w-md text-ink/70">
        You&apos;re logged in, but your account doesn&apos;t have permission to open that page.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button href="/dashboard">Go to my dashboard</Button>
        <Button href="/" variant="ghost">Home</Button>
      </div>
    </div>
  );
}
