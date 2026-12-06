"use client";

// Client Component because useActionState() holds the createRoom / updateRoom
// result. Validation (zod) and the ownership check happen on the server.
import Image from "next/image";
import { useActionState } from "react";
import { createRoom, updateRoom } from "@/app/actions/rooms";
import { CATEGORIES, ROOM_IMAGES } from "@/lib/constants";
import { emptyForm } from "@/lib/form";
import FieldError from "./FieldError";
import FormMessage from "./FormMessage";
import SubmitButton from "./SubmitButton";

export type RoomFormValues = {
  id: string;
  name: string;
  emoji: string;
  tagline: string;
  description: string;
  category: string;
  focusMinutes: number;
  breakMinutes: number;
  longBreakMinutes: number;
  intensity: number;
  sounds: string[];
  bestFor: string[];
  image: string;
};

type RoomFormProps = { room?: RoomFormValues; isAdmin: boolean };

export default function RoomForm({ room, isAdmin }: RoomFormProps) {
  const action = room ? updateRoom.bind(null, room.id) : createRoom;
  const [state, formAction] = useActionState(action, emptyForm);
  const e = state.errors ?? {};
  const v = state.values ?? {
    name: room?.name ?? "",
    emoji: room?.emoji ?? "",
    tagline: room?.tagline ?? "",
    description: room?.description ?? "",
    category: room?.category ?? "",
    focusMinutes: String(room?.focusMinutes ?? 25),
    breakMinutes: String(room?.breakMinutes ?? 5),
    longBreakMinutes: String(room?.longBreakMinutes ?? 15),
    intensity: String(room?.intensity ?? 1),
    sounds: room?.sounds.join(", ") ?? "",
    bestFor: room?.bestFor.join(", ") ?? "",
    image: room?.image ?? ROOM_IMAGES[0],
  };
  const input = (f: string) =>
    `w-full rounded-2xl border-2 bg-paper px-4 py-3 outline-none focus:ring-4 ${e[f] ? "border-tomato focus:ring-tomato/30" : "border-ink focus:ring-butter"}`;
  const field = (name: string, label: string, el: React.ReactNode, hint?: string) => (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-sm font-bold">{label}</label>
      {el}
      {e[name] ? <FieldError message={e[name]} /> : hint && <p className="text-xs text-ink/60">{hint}</p>}
    </div>
  );

  return (
    <form action={formAction} noValidate className="card flex flex-col gap-5 p-6">
      <FormMessage ok={state.ok} message={state.message} />
      {!isAdmin && (
        <p className="rounded-2xl border-2 border-dashed border-ink/40 px-4 py-2 text-sm text-ink/70">
          🛡️ New rooms and edits are checked by an admin before they appear on the site.
        </p>
      )}

      <div className="grid gap-5 sm:grid-cols-[1fr_120px]">
        {field("name", "Room name", <input id="name" name="name" defaultValue={v.name} className={input("name")} />)}
        {field("emoji", "Emoji", <input id="emoji" name="emoji" defaultValue={v.emoji} placeholder="🌧️" className={input("emoji")} />)}
      </div>
      {field("tagline", "Tagline", <input id="tagline" name="tagline" defaultValue={v.tagline} className={input("tagline")} />)}
      {field("description", "Description", <textarea id="description" name="description" rows={4} defaultValue={v.description} className={input("description")} />)}

      <div className="grid gap-5 sm:grid-cols-2">
        {field("category", "Category",
          <select id="category" name="category" defaultValue={v.category} className={input("category")}>
            <option value="">Choose one…</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>)}
        {field("intensity", "Intensity",
          <select id="intensity" name="intensity" defaultValue={v.intensity} className={input("intensity")}>
            <option value="1">1 · Chill 🧘</option>
            <option value="2">2 · Focused 🎯</option>
            <option value="3">3 · Beast mode 🔥</option>
          </select>)}
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        {field("focusMinutes", "Focus (min)", <input id="focusMinutes" name="focusMinutes" type="number" defaultValue={v.focusMinutes} className={input("focusMinutes")} />)}
        {field("breakMinutes", "Break (min)", <input id="breakMinutes" name="breakMinutes" type="number" defaultValue={v.breakMinutes} className={input("breakMinutes")} />)}
        {field("longBreakMinutes", "Long break (min)", <input id="longBreakMinutes" name="longBreakMinutes" type="number" defaultValue={v.longBreakMinutes} className={input("longBreakMinutes")} />)}
      </div>

      {field("sounds", "Sounds", <input id="sounds" name="sounds" defaultValue={v.sounds} placeholder="Rain, Kettle, Ceiling fan" className={input("sounds")} />, "Separate with commas")}
      {field("bestFor", "Best for", <input id="bestFor" name="bestFor" defaultValue={v.bestFor} placeholder="Reading, Revision" className={input("bestFor")} />, "Separate with commas")}

      <fieldset>
        <legend className="mb-2 text-sm font-bold">Cover painting</legend>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {ROOM_IMAGES.map((src) => (
            <label key={src} className="relative aspect-[8/5] cursor-pointer overflow-hidden rounded-xl border-2 border-ink/20 has-[:checked]:border-ink has-[:checked]:ring-4 has-[:checked]:ring-butter">
              <input type="radio" name="image" value={src} defaultChecked={v.image === src} className="sr-only" />
              <Image src={src} alt="" fill sizes="120px" className="object-cover" />
            </label>
          ))}
        </div>
        <FieldError message={e.image} />
      </fieldset>

      <SubmitButton className="w-full">{room ? "💾 Save room" : "✨ Create room"}</SubmitButton>
    </form>
  );
}
