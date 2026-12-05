import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/Footer";
import Navigation from "@/components/Navigation";
import VanoceCalendar from "@/components/VanoceCalendar";
import { INSTAGRAM_PROFILE_URL, VANOCE_HASHTAG } from "@/data/vanoce";
import { getUnlockedCount, parsePreviewDate } from "@/lib/vanoce";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Advent v pohybu · Jirka Šedivec",
  description:
    "24 krátkých cviků na advent. Každý den jedno okénko, video zůstává na Instagramu. #adventvpohybu",
  openGraph: {
    title: "Advent v pohybu · Jirka Šedivec",
    description:
      "24 krátkých cviků na advent. Každý den jedno okénko, video zůstává na Instagramu. #adventvpohybu",
    url: "https://jirisedivec.cz/vanoce",
    locale: "cs_CZ",
  },
};

type PageProps = {
  searchParams: Promise<{ preview?: string }>;
};

export default async function VanocePage({ searchParams }: PageProps) {
  const params = await searchParams;
  const preview =
    process.env.NODE_ENV === "development" ? parsePreviewDate(params.preview) : null;
  const unlockedCount = getUnlockedCount(preview ?? new Date());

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
            <p className="rise text-sm text-ember sm:text-base">#{VANOCE_HASHTAG}</p>
            <h1 className="rise rise-d1 mt-3 font-display text-4xl leading-[0.95] font-medium tracking-tight text-foreground sm:text-5xl lg:text-7xl">
              Advent v pohybu
            </h1>
            <p className="rise rise-d2 mt-6 max-w-xl text-base leading-relaxed text-foreground/70 sm:text-lg">
              24 krátkých cviků, jeden na každý adventní den. Videa zůstávají na
              Instagramu, tady se každé ráno odemkne jedno okénko.
            </p>
            <div className="rise rise-d3 mt-8 flex flex-wrap gap-x-8 gap-y-3 text-lg">
              <a
                href={INSTAGRAM_PROFILE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2"
              >
                @jirka_sedivec
                <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
              </a>
              <Link href="/poukazy" className="group inline-flex items-center gap-2">
                Dárkové poukazy
                <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
              </Link>
              <Link href="/soustredeni" className="group inline-flex items-center gap-2">
                Soustředění
                <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
              </Link>
              <Link href="/" className="group inline-flex items-center gap-2 text-foreground/65">
                Domů
                <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
              </Link>
            </div>
          </div>
        </section>
        <VanoceCalendar initialUnlockedCount={unlockedCount} />
      </main>
      <Footer />
    </>
  );
}
