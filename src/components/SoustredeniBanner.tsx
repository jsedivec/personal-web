import Link from "next/link";

export default function SoustredeniBanner() {
  return (
    <Link
      href="/soustredeni"
      className="group rise inline-flex max-w-full items-center gap-2 rounded-full border border-teal/25 bg-teal-soft px-3 py-1.5 text-sm text-teal transition-colors hover:border-teal/50"
    >
      <span className="font-medium">Soustředění</span>
      <span aria-hidden className="transition-transform group-hover:translate-x-0.5">
        →
      </span>
    </Link>
  );
}
