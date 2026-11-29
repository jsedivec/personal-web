/**
 * Trénink na Vánoce, advent 2026.
 *
 * Až natočíš Reel, vlož jeho URL do pole `reelUrl` u daného dne
 * a pushni změnu. Stačí odkaz ve tvaru:
 * https://www.instagram.com/reel/SHORTCODE/
 *
 * Nech prázdný řetězec, dokud video není venku. Odemčené okénko
 * bez URL odkáže na profil @jirka_sedivec.
 */
export const INSTAGRAM_PROFILE_URL = "https://www.instagram.com/jirka_sedivec";
export const VANOCE_HASHTAG = "treninknavanoce";
export const VANOCE_YEAR = 2026;
export const VANOCE_TIMEZONE = "Europe/Prague";

export type VanoceDay = {
  day: number;
  /** ISO datum dne, kdy se okénko odemkne o půlnoci v Europe/Prague. */
  unlockDate: string;
  title: string;
  /** Jedna věta, k čemu cvik na Vánoce je. */
  purpose: string;
  /** Krátký popis cviku. */
  exercise: string;
  /** URL Reelu. Nech prázdné, dokud video není na Instagramu. */
  reelUrl: string;
  challenge: boolean;
};

export const VANOCE_WEEKS: { heading: string; start: number; end: number }[] = [
  { heading: "1. až 6. 12. · Kuchyně a cukroví", start: 1, end: 6 },
  { heading: "7. až 12. 12. · Nákupy, trhy a návštěvy", start: 7, end: 12 },
  { heading: "13. až 18. 12. · Stromeček, dárky a gauč", start: 13, end: 18 },
  { heading: "19. až 24. 12. · Příprava na Štědrý den", start: 19, end: 24 },
];

export const VANOCE_DAYS: VanoceDay[] = [
  {
    day: 1,
    unlockDate: "2026-12-01",
    title: "Bosky po papíře",
    purpose: "Chůze na boso pro vnímání rovnováhy, ať neuklouzneš, až se na zemi objeví balicí papír a stuhy.",
    exercise: "Pár minut pomalé bosé chůze po bytě. Vnímej celé chodidlo, palec o zem, a jestli došlapuješ přes celou plochu, ne jen přes vnější hranu.",
    reelUrl: "",
    challenge: false,
  },
  {
    day: 2,
    unlockDate: "2026-12-02",
    title: "Palce na cukroví",
    purpose: "Ať palce poslouchají, až budeš zdobit cukroví a vázat drobné mašličky.",
    exercise: "Sedni si a rukou jen jemně oddál palec od ukazováku. Pak zkus palec zvednout a oddálit sám, bez tahu přes bolest. Pár pomalých opakování na každé noze.",
    reelUrl: "",
    challenge: false,
  },
  {
    day: 3,
    unlockDate: "2026-12-03",
    title: "Rohlíčky mezi prsty",
    purpose: "Nácvik přesnosti pro vanilkové rohlíčky a drobné ozdoby. Rohlíček zůstává na talíři, mezi prsty je jen představa.",
    exercise: "Roztáhni prsty u nohou, jako bys mezi ně chtěl položit rohlíčky, a vydrž pět pomalých dechů. Pak prsty na zemi lehce „hraj na piano“.",
    reelUrl: "",
    challenge: false,
  },
  {
    day: 4,
    unlockDate: "2026-12-04",
    title: "Utěrka, ruce od těsta",
    purpose: "Když máš ruce od lineckého těsta, utěrku si můžeš přitáhnout nohou.",
    exercise: "Na podlahu polož utěrku a prsty ji po malých kouscích přitahuj k sobě. Pak zkus to samé víc palcem. 8 až 10 přitažení každou nohou.",
    reelUrl: "",
    challenge: false,
  },
  {
    day: 5,
    unlockDate: "2026-12-05",
    title: "Mikulášské boty",
    purpose: "Ať ti po Mikuláši a po dni v zimních botách zůstanou prsty v pořádku, než začne dárkový provoz.",
    exercise: "Ukaž rozdíl ve stoji v úzké zimní botě a naboso, kam jde palec. Doma buď bosky, nebo v širokých bačkorách.",
    reelUrl: "",
    challenge: false,
  },
  {
    day: 6,
    unlockDate: "2026-12-06",
    title: "Výpony ke skořici",
    purpose: "Dosáhneš na horní polici pro skořici a dohlédneš do trouby, aniž bys lezl na vratkou stoličku.",
    exercise: "Pomalé výpony na obou nohách. Nahoře prsty roztáhni, dole celá pata na zemi. 8 pomalých opakování, můžeš se lehce přidržet linky.",
    reelUrl: "",
    challenge: true,
  },
  {
    day: 7,
    unlockDate: "2026-12-07",
    title: "Kotníky po nákupu",
    purpose: "Obnova kotníků po odpoledni s taškami a v zimních botách.",
    exercise: "Sed, kroužení kotníkem osmkrát každým směrem, pomalu, jako bys palcem kreslil velký kruh. Obě nohy.",
    reelUrl: "",
    challenge: false,
  },
  {
    day: 8,
    unlockDate: "2026-12-08",
    title: "Tichý průzkum stromečku",
    purpose: "Ať dojdeš ke stromečku špehovat dárky, aniž by tě praskající podlaha prozradila.",
    exercise: "Chůze po bytě: 10 kroků jen po patách, 10 po špičkách, 10 normálně. Pomalu. Když je to vratké, jdi u stěny.",
    reelUrl: "",
    challenge: false,
  },
  {
    day: 9,
    unlockDate: "2026-12-09",
    title: "Schody k babičce",
    purpose: "Nácvik na schody s nákupem k babičce, bez spěchu a bez klopýtnutí o tašku.",
    exercise: "Na schodech, na prahu nebo na pevném nízkém schůdku pomalu došlápni celou plochou chodidla a kontroluj i sestup. 6 až 8 pomalých kroků. Drž se zábradlí. Tašku ber jen lehkou, nebo prázdnou.",
    reelUrl: "",
    challenge: false,
  },
  {
    day: 10,
    unlockDate: "2026-12-10",
    title: "Lýtka po trzích",
    purpose: "Regenerace po vánočních trzích, svařáku a stání v davu u stánku.",
    exercise: "Protažení lýtka: jedna noha vzadu, pata na zemi, ruce o zeď nebo o linku. 20 až 30 sekund každá noha. Nejdřív se zadním kolenem nataženým, pak mírně pokrčeným.",
    reelUrl: "",
    challenge: false,
  },
  {
    day: 11,
    unlockDate: "2026-12-11",
    title: "Hvězda na špičku",
    purpose: "Koordinace před tím, než půjde hvězda na špičku stromku. Tu už zvedej rukama, ne nohou.",
    exercise: "Špičkou jedné nohy ve vzduchu pomalu nakresli hvězdu. Třikrát každá noha. Práci dělá kotník, pánev drží klid. Přidrž se židle.",
    reelUrl: "",
    challenge: false,
  },
  {
    day: 12,
    unlockDate: "2026-12-12",
    title: "Židle jsou pryč",
    purpose: "Sed na zemi, protože rodina ti zabrala všechny židle.",
    exercise: "Sedni na koberec, najdi pohodlnou pozici a pár krát se nadechni. Když je to v pohodě, změň pozici. Vstaň s pomocí rukou, jak je potřeba.",
    reelUrl: "",
    challenge: false,
  },
  {
    day: 13,
    unlockDate: "2026-12-13",
    title: "Spodní větve",
    purpose: "Dostaneš se ke spodním větvím, když budete zdobit stromeček, aniž bys na ně jen hrbil shora.",
    exercise: "Sed na zemi, obě nohy v pravém úhlu. Pár dechů, pak se pomalu přetoč na druhou stranu. Čtyři přetočení. Ruce mohou pomáhat, nic netahej přes bolest v koleni.",
    reelUrl: "",
    challenge: false,
  },
  {
    day: 14,
    unlockDate: "2026-12-14",
    title: "Brzda u dárku",
    purpose: "Výpady s brzdou, abys dobře zabrzdil u dárku a nic pod stromečkem neshodil.",
    exercise: "Jemný výpad vpřed, v dolní pozici záměrně zpomal a zabrzdi. Přední koleno nad chodidlem, 4 až 6 opakování na každou nohu. Přidrž se židle.",
    reelUrl: "",
    challenge: true,
  },
  {
    day: 15,
    unlockDate: "2026-12-15",
    title: "Analýza dárku",
    purpose: "Dřep pro analýzu dárku: přečíst jmenovku, jemně zatřást a tvářit se, že nevíš.",
    exercise: "Pohodlný dřep u dárku, drž se židle podle potřeby, dýchej 20 až 40 sekund. Cíl není dostat se až na zem.",
    reelUrl: "",
    challenge: true,
  },
  {
    day: 16,
    unlockDate: "2026-12-16",
    title: "Zvedání velkého dárku",
    purpose: "Předklon z kyčlí pro zdvižení většího dárku, aniž bys končil zády pod stromečkem.",
    exercise: "Předklon z kyčlí, záda dlouhá, lehká zabalená krabice. Zvedni ji přitažením k tělu, ne kulatými zády. 4 až 6 opakování. Žádné těžké břemeno.",
    reelUrl: "",
    challenge: false,
  },
  {
    day: 17,
    unlockDate: "2026-12-17",
    title: "Gauč po pohádce",
    purpose: "Vstát z gauče po pohádkách a po druhém kole cukroví, až bude potřeba jít pro čaj.",
    exercise: "Tři pomalá vstávání z gauče, ideálně bez rukou. Když to nejde, nech jednu ruku, nebo si dej polštář výš.",
    reelUrl: "",
    challenge: false,
  },
  {
    day: 18,
    unlockDate: "2026-12-18",
    title: "Test vaječňáku",
    purpose: "Stoj na jedné noze pro testování množství vaječňáku. Když se houpeš, stačilo.",
    exercise: "Stoj na jedné noze 20 až 30 sekund, druhá noha jen lehce nad zemí, oči na jeden bod. V ruce hrnek. Přidržet se linky je v pohodě. Hrnek nech prázdný, nic horkého.",
    reelUrl: "",
    challenge: true,
  },
  {
    day: 19,
    unlockDate: "2026-12-19",
    title: "Záda po balení",
    purpose: "Kompenzace hodin u stolu při balení dárků, psaní jmenovek a lepení pásky.",
    exercise: "Sed nebo stoj u stolu, otevři ruce do stran nebo propleť prsty za zády, stáhni lopatky, hrudník jemně dopředu, pohled vodorovně. Pět pomalých dechů.",
    reelUrl: "",
    challenge: false,
  },
  {
    day: 20,
    unlockDate: "2026-12-20",
    title: "Po třetí pohádce",
    purpose: "Rozevřít hrudník po večeru na gauči pod dekou, když už je třetí pohádka za sebou.",
    exercise: "Leh na boku, kolena pokrčená u sebe. Horní ruka se pomalu otevírá k zemi za tebou, pohled jde s rukou. Pětkrát na každou stranu, bez švihu.",
    reelUrl: "",
    challenge: false,
  },
  {
    day: 21,
    unlockDate: "2026-12-21",
    title: "Zárubeň pro hosty",
    purpose: "Čekání ve dveřích, až dorazí rodina, a příprava na to, že budeš sahat nahoru pro věnec.",
    exercise: "Ruce opři do zárubně ve výšce, kterou bezpečně dosáhneš, nohy zůstanou na zemi a jemně odkrokuj, ať se otevře hrudník. 20 až 30 sekund, bez švihu. Když rám povoluje, udělej to samé o zeď.",
    reelUrl: "",
    challenge: false,
  },
  {
    day: 22,
    unlockDate: "2026-12-22",
    title: "Salát na konci stolu",
    purpose: "Rotace trupu pro štědrovečerní večeři, abys dosáhl na salát, aniž bys musel vstávat a lézt přes někoho.",
    exercise: "Sed u stolu, nohy na zemi. Pomalu otoč hrudník ke straně, pohled jde s tebou, čtyřikrát na každou stranu. Netoč jen krk. Rukama se můžeš držet opěradla.",
    reelUrl: "",
    challenge: false,
  },
  {
    day: 23,
    unlockDate: "2026-12-23",
    title: "Předávání mís",
    purpose: "Nácvik na předávání misek u stolu a na společné dřepy pod stromečkem.",
    exercise: "Partnerská výzva: stoupněte si čelem k sobě, dlaně se lehce dotýkají. Jeden pomalu zvedne ruku, druhý zrcadlí. Pak zkuste společný pomalý dřep, jak je oběma dobře. Můžete si předat i lehkou prázdnou mísu.",
    reelUrl: "",
    challenge: true,
  },
  {
    day: 24,
    unlockDate: "2026-12-24",
    title: "Závěrečný test",
    purpose: "Souhrnná zkouška na Štědrý den: rovnováha, dosah na salát, analýza dárku, a že si sedneš na zem, až dojdou židle.",
    exercise: "Krátký okruh, každá část cca 10 sekund: bosý stoj, rotace k míse, dřep u dárku, sed na zem a vstát (s rukama, když je potřeba). Může to dělat celá rodina před večeří.",
    reelUrl: "",
    challenge: true,
  },
];
