"use client";

import Button from "@/components/Button";

// Friendly error screen for the dashboard (no stack traces for users).
export default function CuratorError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="card mx-auto flex max-w-lg flex-col items-center gap-3 p-8 text-center">
      <p className="text-5xl">😵‍💫</p>
      <h1 className="font-display text-2xl font-bold">The curator studio couldn&apos;t load</h1>
      <p className="text-ink/70">We couldn&apos;t reach your data just now. Please try again.</p>
      <Button onClick={reset}>Try again</Button>
    </div>
  );
}
