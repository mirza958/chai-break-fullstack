import type { ReactNode } from "react";

type TimerRingProps = {
  progress: number; // 0 to 1
  size?: number;
  color?: string;
  children?: ReactNode;
};

// A circular progress ring drawn with SVG. No state, so it can be used anywhere.
export default function TimerRing({ progress, size = 280, color = "#d9792b", children }: TimerRingProps) {
  const stroke = 14;
  const radius = (size - stroke - 6) / 2; // leave room for the outline
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - Math.min(Math.max(progress, 0), 1));

  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="#fbf5e6" stroke="#17224a" strokeWidth={stroke + 4} />
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#e8dfc6" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.3s linear" }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  );
}
