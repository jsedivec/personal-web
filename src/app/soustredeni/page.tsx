import type { Metadata } from "next";
import Link from "next/link";
import FocusPageHeader from "@/components/FocusPageHeader";
import Footer from "@/components/Footer";
import Navigation from "@/components/Navigation";

const description =
  "Dvě krátká cvičení na soustředění: Schulteho tabulka a koncentrační tabulka. Měř si čas, sleduj rekord a zkus ho příště porazit.";

export const metadata: Metadata = {
  title: "Soustředění · Jirka Šedivec",
  description,
  openGraph: {
    title: "Soustředění · Jirka Šedivec",
    description,
    url: "https://jirisedivec.cz/soustredeni",
    locale: "cs_CZ",
  },
};

const exercises = [
  {
    href: "/soustredeni/schulte",
    number: "5×5",
    title: "Schulteho tabulka",
    text: "Najdi čísla od jedničky nahoru. Tabulky od 3×3 do 7×7. Dívej se doprostřed a čísla hledej koutkem oka.",
    cta: "Začít",
  },
  {
    href: "/soustredeni/koncentracni-tabulka",
    number: "100",
    title: "Koncentrační tabulka",
    text: "Najdi čísla po řadě od nuly. Na výběr je 10, 25, 50 nebo 100 čísel. Čím větší tabulka, tím delší výdrž.",
    cta: "Začít",
  },
];

const tips = [
  "Stačí pár minut. Telefon nebo počítač a klidné místo.",
  "Chyba tě stojí čas, takže zrychluj postupně.",
  "Rekordy se ukládají jen v tomto prohlížeči.",
];

export default function SoustredeniPage() {
  return (
    <>
      <Navigation />
      <main>
        <FocusPageHeader
          eyebrow="Trénink pozornosti"
          title="Soustředění"
          intro="Dvě krátká cvičení pro pozornost. Měř si čas, sleduj rekord a zkus ho příště porazit."
          links={[
            { href: "/vanoce", label: "Advent v pohybu" },
            { href: "/", label: "Domů", muted: true },
          ]}
        />

        <section className="px-5 pb-12 sm:px-6 sm:pb-16">
          <div className="mx-auto grid max-w-6xl gap-4 sm:grid-cols-2 sm:gap-6">
            {exercises.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group flex min-h-56 flex-col justify-between rounded-sm border border-gold/60 bg-paper px-5 py-5 transition-colors hover:border-teal/60 sm:px-6 sm:py-6"
              >
                <span className="font-display text-5xl leading-none text-teal sm:text-6xl">
                  {item.number}
                </span>
                <span className="mt-8 block">
                  <span className="block font-display text-2xl text-foreground sm:text-3xl">
                    {item.title}
                  </span>
                  <span className="mt-3 block max-w-md text-foreground/70">{item.text}</span>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm text-teal">
                    {item.cta}
                    <span
                      aria-hidden
                      className="transition-transform duration-300 group-hover:translate-x-1"
                    >
                      →
                    </span>
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="px-5 pb-20 sm:px-6 sm:pb-28">
          <div className="mx-auto max-w-6xl">
            <h2 className="font-display text-2xl text-foreground sm:text-3xl">Jak na to</h2>
            <ul className="mt-5 grid gap-3 text-foreground/70 sm:grid-cols-3 sm:gap-6">
              {tips.map((tip) => (
                <li key={tip} className="border-t border-foreground/10 pt-3">
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
