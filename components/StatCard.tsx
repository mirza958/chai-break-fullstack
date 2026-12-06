type StatCardProps = {
  emoji: string;
  label: string;
  value: string | number;
  color?: "tomato" | "matcha" | "butter" | "lilac" | "sky" | "blush";
};

const bg = {
  tomato: "bg-tomato/15",
  matcha: "bg-matcha/25",
  butter: "bg-butter/40",
  lilac: "bg-lilac/40",
  sky: "bg-sky/40",
  blush: "bg-blush/50",
};

export default function StatCard({ emoji, label, value, color = "butter" }: StatCardProps) {
  return (
    <div className={`card flex items-center gap-3 p-4 ${bg[color]}`}>
      <span className="grid size-12 shrink-0 place-items-center rounded-2xl border-2 border-ink bg-paper text-2xl">
        {emoji}
      </span>
      <div>
        <p className="font-display text-2xl font-bold leading-none">{value}</p>
        <p className="mt-1 text-sm text-ink/70">{label}</p>
      </div>
    </div>
  );
}
