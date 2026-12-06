import type { Metadata } from "next";
import Image from "next/image";
import Button from "@/components/Button";
import RoomCard from "@/components/RoomCard";
import SectionHeading from "@/components/SectionHeading";
import StatCard from "@/components/StatCard";
import TimerRing from "@/components/TimerRing";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Focus 25. Chai 5. Repeat.",
  description: "A cozy Pomodoro timer with desi focus rooms, a to-do list and session history.",
};

const steps = [
  { emoji: "📝", title: "Pick a task", text: "Write down the one thing you're doing. Just one. Your brain will thank you." },
  { emoji: "🍅", title: "Focus for 25", text: "Start the timer and do only that task. Phone face down, tabs closed." },
  { emoji: "☕", title: "Take a chai break", text: "Five minutes to stretch, sip and breathe. Every 4th break is a long one." },
];

// Server Component: it only shows data, no clicks or state needed.
// read fresh from the database on every visit
export const dynamic = "force-dynamic";

// Server Component: it reads straight from the database, no API call needed.
export default async function HomePage() {
  const [roomCount, pomodoroCount, featured] = await Promise.all([
    prisma.room.count({ where: { status: "APPROVED" } }),
    prisma.focusSession.count(),
    prisma.room.findMany({
      where: { status: "APPROVED", slug: { in: ["rainy-lahore", "code-cave", "ammi-watching"] } },
      orderBy: { name: "desc" },
    }),
  ]);

  return (
    <div className="flex flex-col gap-24">
      {/* hero: our headline painted onto a swirly night sky */}
      <section className="card relative overflow-hidden border-ink bg-ink">
        <Image
          src="/paint/hero-night.webp"
          alt="A painted night sky with swirling stars over golden hills"
          fill
          priority
          sizes="(max-width: 1200px) 100vw, 1150px"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/70 via-ink/25 to-transparent" />
        <div className="relative grid items-center gap-10 px-6 py-12 sm:px-10 lg:grid-cols-2 lg:py-16">
          <div className="flex flex-col items-start gap-6 text-cream">
            <span className="rotate-[-2deg] font-hand text-2xl font-semibold text-butter">✦ once upon a deadline…</span>
            <h1 className="font-display text-5xl font-bold leading-[1.05] tracking-tight drop-shadow-[0_3px_0_rgb(23_34_74/0.6)] sm:text-6xl lg:text-7xl">
              Focus <span className="text-butter">25.</span>
              <br />
              Chai <span className="italic text-blush">5.</span>
              <br />
              Repeat.
            </h1>
            <p className="max-w-md text-lg text-cream/90">
              Chai Break is a little focus timer with big desi energy. Pick a vibe, pick a task, and let the tomato do
              the nagging so Ammi doesn&apos;t have to.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button href="/dashboard/focus" size="lg">
                ▶ Start focusing
              </Button>
              <Button href="/rooms" size="lg" variant="ghost">
                Browse rooms
              </Button>
            </div>
          </div>

          <div className="relative mx-auto">
            <div className="absolute -left-6 -top-6 z-10 rotate-[-8deg] rounded-2xl border-2 border-ink bg-butter px-3 py-1 font-hand text-xl font-bold shadow-pop">
              ⭐ no login. no ads. just chai.
            </div>
            <Image
              src="/planet.svg"
              alt="A tiny planet with a steaming cup of chai on it"
              width={140}
              height={140}
              className="absolute -right-14 -top-14 z-10 hidden animate-float sm:block"
              priority
            />
            <div className="card animate-float rotate-2 bg-paper/90 p-6 backdrop-blur-sm">
              <TimerRing progress={0.62} size={240}>
                <div className="text-center">
                  <p className="font-display text-5xl font-bold tabular-nums">09:24</p>
                  <p className="text-sm font-semibold text-ink/60">deep in the zone…</p>
                </div>
              </TimerRing>
            </div>
            <div className="absolute -bottom-6 -right-4 z-10 flex items-center gap-2 rounded-2xl border-2 border-ink bg-paper p-2 pr-4 shadow-pop">
              <Image src="/logo.svg" alt="" width={36} height={36} />
              <span className="text-sm font-bold">Chai in 9 min ☕</span>
            </div>
          </div>
        </div>
      </section>

      {/* quick stats */}
      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard emoji="🏠" label="Focus rooms to choose from" value={roomCount} color="sky" />
        <StatCard emoji="🍅" label="Pomodoros finished by our users" value={pomodoroCount} color="tomato" />
        <StatCard emoji="☕" label="Cups of chai recommended" value="∞" color="butter" />
      </section>

      {/* how it works */}
      <section className="flex flex-col gap-8">
        <SectionHeading
          eyebrow="Chapter I · how it works"
          title="Three steps. Zero overthinking."
          subtitle="The Pomodoro technique splits work into short, timed bursts with breaks in between."
        />
        <ol className="grid gap-5 md:grid-cols-3">
          {steps.map((step, i) => (
            <li key={step.title} className="card relative flex flex-col gap-2 p-6">
              <span className="absolute -top-4 right-5 grid size-9 place-items-center rounded-full border-2 border-ink bg-tomato font-display font-bold text-white">
                {i + 1}
              </span>
              <span className="text-4xl">{step.emoji}</span>
              <h3 className="font-display text-xl font-bold">{step.title}</h3>
              <p className="text-ink/70">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* featured rooms */}
      <section className="flex flex-col gap-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            eyebrow="Chapter II · the little worlds"
            title="Pick your vibe"
            subtitle="Every room is a mood plus a timer preset. Rainy Lahore? Code Cave? We've got you."
          />
          <Button href="/rooms" variant="secondary">
            See all {roomCount} rooms →
          </Button>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((room) => (
            <RoomCard key={room.id} room={room} />
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="card relative flex flex-col items-center gap-4 overflow-hidden bg-ink px-6 py-14 text-center text-cream">
        <Image src="/paint/footer-night.webp" alt="" fill sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-ink/65" />
        <p className="relative text-5xl">⭐☕🌙☕⭐</p>
        <h2 className="relative font-display text-3xl font-bold sm:text-4xl">Your assignment won&apos;t finish itself.</h2>
        <p className="relative max-w-lg text-cream/85">But 25 minutes at a time, it actually will. Start one pomodoro right now.</p>
        <Button href="/register" size="lg" variant="secondary" className="relative">
          Let&apos;s go →
        </Button>
      </section>
    </div>
  );
}
