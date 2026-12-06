import type { Metadata } from "next";
import Button from "@/components/Button";

export const metadata: Metadata = {
  title: "Page not found",
  description: "This page took a chai break and never came back.",
};

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-5 text-center">
      <p className="font-display text-8xl font-bold text-tomato sm:text-9xl">4☕4</p>
      <h1 className="font-display text-3xl font-bold">This page went on a chai break.</h1>
      <p className="max-w-md text-ink/70">
        …and honestly, it&apos;s not coming back. The room or page you&apos;re looking for doesn&apos;t exist.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button href="/">Take me home</Button>
        <Button href="/rooms" variant="ghost">
          Browse rooms
        </Button>
      </div>
    </div>
  );
}
