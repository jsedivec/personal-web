import type { Metadata } from "next";
import FocusGame from "@/components/FocusGame";
import FocusPageHeader from "@/components/FocusPageHeader";
import Footer from "@/components/Footer";
import Navigation from "@/components/Navigation";

const description =
  "Koncentrační tabulka online: najdi čísla po řadě od nuly. Na výběr je 10, 25, 50 nebo 100 čísel, měření času, rekord a nápověda.";

export const metadata: Metadata = {
  title: "Koncentrační tabulka · Jirka Šedivec",
  description,
  openGraph: {
    title: "Koncentrační tabulka · Jirka Šedivec",
    description,
    url: "https://jirisedivec.cz/soustredeni/koncentracni-tabulka",
    locale: "cs_CZ",
  },
};

export default function KoncentracniTabulkaPage() {
  return (
    <>
      <Navigation />
      <main>
        <FocusPageHeader
          eyebrow="Soustředění"
          title="Koncentrační tabulka"
          intro="Najdi čísla po řadě od nuly. Pro začátek stačí 25 čísel, plná stovka je zkouška výdrže."
          links={[
            { href: "/soustredeni", label: "Všechna cvičení" },
            { href: "/soustredeni/schulte", label: "Schulteho tabulka", muted: true },
          ]}
        />
        <section className="px-5 pb-12 sm:px-6 sm:pb-16">
          <div className="mx-auto max-w-6xl">
            <FocusGame exercise="mrizka" />
          </div>
        </section>
        <section className="px-5 pb-20 sm:px-6 sm:pb-28">
          <div className="mx-auto max-w-6xl">
            <h2 className="font-display text-2xl text-foreground sm:text-3xl">Tip</h2>
            <p className="mt-3 max-w-xl text-foreground/70">
              Nehledej každé číslo od začátku. Pamatuj si, kde jsi skončil, a oči nech klouzat po
              tabulce. Na čas se dívej až po hře.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
