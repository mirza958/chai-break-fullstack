"use client";

// error.tsx must be a Client Component. Next.js shows it if the page throws
// (for example the database is unreachable). No stack trace is shown.
import Button from "@/components/Button";

export default function RoomsError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="card mx-auto flex max-w-lg flex-col items-center gap-3 p-8 text-center">
      <p className="text-5xl">🫖</p>
      <h1 className="font-display text-2xl font-bold">The rooms didn&apos;t load</h1>
      <p className="text-ink/70">Something went wrong while brewing the room list. Please try again.</p>
      <div className="flex gap-2">
        <Button onClick={reset}>Try again</Button>
        <Button href="/" variant="ghost">Home</Button>
      </div>
    </div>
  );
}
