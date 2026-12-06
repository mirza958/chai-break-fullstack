"use client";

// Client Component because: the mobile menu open/close needs useState + onClick,
// usePathname highlights the current page, and the mini timer reads live state.
// Who is logged in comes from the server (layout.tsx reads the session and passes it in).
// Hiding links here is only for looks. The real protection is in proxy.ts and on the server.

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { logoutAction } from "@/app/actions/auth";
import type { AppRole } from "@/lib/constants";
import { formatClock } from "@/lib/format";
import { useFocus } from "./FocusProvider";

type NavbarProps = {
  user: { name: string; role: AppRole } | null;
};

type NavLink = { href: string; label: string };

function linksFor(user: NavbarProps["user"]): NavLink[] {
  const links: NavLink[] = [{ href: "/rooms", label: "Rooms" }];
  if (!user) return [...links, { href: "/about", label: "About" }];
  links.push(
    { href: "/dashboard/focus", label: "Timer" },
    { href: "/dashboard/tasks", label: "Tasks" },
    { href: "/dashboard/history", label: "History" },
  );
  if (user.role === "CURATOR" || user.role === "ADMIN") links.push({ href: "/curator", label: "My rooms" });
  if (user.role === "ADMIN") links.push({ href: "/admin", label: "Admin" });
  return links;
}

const roleBadge: Record<AppRole, string> = { USER: "🙂 User", CURATOR: "🎨 Curator", ADMIN: "🛡️ Admin" };

export default function Navbar({ user }: NavbarProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { secondsLeft, isRunning, mode } = useFocus();
  const links = linksFor(user);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink bg-cream/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link href={user ? "/dashboard" : "/"} className="flex shrink-0 items-center gap-2" onClick={() => setOpen(false)}>
          <Image src="/logo.svg" alt="Chai Break logo" width={40} height={40} priority />
          <span className="hidden font-display text-xl font-bold tracking-tight sm:inline">Chai Break</span>
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={`rounded-full px-3.5 py-2 text-sm font-semibold transition ${
                  isActive(link.href) ? "border-2 border-ink bg-butter shadow-pop" : "border-2 border-transparent hover:bg-ink/5"
                }`}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          {user && (
            <Link
              href="/dashboard/focus"
              className={`flex items-center gap-1.5 rounded-full border-2 border-ink px-3 py-1.5 font-display text-sm font-bold shadow-pop ${
                mode === "focus" ? "bg-tomato text-white" : "bg-matcha"
              }`}
              aria-label="Open timer"
            >
              <span className={isRunning ? "animate-pulse" : ""}>{mode === "focus" ? "🍅" : "☕"}</span>
              {formatClock(secondsLeft)}
            </Link>
          )}

          {user ? (
            <div className="hidden items-center gap-2 lg:flex">
              <span className="rounded-full border-2 border-ink bg-paper px-3 py-1.5 text-xs font-bold" title={user.name}>
                {roleBadge[user.role]}
              </span>
              {/* logout is a form whose action is a Server Action */}
              <form action={logoutAction}>
                <button type="submit" className="rounded-full border-2 border-ink bg-paper px-3 py-1.5 text-sm font-semibold shadow-pop hover:bg-butter">
                  Log out
                </button>
              </form>
            </div>
          ) : (
            <div className="hidden items-center gap-2 lg:flex">
              <Link href="/login" className="rounded-full px-3 py-2 text-sm font-semibold hover:bg-ink/5">
                Log in
              </Link>
              <Link href="/register" className="rounded-full border-2 border-ink bg-tomato px-4 py-2 text-sm font-semibold text-white shadow-pop">
                Sign up
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="grid size-10 place-items-center rounded-full border-2 border-ink bg-paper text-lg shadow-pop lg:hidden"
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            {open ? "✕" : "☰"}
          </button>
        </div>
      </nav>

      {open && (
        <div className="animate-pop-in flex flex-col gap-2 border-t-2 border-ink px-4 py-4 lg:hidden">
          {user && <p className="px-1 text-sm font-semibold text-ink/70">Hi {user.name} · {roleBadge[user.role]}</p>}
          <ul className="flex flex-col gap-2">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={`block rounded-2xl border-2 border-ink px-4 py-3 font-semibold ${isActive(link.href) ? "bg-butter" : "bg-paper"}`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          {user ? (
            <form action={logoutAction}>
              <button type="submit" className="w-full rounded-2xl border-2 border-ink bg-paper px-4 py-3 text-left font-semibold">
                Log out
              </button>
            </form>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Link href="/login" onClick={() => setOpen(false)} className="rounded-2xl border-2 border-ink bg-paper px-4 py-3 text-center font-semibold">
                Log in
              </Link>
              <Link href="/register" onClick={() => setOpen(false)} className="rounded-2xl border-2 border-ink bg-tomato px-4 py-3 text-center font-semibold text-white">
                Sign up
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
