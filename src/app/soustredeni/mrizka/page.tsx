import type { Metadata } from "next";
import FocusGame from "@/components/FocusGame";
import FocusPageHeader from "@/components/FocusPageHeader";
import Footer from "@/components/Footer";
import Navigation from "@/components/Navigation";

const description =
  "Číselná mřížka online: najdi čísla po řadě od nuly. Mřížka s 10, 25, 50 nebo 100 poli, měření času, rekord a nápověda.";

export const metadata: Metadata = {
  title: "Číselná mřížka · Jirka Šedivec",
  description,
  openGraph: {
    title: "Číselná mřížka · Jirka Šedivec",
    description,
    url: "https://jirisedivec.cz/soustredeni/mrizka",
    locale: "cs_CZ",
  },
};

export default function MrizkaPage() {
  return (
    <>
      <Navigation />
      <main>
        <FocusPageHeader
          eyebrow="Soustředění"
          title="Číselná mřížka"
          intro="Najdi čísla po řadě od nuly. Pro začátek stačí 25 polí, plná stovka je zkouška výdrže."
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
              mřížce. Na čas se dívej až po hře.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
