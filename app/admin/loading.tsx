// Shown while a dashboard page loads its data from the database.
export default function Loading() {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-center">
      <p className="animate-float text-6xl">🛡️</p>
      <p className="font-display text-2xl font-bold">Opening the control room…</p>
      <p className="text-ink/60">Counting pomodoros, checking rooms.</p>
    </div>
  );
}
