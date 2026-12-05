import type { Metadata } from "next";
import FocusGame from "@/components/FocusGame";
import FocusPageHeader from "@/components/FocusPageHeader";
import Footer from "@/components/Footer";
import Navigation from "@/components/Navigation";

const description =
  "Schulteho tabulka online: klepej na čísla od jedničky nahoru. Velikosti od 3×3 do 7×7, měření času a rekord.";

export const metadata: Metadata = {
  title: "Schulteho tabulka · Jirka Šedivec",
  description,
  openGraph: {
    title: "Schulteho tabulka · Jirka Šedivec",
    description,
    url: "https://jirisedivec.cz/soustredeni/schulte",
    locale: "cs_CZ",
  },
};

export default function SchultePage() {
  return (
    <>
      <Navigation />
      <main>
        <FocusPageHeader
          eyebrow="Soustředění"
          title="Schulteho tabulka"
          intro="Klepej na čísla od jedničky po řadě. Začni na 5×5, až půjde čas dolů, zkus větší tabulku."
          links={[
            { href: "/soustredeni", label: "Všechna cvičení" },
            { href: "/soustredeni/koncentracni-tabulka", label: "Koncentrační tabulka", muted: true },
          ]}
        />
        <section className="px-5 pb-12 sm:px-6 sm:pb-16">
          <div className="mx-auto max-w-6xl">
            <FocusGame exercise="schulte" />
          </div>
        </section>
        <section className="px-5 pb-20 sm:px-6 sm:pb-28">
          <div className="mx-auto max-w-6xl">
            <h2 className="font-display text-2xl text-foreground sm:text-3xl">Tip</h2>
            <p className="mt-3 max-w-xl text-foreground/70">
              Dívej se doprostřed tabulky a čísla hledej koutkem oka. Dýchej klidně a zbytečně
              neprohlížej políčka jedno po druhém.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
