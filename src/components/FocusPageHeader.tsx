import Link from "next/link";

type HeaderLink = { href: string; label: string; muted?: boolean };

type FocusPageHeaderProps = {
  eyebrow: string;
  title: string;
  intro: string;
  links: HeaderLink[];
};

export default function FocusPageHeader({ eyebrow, title, intro, links }: FocusPageHeaderProps) {
  return (
    <section className="relative overflow-hidden px-5 pt-28 pb-8 sm:px-6 sm:pt-32 sm:pb-10 lg:pt-36">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_0%_0%,rgba(31,111,106,0.12),transparent_55%)]"
      />
      <div className="relative mx-auto max-w-6xl">
        <p className="rise text-sm text-teal sm:text-base">{eyebrow}</p>
        <h1 className="rise rise-d1 mt-3 font-display text-4xl leading-[0.95] font-medium tracking-tight text-foreground sm:text-5xl lg:text-7xl">
          {title}
        </h1>
        <p className="rise rise-d2 mt-6 max-w-xl text-base leading-relaxed text-foreground/70 sm:text-lg">
          {intro}
        </p>
        <div className="rise rise-d3 mt-8 flex flex-wrap gap-x-8 gap-y-3 text-lg">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`group inline-flex items-center gap-2 ${link.muted ? "text-foreground/65" : ""}`}
            >
              {link.label}
              <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
