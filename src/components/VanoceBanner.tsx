import Link from "next/link";

export default function VanoceBanner() {
  return (
    <Link
      href="/vanoce"
      className="group rise inline-flex max-w-full items-center gap-2 rounded-full border border-ember/25 bg-ember-soft px-3 py-1.5 text-sm text-ember transition-colors hover:border-ember/50"
    >
      <span className="font-medium">Trénink na Vánoce</span>
      <span className="hidden text-ember/75 sm:inline">24 cviků na advent</span>
      <span aria-hidden className="transition-transform group-hover:translate-x-0.5">
        →
      </span>
    </Link>
  );
}
