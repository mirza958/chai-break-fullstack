import Link from "next/link";
import { deleteRoom, setRoomStatus } from "@/app/actions/rooms";

type RoomActionsProps = {
  roomId: string;
  status: string;
  canApprove: boolean; // admins only
};

// Server Component with small forms. Each button calls a Server Action,
// and each Server Action checks the role and ownership again on the server.
export default function RoomActions({ roomId, status, canApprove }: RoomActionsProps) {
  const btn = "rounded-full border-2 border-ink px-3 py-1 text-xs font-bold";
  return (
    <div className="flex flex-wrap gap-1.5">
      <Link href={`/curator/rooms/${roomId}/edit`} className={`${btn} bg-paper hover:bg-butter`}>Edit</Link>
      {canApprove && status !== "APPROVED" && (
        <form action={setRoomStatus.bind(null, roomId, "APPROVED")}>
          <button type="submit" className={`${btn} bg-matcha`}>Approve</button>
        </form>
      )}
      {canApprove && status !== "REJECTED" && (
        <form action={setRoomStatus.bind(null, roomId, "REJECTED")}>
          <button type="submit" className={`${btn} bg-blush`}>Reject</button>
        </form>
      )}
      <form action={deleteRoom.bind(null, roomId)}>
        <button type="submit" className={`${btn} bg-tomato text-white`}>Delete</button>
      </form>
    </div>
  );
}
