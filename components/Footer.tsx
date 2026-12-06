import Image from "next/image";
import Link from "next/link";

const links = [
  { href: "/rooms", label: "Focus rooms" },
  { href: "/dashboard/focus", label: "Timer" },
  { href: "/dashboard/tasks", label: "Tasks" },
  { href: "/dashboard/history", label: "History" },
  { href: "/about", label: "About" },
];

export default function Footer() {
  return (
    <footer className="relative mt-20 overflow-hidden border-t-2 border-ink bg-ink text-cream">
      <Image src="/paint/footer-night.webp" alt="" fill sizes="100vw" className="object-cover opacity-35" />
      <div className="relative mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-hand text-xl text-butter">~ and they focused happily ever after ~</p>
          <p className="font-display text-2xl font-bold">Chai Break ☕⭐</p>
          <p className="text-sm text-cream/70">Focus 25. Chai 5. Repeat. Made with love (and too much chai) for CS4032.</p>
        </div>
        <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-butter">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
