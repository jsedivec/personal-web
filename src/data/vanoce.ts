/**
 * Advent v pohybu, advent 2026.
 *
 * Až natočíš Reel, vlož jeho URL do pole `reelUrl` u daného dne
 * a pushni změnu. Stačí odkaz ve tvaru:
 * https://www.instagram.com/reel/SHORTCODE/
 *
 * Nech prázdný řetězec, dokud video není venku. Odemčené okénko
 * bez URL odkáže na profil @jirka_sedivec.
 */
export const INSTAGRAM_PROFILE_URL = "https://www.instagram.com/jirka_sedivec";
export const VANOCE_HASHTAG = "adventvpohybu";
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

export const VANOCE_DAYS: VanoceDay[] = [
  {
    day: 1,
    unlockDate: "2026-12-01",
    title: "Prosinec bos",
    purpose: "Když je podlaha studená, zkus tenké ponožky bez gumičky, nebo barefoot boty. Když to začne bolet, stačí přestat.",
    exercise: "Choď dnes bos. Začni klidně jen pár minut doma a postupně to prodlužuj. Všímej si, jak se váha rozkládá po chodidle: po patě, po malíku i po palci. Bez těsných bot a stažených ponožek mají prsty prostor se rozevřít, svaly nohy a klenba se můžou víc zapojit a líp cítíš, jak stojíš. A po balicím papíře to taky neklouže.",
    reelUrl: "https://www.instagram.com/p/DgZVWtXiexz/",
    challenge: false,
  },
  {
    day: 2,
    unlockDate: "2026-12-02",
    title: "Zdobení stromečku",
    purpose: "Ať dosáhneš na vyšší větve, až budete věšet ozdoby na stromeček.",
    exercise: "Výpony na špičky na jedné noze. Spočítej, kolik jich v jedné sérii zvládneš levou nohou a kolik pravou. Přidrž se židle, když je to vratké.",
    reelUrl: "https://www.instagram.com/p/Dgb7UWQsXUz/",
    challenge: true,
  },
  {
    day: 3,
    unlockDate: "2026-12-03",
    title: "Podstata Vánoc",
    purpose: "Jde o to potkat se, nebo si zavolat, s někým, s kým ses dlouho neslyšel.",
    exercise: "Tento týden se sejdi, nebo si zavolej, s někým, s kým ses dlouho neslyšel. Nemusí to být dlouhé, stačí se ozvat.",
    reelUrl: "https://www.instagram.com/reel/DgehEYxIo0G/",
    challenge: true,
  },
  {
    day: 4,
    unlockDate: "2026-12-04",
    title: "Vánoční nákup",
    purpose: "Když neseš těžkou nákupní tašku, hlídej si záda.",
    exercise: "Vezmi těžší tašku do jedné ruky a choď s ní 30 až 60 sekund, pak vyměň ruku. Stůj vzpřímeně, nenakláněj se do strany, ramena nech dole a zpevni břicho.",
    reelUrl: "https://www.instagram.com/p/DghLdTKI5my/",
    challenge: true,
  },
  {
    day: 5,
    unlockDate: "2026-12-05",
    title: "Ruce od těsta",
    purpose: "Po těstě na cukroví často bolí předloktí.",
    exercise: "Ve videu jsou dva cviky na posílení a uvolnění předloktí. Jsou krátké a zvládneš je hned po pečení.",
    reelUrl: "https://www.instagram.com/p/DgjwkYWoE5H/",
    challenge: true,
  },
  {
    day: 6,
    unlockDate: "2026-12-06",
    title: "Vánoční přípitek",
    purpose: "Lehni si na záda a vstaň, nerozlij ani kapku.",
    exercise: "Nejdřív vstaň s pomocí obou rukou. Pak to zkus se sklenicí vody v jedné ruce a nakonec se sklenicí v každé ruce. Začni s plastovým kelímkem.",
    reelUrl: "https://www.instagram.com/p/DgmMJPWICFF/",
    challenge: true,
  },
  {
    day: 7,
    unlockDate: "2026-12-07",
    title: "Vánoční parket",
    purpose: "Firemní večírek nemusí znamenat celou noc u stolu.",
    exercise: "Ukážu ti pár jednoduchých tanečních pohybů, které zvládne každý a se kterými se na parketu budeš cítit jistě. Pusť si video a zkus to se mnou.",
    reelUrl: "https://www.instagram.com/reel/Dgo1qiCoL-S/",
    challenge: true,
  },
  {
    day: 8,
    unlockDate: "2026-12-08",
    title: "Společně v pohybu",
    purpose: "Samota je jedním z největších úskalí dnešní doby a pohyb je skvělý důvod, proč se potkávat.",
    exercise: "Dnes poděkuj lidem, se kterými se hýbeš, a označ je v komentářích. Třeba tak někomu pomůžeš najít jeho partu.",
    reelUrl: "",
    challenge: true,
  },
  {
    day: 9,
    unlockDate: "2026-12-09",
    title: "Přesah žonglování",
    purpose: "Když se učíš žonglovat, míček ti spadne stokrát. Chyba ale není v tom, že padá.",
    exercise: "Chyba je v tom, když to pak zkusíš úplně stejně a čekáš jiný výsledek. Proto mám jednoduché pravidlo: když něco nevyjde, změním jednu věc, třeba výšku hodu, rytmus nebo to, kam se dívám. Pak zkusím znovu a sleduju, co se stalo.\n\nPostupně mi došlo, že tohle pravidlo platí všude. V tréninku nepomůže tlačit silou do cviku, který nejde, ale upravit techniku. V práci nepomůže dělat víc toho, co nefunguje, ale zkusit to jinak. A ve vztazích se nic nezmění, dokud se pořád hádáme o tom samém stejným způsobem. Malá změna na naší straně často pohne vším.\n\nKonec roku je dobrá chvíle se ohlédnout. Kde jsem opakoval stejnou chybu? A co příště zkusím jinak?\n\nDnešní výzva: vezmi mandarinku a házej si ji z ruky do ruky. Až spadne, uprav jednu věc a zkus to znovu. A pod Reel mi napiš jednu chybu, kterou už příští rok opakovat nechceš.",
    reelUrl: "",
    challenge: true,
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
