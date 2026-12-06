import type { Metadata } from "next";
import Image from "next/image";
import Badge from "@/components/Badge";
import SectionHeading from "@/components/SectionHeading";
import { team } from "@/lib/team";

export const metadata: Metadata = {
  title: "About",
  description: "What the Pomodoro technique is, why we built Chai Break and who built it.",
};

const stack = ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS v4", "Prisma 6", "MongoDB", "Auth.js v5", "bcrypt", "zod"];

export default function AboutPage() {
  return (
    <div className="flex flex-col gap-16">
      <section className="grid items-center gap-8 md:grid-cols-[auto_1fr]">
        <div className="card mx-auto grid size-40 place-items-center bg-butter/50">
          <Image src="/logo.svg" alt="Chai Break logo" width={110} height={110} />
        </div>
        <SectionHeading
          as="h1"
          eyebrow="Prologue"
          title="Why a tomato? Why chai?"
          subtitle="The Pomodoro technique was created by Francesco Cirillo in the late 1980s. He used a tomato-shaped kitchen timer (pomodoro is Italian for tomato) to work in 25-minute bursts. We kept the tomato and swapped the espresso for chai."
        />
      </section>

      <section className="grid gap-5 md:grid-cols-3">
        {[
          { emoji: "🧠", title: "Less overwhelm", text: "A huge assignment becomes “just 25 minutes”. That's much easier to start." },
          { emoji: "📵", title: "Fewer distractions", text: "A visible timer is a promise to yourself: no phone until the ding." },
          { emoji: "☕", title: "Real rest", text: "Breaks are part of the plan, not something to feel guilty about." },
        ].map((item) => (
          <div key={item.title} className="card flex flex-col gap-2 p-6">
            <span className="text-4xl">{item.emoji}</span>
            <h2 className="font-display text-xl font-bold">{item.title}</h2>
            <p className="text-ink/70">{item.text}</p>
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-8">
        <SectionHeading eyebrow="the three travellers" title="Three students, many chais" />
        <div className="grid gap-5 md:grid-cols-3">
          {team.map((member) => (
            <article key={member.rollNo} className="card flex flex-col gap-3 p-6">
              <span className="grid size-16 place-items-center rounded-full border-2 border-ink bg-blush text-3xl">
                {member.emoji}
              </span>
              <div>
                <h3 className="font-display text-xl font-bold">{member.name}</h3>
                <p className="text-sm text-ink/60">
                  {member.rollNo} · {member.role}
                </p>
              </div>
              <ul className="flex flex-wrap gap-1.5">
                {member.built.map((item) => (
                  <li key={item}>
                    <Badge color="sky">{item}</Badge>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="card flex flex-col gap-4 p-6">
        <h2 className="font-display text-xl font-bold">🛠️ Built with</h2>
        <ul className="flex flex-wrap gap-2">
          {stack.map((tool) => (
            <li key={tool}>
              <Badge color="butter">{tool}</Badge>
            </li>
          ))}
        </ul>
        <p className="text-sm text-ink/60">
          Full stack: data lives in MongoDB through Prisma, pages read it in Server Components, and forms save through Server Actions and API routes.
        </p>
      </section>
    </div>
  );
}
