"use client";

// Client Component because it handles a click, changes shared state and
// navigates with the router. The detail page around it stays a Server Component.

import { useRouter } from "next/navigation";
import Button from "./Button";
import { useFocus } from "./FocusProvider";
import type { RoomPreset } from "@/types";

type StartRoomButtonProps = {
  room: RoomPreset;
};

export default function StartRoomButton({ room: target }: StartRoomButtonProps) {
  const router = useRouter();
  const { changeRoom, room } = useFocus();
  const alreadyHere = room.slug === target.slug;

  function handleClick() {
    changeRoom(target);
    router.push("/dashboard/focus"); // logged out? the proxy sends you to /login first
  }

  return (
    <Button size="lg" onClick={handleClick} ariaLabel={`Start focusing in ${target.name}`}>
      {alreadyHere ? "▶ Continue in this room" : "▶ Start focusing here"}
    </Button>
  );
}
