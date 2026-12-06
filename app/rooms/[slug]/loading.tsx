// Loading screen for a single room: a steaming cup while the page streams in.
export default function Loading() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-center">
      <div className="relative text-6xl">
        <span className="absolute -top-8 left-1/2 -translate-x-1/2 animate-steam text-3xl">〰️</span>
        ☕
      </div>
      <p className="font-display text-2xl font-bold">Brewing your room…</p>
      <p className="text-ink/60">Doodh, patti, thori si cheeni.</p>
    </div>
  );
}
