import type { TeamMember } from "@/types";

// our group :)
export const team: TeamMember[] = [
  {
    name: "Irum Fatima",
    rollNo: "24I-2105",
    role: "Auth & security",
    emoji: "🔐",
    built: ["auth.ts + auth.config.ts", "proxy.ts", "Register / Login / Logout", "Navbar & layout", "403 + error pages"],
  },
  {
    name: "Tooba",
    rollNo: "24I-2078",
    role: "Database & rooms",
    emoji: "🧭",
    built: ["Prisma schema + seed", "Rooms API (CRUD)", "Rooms pages", "Reviews & saved rooms", "Curator area (3rd role)"],
  },
  {
    name: "Asma",
    rollNo: "24I-2109",
    role: "Timer, tasks & admin",
    emoji: "⏱️",
    built: ["Task Server Actions", "Tasks & sessions API", "Dashboard + timer saving", "Admin dashboard & users"],
  },
];
