// Shown automatically by Next.js while a /rooms page is loading.
export default function Loading() {
  return (
    <div className="flex flex-col gap-8">
      <div className="h-10 w-64 animate-pulse rounded-full bg-ink/10" />
      <div className="h-12 w-full animate-pulse rounded-full bg-ink/10" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-72 animate-pulse rounded-3xl border-2 border-ink/10 bg-ink/5" />
        ))}
      </div>
    </div>
  );
}
