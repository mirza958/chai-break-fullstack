import type { ReactNode } from "react";

type BadgeProps = {
  children: ReactNode;
  color?: "tomato" | "matcha" | "butter" | "lilac" | "sky" | "blush" | "paper";
  className?: string;
};

const colors = {
  tomato: "bg-tomato text-white",
  matcha: "bg-matcha text-ink",
  butter: "bg-butter text-ink",
  lilac: "bg-lilac text-ink",
  sky: "bg-sky text-ink",
  blush: "bg-blush text-ink",
  paper: "bg-paper text-ink",
};

export default function Badge({ children, color = "paper", className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border-2 border-ink px-2.5 py-0.5 text-xs font-bold ${colors[color]} ${className}`}
    >
      {children}
    </span>
  );
}
