import type { ReactNode } from "react";

type EmptyStateProps = {
  emoji: string;
  title: string;
  message: string;
  action?: ReactNode;
};

export default function EmptyState({ emoji, title, message, action }: EmptyStateProps) {
  return (
    <div className="card flex flex-col items-center gap-2 border-dashed px-6 py-10 text-center">
      <span className="animate-float text-5xl">{emoji}</span>
      <h3 className="font-display text-xl font-bold">{title}</h3>
      <p className="max-w-sm text-ink/70">{message}</p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
