// Small helper functions shared by many components.

/** 1500 -> "25:00" */
export function formatClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/** Always format in Pakistan time so server and browser show the same text. */
export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Karachi",
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function dayKey(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Karachi",
    weekday: "short",
  }).format(new Date(iso));
}

export function intensityLabel(level: number): string {
  return ["", "Chill 🧘", "Focused 🎯", "Beast mode 🔥"][level] ?? "Focused 🎯";
}

/** Today as yyyy-mm-dd in local time (used by the date input). */
export function todayISO(): string {
  const d = new Date();
  const offset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - offset).toISOString().slice(0, 10);
}

/** Date -> "2026-12-06" (for date inputs and task lists) */
export function toDateInput(date: Date | null): string | null {
  return date ? date.toISOString().slice(0, 10) : null;
}
