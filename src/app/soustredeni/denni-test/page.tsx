import type { Metadata } from "next";
import DailyTest from "@/components/DailyTest";
import FocusPageHeader from "@/components/FocusPageHeader";
import Footer from "@/components/Footer";
import Navigation from "@/components/Navigation";

const description =
  "Minutový test reakce s krátkou otázkou na spánek a náladu. Historie, osobní výchozí hodnota a semafor. Data zůstávají jen v prohlížeči.";

export const metadata: Metadata = {
  title: "Denní test reakce · Jirka Šedivec",
  description,
  openGraph: {
    title: "Denní test reakce · Jirka Šedivec",
    description,
    url: "https://jirisedivec.cz/soustredeni/denni-test",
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
          title="Denní test reakce"
          intro="Jedna minuta, jeden obdélník. Dělej test pravidelně ve stejnou dobu a sleduj, jak se tvoje rychlost mění oproti tvé obvyklé hladině."
          links={[
            { href: "/soustredeni", label: "Všechna cvičení" },
            { href: "/soustredeni/go-no-go", label: "Go a No go", muted: true },
          ]}
        />
        <section className="px-5 pb-12 sm:px-6 sm:pb-16">
          <div className="mx-auto max-w-6xl">
            <DailyTest />
          </div>
        </section>
        <section className="px-5 pb-20 sm:px-6 sm:pb-28">
          <div className="mx-auto max-w-6xl">
            <h2 className="font-display text-2xl text-foreground sm:text-3xl">Tip</h2>
            <p className="mt-3 max-w-xl text-foreground/70">
              Nejlepší je test dělat každý den ve stejnou dobu, třeba po ránu před snídaní. První dva testy jsou seznamovací a do tvé výchozí hodnoty se nepočítají. Je to zkrácená verze na jednu minutu, proto je méně přesná než klasický tříminutový PVT B.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
