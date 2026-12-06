"use client";

// Client Component because search text, chosen category and sort order are
// state that changes as the user types and clicks. The rooms come from the
// database: the /rooms Server Component reads them and passes them in as props.
// (The same search/filter also exists on the API: GET /api/rooms?q=&category=&page=)

import { useState } from "react";
import EmptyState from "./EmptyState";
import RoomCard from "./RoomCard";
import SearchBar from "./SearchBar";
import type { RoomCardData } from "@/types";

type RoomCategory = string;

type SortOption = "name" | "shortest" | "longest" | "intensity";

type RoomBrowserProps = {
  rooms: RoomCardData[];
  categories: readonly RoomCategory[];
};

export default function RoomBrowser({ rooms, categories }: RoomBrowserProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<RoomCategory | "All">("All");
  const [sort, setSort] = useState<SortOption>("name");

  // 1) filter by search text  2) filter by category  3) sort
  const q = query.trim().toLowerCase();
  const filtered = rooms
    .filter(
      (room) =>
        q === "" ||
        room.name.toLowerCase().includes(q) ||
        room.tagline.toLowerCase().includes(q),
    )
    .filter((room) => category === "All" || room.category === category);

  // copy first with [...] so we never change the original array
  const visible = [...filtered].sort((a, b) => {
    if (sort === "shortest") return a.focusMinutes - b.focusMinutes;
    if (sort === "longest") return b.focusMinutes - a.focusMinutes;
    if (sort === "intensity") return b.intensity - a.intensity;
    return a.name.localeCompare(b.name);
  });

  const chips: (RoomCategory | "All")[] = ["All", ...categories];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
        <div className="flex-1">
          <SearchBar
            value={query}
            onChange={setQuery}
            placeholder="Try “coding”, “rain” or “exam”…"
            label="Search rooms"
          />
        </div>
        <label className="flex items-center gap-2 text-sm font-semibold">
          Sort
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortOption)}
            className="rounded-full border-2 border-ink bg-paper px-4 py-3 shadow-pop outline-none focus:ring-4 focus:ring-butter"
          >
            <option value="name">A → Z</option>
            <option value="shortest">Shortest focus first</option>
            <option value="longest">Longest focus first</option>
            <option value="intensity">Most intense first</option>
          </select>
        </label>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        {chips.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => setCategory(chip)}
            aria-pressed={category === chip}
            className={`rounded-full border-2 border-ink px-4 py-1.5 text-sm font-semibold transition ${
              category === chip ? "bg-ink text-cream" : "bg-paper hover:bg-butter"
            }`}
          >
            {chip}
          </button>
        ))}
        <span className="ml-auto self-center text-sm text-ink/60">
          {visible.length} room{visible.length === 1 ? "" : "s"}
        </span>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          emoji="🫖"
          title="No rooms match that"
          message="Try a different word or pick another category."
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((room, i) => (
            <RoomCard key={room.id} room={room} priority={i < 3} />
          ))}
        </div>
      )}
    </div>
  );
}
