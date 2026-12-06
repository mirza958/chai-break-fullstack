type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  as?: "h1" | "h2"; // h1 for page titles, h2 for sections
};

export default function SectionHeading({ eyebrow, title, subtitle, align = "left", as = "h2" }: SectionHeadingProps) {
  const alignment = align === "center" ? "text-center mx-auto items-center" : "text-left items-start";
  const Heading = as;
  const size = as === "h1" ? "text-4xl sm:text-5xl" : "text-3xl sm:text-4xl";
  return (
    <div className={`flex max-w-2xl flex-col gap-2 ${alignment}`}>
      {eyebrow && (
        <span className="w-fit rotate-[-2deg] font-hand text-2xl font-semibold text-tomato">✦ {eyebrow}</span>
      )}
      <Heading className={`font-display font-bold leading-tight ${size}`}>{title}</Heading>
      {subtitle && <p className="text-base text-ink/70 sm:text-lg">{subtitle}</p>}
    </div>
  );
}
