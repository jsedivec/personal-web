import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/Footer";
import Navigation from "@/components/Navigation";
import PoukazyForm from "@/components/PoukazyForm";

export const metadata: Metadata = {
  title: "Dárkové poukazy · Jirka Šedivec",
  description:
    "Dárkový poukaz na pohybové lekce Pohyb Plzeň v hodnotě 1 000, 1 500 nebo 2 000 Kč. Vyberte hodnotu, zanechte e-mail a já vám pošlu fakturu.",
  openGraph: {
    title: "Dárkové poukazy · Jirka Šedivec",
    description:
      "Dárkový poukaz na pohybové lekce Pohyb Plzeň v hodnotě 1 000, 1 500 nebo 2 000 Kč. Vyberte hodnotu, zanechte e-mail a já vám pošlu fakturu.",
    url: "https://jirisedivec.cz/poukazy",
    locale: "cs_CZ",
  },
};

export default function PoukazyPage() {
  return (
    <>
      <Navigation />
      <main>
        <section className="relative overflow-hidden px-5 pt-28 pb-10 sm:px-6 sm:pt-32 sm:pb-14 lg:pt-36">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_0%_0%,rgba(196,92,38,0.12),transparent_55%)]"
          />
          <div className="relative mx-auto max-w-6xl">
            <p className="rise text-sm text-ember sm:text-base">Pohyb Plzeň</p>
            <h1 className="rise rise-d1 mt-3 font-display text-4xl leading-[0.95] font-medium tracking-tight text-foreground sm:text-5xl lg:text-7xl">
              Dárkové poukazy
            </h1>
            <p className="rise rise-d2 mt-6 max-w-xl text-base leading-relaxed text-foreground/70 sm:text-lg">
              Poukaz na pohybové lekce v Plzni, v hodnotě 1 000, 1 500 nebo
              2 000 Kč. Vyberte hodnotu, zanechte e-mail a já vám pošlu fakturu.
              Po zaplacení dostanete poukaz e-mailem jako PDF.
            </p>
            <div className="rise rise-d3 mt-8 flex flex-wrap gap-x-8 gap-y-3 text-lg">
              <Link href="/vanoce" className="group inline-flex items-center gap-2">
                Advent v pohybu
                <span className="transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </Link>
              <Link href="/soustredeni" className="group inline-flex items-center gap-2">
                Soustředění
                <span className="transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </Link>
              <Link href="/" className="group inline-flex items-center gap-2 text-foreground/65">
                Domů
                <span className="transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </Link>
            </div>
          </div>
        </section>

        <section className="px-5 pb-20 sm:px-6 sm:pb-28">
          <div className="mx-auto max-w-6xl">
            <PoukazyForm />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
