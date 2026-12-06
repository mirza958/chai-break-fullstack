"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/admin", label: "📊 Overview" },
  { href: "/admin/rooms", label: "🏠 Rooms" },
  { href: "/admin/users", label: "👥 Users" },
];

// Client Component only for usePathname() (highlights the current tab).
export default function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin" className="flex flex-wrap gap-2">
      {tabs.map((t) => {
        const active = t.href === "/admin" ? pathname === t.href : pathname.startsWith(t.href);
        return (
          <Link key={t.href} href={t.href} className={`rounded-full border-2 border-ink px-4 py-2 text-sm font-semibold ${active ? "bg-ink text-cream" : "bg-paper hover:bg-butter"}`}>
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
