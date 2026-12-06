import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import Badge from "@/components/Badge";
import ReviewForm from "@/components/ReviewForm";
import RoomCard from "@/components/RoomCard";
import SaveRoomButton from "@/components/SaveRoomButton";
import SectionHeading from "@/components/SectionHeading";
import StartRoomButton from "@/components/StartRoomButton";
import { getCurrentUser } from "@/lib/authz";
import { formatDateTime, intensityLabel } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { canManageRoom } from "@/lib/rooms";

// cache() = generateMetadata and the page share ONE database query per request
const getRoom = cache((slug: string) =>
  prisma.room.findUnique({
    where: { slug },
    include: {
      curator: { select: { name: true } },
      reviews: { orderBy: { createdAt: "desc" }, include: { user: { select: { name: true } } } },
    },
  }),
);

export async function generateMetadata({ params }: PageProps<"/rooms/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const room = await getRoom(slug);
  if (!room || room.status !== "APPROVED") return { title: "Room not found" };
  return { title: `${room.emoji} ${room.name}`, description: room.tagline };
}

// Server Component: reads the slug from the URL and loads that room from the database.
export default async function RoomDetailPage({ params }: PageProps<"/rooms/[slug]">) {
  const { slug } = await params;
  const [room, user] = await Promise.all([getRoom(slug), getCurrentUser()]);
  if (!room) notFound(); // unknown slug -> 404 page

  // rooms waiting for approval are only visible to their curator and admins
  if (room.status !== "APPROVED" && !(user && canManageRoom(room, user))) notFound();

  const similar = await prisma.room.findMany({
    where: { status: "APPROVED", category: room.category, id: { not: room.id } },
    take: 3,
  });
  const saved = user ? room.savedByIds.includes(user.id) : false;
  const myReview = user ? room.reviews.find((r) => r.userId === user.id) : undefined;
  const avg = room.reviews.length
    ? (room.reviews.reduce((sum, r) => sum + r.rating, 0) / room.reviews.length).toFixed(1)
    : null;

  // one full cycle = 4 focus blocks with breaks in between, then a long break
  const cycle = [1, 2, 3, 4];
  const cycleMinutes = room.focusMinutes * 4 + room.breakMinutes * 3 + room.longBreakMinutes;

  return (
    <div className="flex flex-col gap-14">
      <Link href="/rooms" className="w-fit text-sm font-semibold text-ink/70 hover:text-ink">
        ← All rooms
      </Link>

      <section className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
        <div className="card relative aspect-[8/5] overflow-hidden">
          <Image src={room.image} alt={`${room.name} illustration`} fill priority sizes="(max-width: 1024px) 100vw, 55vw" className="object-cover" />
          <span className="absolute left-4 top-4 grid size-16 place-items-center rounded-3xl border-2 border-ink bg-paper text-4xl shadow-pop">
            {room.emoji}
          </span>
        </div>

        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap gap-2">
            <Badge color="butter">{room.category}</Badge>
            <Badge>{intensityLabel(room.intensity)}</Badge>
            {avg && <Badge color="sky">⭐ {avg} ({room.reviews.length})</Badge>}
            {room.status !== "APPROVED" && <Badge color="tomato">{room.status}</Badge>}
          </div>
          <h1 className="font-display text-4xl font-bold leading-tight sm:text-5xl">{room.name}</h1>
          <p className="font-display text-xl italic text-ink/80">“{room.tagline}”</p>
          <p className="text-ink/75">{room.description}</p>

          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Focus", value: room.focusMinutes, bg: "bg-tomato/15" },
              { label: "Break", value: room.breakMinutes, bg: "bg-matcha/25" },
              { label: "Long break", value: room.longBreakMinutes, bg: "bg-lilac/40" },
            ].map((item) => (
              <div key={item.label} className={`rounded-2xl border-2 border-ink p-3 text-center ${item.bg}`}>
                <p className="font-display text-3xl font-bold">{item.value}</p>
                <p className="text-xs font-semibold text-ink/70">min {item.label.toLowerCase()}</p>
              </div>
            ))}
          </div>

          {room.curator && <p className="text-sm text-ink/60">Curated by {room.curator.name}</p>}

          <div className="flex flex-wrap items-center gap-3">
            <StartRoomButton room={room} />
            {user && room.status === "APPROVED" && <SaveRoomButton roomId={room.id} saved={saved} />}
          </div>
        </div>
      </section>

      <section className="grid gap-5 md:grid-cols-2">
        <div className="card p-5">
          <h2 className="font-display text-xl font-bold">🎧 What you&apos;ll hear</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {room.sounds.map((sound) => (
              <li key={sound} className="rounded-full border-2 border-ink bg-sky/40 px-3 py-1 text-sm font-semibold">
                {sound}
              </li>
            ))}
          </ul>
        </div>
        <div className="card p-5">
          <h2 className="font-display text-xl font-bold">🎯 Best for</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {room.bestFor.map((item) => (
              <li key={item} className="rounded-full border-2 border-ink bg-butter/50 px-3 py-1 text-sm font-semibold">
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="card p-5">
        <h2 className="font-display text-xl font-bold">🔁 One full cycle in this room</h2>
        <p className="text-sm text-ink/60">
          4 focus blocks, short breaks between them, then a long break — about {Math.round(cycleMinutes / 6) / 10} hours.
        </p>
        <div className="mt-4 flex h-10 w-full overflow-hidden rounded-full border-2 border-ink">
          {cycle.map((n) => (
            <div key={n} className="contents">
              <div className="grid place-items-center bg-tomato text-xs font-bold text-white" style={{ flex: room.focusMinutes }}>
                🍅
              </div>
              {n < 4 && <div className="border-x-2 border-ink bg-matcha" style={{ flex: room.breakMinutes }} />}
            </div>
          ))}
          <div className="grid place-items-center border-l-2 border-ink bg-lilac text-xs font-bold" style={{ flex: room.longBreakMinutes }}>
            🛋️
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="flex flex-col gap-4">
          <SectionHeading title="Reviews" subtitle={avg ? `Average ${avg} out of 5` : "No reviews yet. Be the first!"} />
          <ul className="flex flex-col gap-3">
            {room.reviews.map((r) => (
              <li key={r.id} className="card p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold">{r.user.name}</p>
                  <p aria-label={`${r.rating} out of 5`}>{"⭐".repeat(r.rating)}</p>
                </div>
                <p className="mt-1 text-ink/75">{r.comment}</p>
                <p className="mt-1 text-xs text-ink/50">{formatDateTime(r.createdAt.toISOString())}</p>
              </li>
            ))}
          </ul>
        </div>
        <div>
          {user ? (
            room.status === "APPROVED" && (
              <ReviewForm roomId={room.id} existing={myReview ? { rating: myReview.rating, comment: myReview.comment } : undefined} />
            )
          ) : (
            <div className="card p-5 text-center">
              <p className="font-semibold">Want to leave a review?</p>
              <Link href={`/login?callbackUrl=/rooms/${room.slug}`} className="mt-2 inline-block font-bold text-tomato underline">
                Log in first
              </Link>
            </div>
          )}
        </div>
      </section>

      {similar.length > 0 && (
        <section className="flex flex-col gap-6">
          <SectionHeading title={`More ${room.category.toLowerCase()} rooms`} />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((r) => (
              <RoomCard key={r.id} room={r} variant="compact" />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
