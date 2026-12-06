"use client";

// Client Component only because usePathname() highlights the current tab.
import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/dashboard", label: "🏠 Overview" },
  { href: "/dashboard/focus", label: "🍅 Timer" },
  { href: "/dashboard/tasks", label: "✅ Tasks" },
  { href: "/dashboard/history", label: "📜 History" },
  { href: "/dashboard/saved", label: "💛 Saved" },
];

export default function DashboardNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Dashboard" className="-mx-4 overflow-x-auto px-4">
      <ul className="flex w-max gap-2">
        {tabs.map((t) => {
          const active = t.href === "/dashboard" ? pathname === t.href : pathname.startsWith(t.href);
          return (
            <li key={t.href}>
              <Link
                href={t.href}
                className={`block rounded-full border-2 border-ink px-4 py-2 text-sm font-semibold ${active ? "bg-ink text-cream" : "bg-paper hover:bg-butter"}`}
              >
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
