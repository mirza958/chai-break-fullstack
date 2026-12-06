"use client";

// Catches any error in a page that doesn't have its own error.tsx.
// Users see a friendly message, never a stack trace.
import Button from "@/components/Button";

export default function AppError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-center">
      <p className="text-6xl">🫖💥</p>
      <h1 className="font-display text-3xl font-bold">Oops, the chai spilled</h1>
      <p className="max-w-md text-ink/70">Something went wrong on our side. It&apos;s not your fault. Please try again.</p>
      <div className="flex gap-2">
        <Button onClick={reset}>Try again</Button>
        <Button href="/" variant="ghost">Home</Button>
      </div>
    </div>
  );
}
