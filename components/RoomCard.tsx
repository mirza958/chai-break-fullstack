import Image from "next/image";
import Link from "next/link";
import Badge from "./Badge";
import type { RoomCardData } from "@/types";

type RoomCardProps = {
  room: RoomCardData;
  variant?: "full" | "compact"; // compact = smaller card for "more rooms" rows
  priority?: boolean;
};

const categoryColor: Record<string, "sky" | "tomato" | "lilac" | "matcha"> = {
  Study: "sky",
  "Deep Work": "tomato",
  Creative: "lilac",
  Chill: "matcha",
};

export default function RoomCard({ room, variant = "full", priority = false }: RoomCardProps) {
  const compact = variant === "compact";
  return (
    <Link
      href={`/rooms/${room.slug}`}
      className="card group flex h-full flex-col overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:rotate-[-0.6deg] hover:shadow-pop-lg"
    >
      <div className={`relative overflow-hidden border-b-2 border-ink ${compact ? "h-28" : "h-44"}`}>
        <Image
          src={room.image}
          alt={`${room.name} illustration`}
          fill
          priority={priority}
          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <span className="absolute left-3 top-3 grid size-11 place-items-center rounded-2xl border-2 border-ink bg-paper text-2xl shadow-pop">
          {room.emoji}
        </span>
        <span className="absolute bottom-3 right-3 rounded-full border-2 border-ink bg-paper px-2.5 py-0.5 font-display text-sm font-bold">
          {room.focusMinutes}/{room.breakMinutes}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className={`font-display font-bold leading-tight ${compact ? "text-lg" : "text-xl"}`}>{room.name}</h3>
        </div>
        {!compact && <p className="text-sm text-ink/70">{room.tagline}</p>}
        <div className="mt-auto flex flex-wrap gap-1.5 pt-2">
          <Badge color={categoryColor[room.category] ?? "sky"}>{room.category}</Badge>
          {!compact && <Badge>{"🔥".repeat(room.intensity)}</Badge>}
        </div>
      </div>
    </Link>
  );
}
