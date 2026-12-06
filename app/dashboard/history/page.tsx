import type { Metadata } from "next";
import SectionHeading from "@/components/SectionHeading";
import SessionHistory from "@/components/SessionHistory";
import { requireUser } from "@/lib/authz";
import { getMySessions } from "@/lib/queries";

export const metadata: Metadata = { title: "Session history" };

export default async function HistoryPage() {
  const user = await requireUser("/dashboard/history");
  const sessions = await getMySessions(user.id);
  return (
    <div className="flex flex-col gap-8">
      <SectionHeading as="h1" eyebrow="Chapter IV · the journal" title="Look how far you've come ✨" subtitle="Every finished pomodoro is saved here." />
      <SessionHistory sessions={sessions} />
    </div>
  );
}
