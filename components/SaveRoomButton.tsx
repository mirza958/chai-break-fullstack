import { toggleSaveRoom } from "@/app/actions/rooms";
import SubmitButton from "./SubmitButton";

type SaveRoomButtonProps = { roomId: string; saved: boolean };

// A Server Component: just a form whose action is the toggleSaveRoom Server Action.
// (The SubmitButton inside is a small Client Component for the "Saving…" state.)
export default function SaveRoomButton({ roomId, saved }: SaveRoomButtonProps) {
  return (
    <form action={toggleSaveRoom.bind(null, roomId)}>
      <SubmitButton variant={saved ? "secondary" : "ghost"} size="lg" pendingText="Saving…">
        {saved ? "💛 Saved" : "🤍 Save room"}
      </SubmitButton>
    </form>
  );
}
