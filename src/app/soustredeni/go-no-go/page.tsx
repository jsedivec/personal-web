import type { Metadata } from "next";
import GoNoGo from "@/components/GoNoGo";
import FocusPageHeader from "@/components/FocusPageHeader";
import Footer from "@/components/Footer";
import Navigation from "@/components/Navigation";

const description =
  "Hra na rychlou reakci a brzdění: na zelený kruh klepni, na oranžový čtverec ne. Měří reakci, vynechané podněty a zbrklá klepnutí.";

export const metadata: Metadata = {
  title: "Go a No go · Jirka Šedivec",
  description,
  openGraph: {
    title: "Go a No go · Jirka Šedivec",
    description,
    url: "https://jirisedivec.cz/soustredeni/go-no-go",
    locale: "cs_CZ",
  },
};

export default function Page() {
  return (
    <>
      <Navigation />
      <main>
        <FocusPageHeader
          eyebrow="Soustředění"
          title="Go a No go"
          intro="Na zelený kruh klepni co nejrychleji, na oranžový čtverec nereaguj. Počítá se rychlost i to, jak dobře se ubrzdíš."
          links={[
            { href: "/soustredeni", label: "Všechna cvičení" },
            { href: "/soustredeni/denni-test", label: "Denní test reakce", muted: true },
          ]}
        />
        <section className="px-5 pb-12 sm:px-6 sm:pb-16">
          <div className="mx-auto max-w-6xl">
            <GoNoGo />
          </div>
        </section>
        <section className="px-5 pb-20 sm:px-6 sm:pb-28">
          <div className="mx-auto max-w-6xl">
            <h2 className="font-display text-2xl text-foreground sm:text-3xl">Tip</h2>
            <p className="mt-3 max-w-xl text-foreground/70">
              Nejde o to být nejrychlejší. Když budeš klepat zbrkle, přibudou chyby na čtverci. Najdi tempo, ve kterém jsou obě chyby nízké.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
