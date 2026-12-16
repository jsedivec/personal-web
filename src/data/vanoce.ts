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
    title: "Vánoční pečení",
    purpose: "Před Vánoci otevřeš troubu nesčetněkrát a záda to pořádně cítí. Když se naučíš předklon z kyčlí, ulevíš bederní páteři a zapojíš hýždě, které jsou na to stavebně mnohem lépe připravené.",
    exercise: "Stoupni si čelem k troubě, chodidla na šířku boku a kolena lehce pokrčená. Ruce si můžeš nejdřív dát na boky, ať cítíš, kde se pohyb děje.\n\nPak pošli zadek dozadu, jako bys chtěl zavřít dvířka za sebou. Trup se přitom nakloní dopředu sám, záda zůstávají rovná a pohled směřuje šikmo dolů. Měl bys cítit lehké natažení v zadní straně stehen.\n\nKdyž potřebuješ níž, k dolnímu plechu, víc pokrč kolena, ale záda pořád drž rovná. Plech drž blízko u těla a zpátky se narovnej tak, že zatlačíš kyčle dopředu a zapojíš hýždě.\n\nJestli si nejsi jistý, polož si na záda koště nebo váleček, aby se dotýkal hlavy, lopatek a kříže. Když se při předklonu všechny tři body udrží, děláš to správně.",
    reelUrl: "",
    challenge: true,
  },
  {
    day: 11,
    unlockDate: "2026-12-11",
    title: "Vánoční úklid",
    purpose: "Před Vánoci se uklízí všude. Tak proč z toho neudělat trénink? Stačí hadr pod nohama a z vytírání podlahy je cvičení na celé tělo.\n\nV pozici kliku musíš pevně držet střed těla, ramena pracují a nohy se učí klouzat pod kontrolou. Posílíš břicho, ramena i stabilitu a podlaha bude navíc čistá.\n\nHousenka k tomu přidá protažení zadní strany nohou a naučí tě plynule přecházet ze stoje na zem a zpátky.",
    exercise: "Dej si pod chodidla hadr nebo dva (na hladké podlaze to klouže nejlépe) a postav se do pozice kliku. Ruce pod rameny, tělo v jedné linii, břicho a hýždě zpevněné.\n\n1. Přitahování kolen: střídavě přitahuj kolena k hrudníku a zase je posílej dozadu. 10× na každou nohu.\n\n2. Pike: s propnutýma nohama přitáhni chodidla k rukám a zvedni pánev ke stropu. Pak se vrať do kliku. 8×.\n\n3. Housenka: ze stoje se předkloň, polož ruce na zem a jdi s nimi dopředu až do pozice kliku. Pak jdi rukama zpátky k nohám a postav se. 5×.\n\nCelé kolečko zopakuj 2 až 3×. Hlídej, aby se ti neprohýbala záda a pánev nepadala k zemi.\n\nLehčí varianta: dělej přitahování kolen se zvednutou pánví nebo opřený o kolena. Těžší varianta: vytírej celou místnost a v pozici kliku se posouvej po rukou dopředu, hadr pod nohama jede za tebou.",
    reelUrl: "",
    challenge: true,
  },
  {
    day: 12,
    unlockDate: "2026-12-12",
    title: "Hemisféry",
    purpose: "Většinu věcí děláme pořád stejně a pořád stejnou rukou. Mozek si to zautomatizuje a přestane se učit. Když vezmeš do ruky kartáček nedominantní rukou, najednou musíš dávat pozor na každý pohyb.\n\nPrávě tohle je pro mozek trénink. Učíš ho nové koordinaci, zlepšuješ jemnou motoriku slabší ruky a vyrovnáváš rozdíly mezi stranami těla.\n\nJá si takhle čistím zuby už dlouho. Na začátku to bylo neohrabané, dnes už to jde skoro samo. A přesně o tom pohyb je: co je dnes těžké, je zítra normální.",
    exercise: "Vyber si pár běžných činností a dělej je celý den nedominantní rukou:\n\n1. Čištění zubů.\n\n2. Jídlo lžící nebo vidličkou.\n\n3. Otevírání dveří a zamykání.\n\n4. Míchání čaje nebo kávy.\n\n5. Psaní vlastního jména nebo vánočního přání.\n\nNespěchej a vnímej, jak ruka postupně získává jistotu. Klidně si to napiš na papírek k zrcadlu, ať nezapomeneš.\n\nLehčí varianta: začni jen s čištěním zubů. Těžší varianta: zkus nedominantní rukou házet a chytat mandarinku nebo s ní napsat celé vánoční přání.",
    reelUrl: "",
    challenge: true,
  },
  {
    day: 13,
    unlockDate: "2026-12-13",
    title: "Lokomoce Praha",
    purpose: "Lokomoce jsou způsoby, jak se pohybovat prostorem, nejčastěji po zemi na rukou i nohou. Lezení po čtyřech, přechody, rotace, válení. Pohyby, které jsme jako děti dělali úplně přirozeně a v dospělosti je skoro vůbec nepoužíváme.\n\nTrénink lokomocí zapojuje celé tělo najednou. Posiluje ramena, zápěstí a střed těla, zlepšuje mobilitu kyčlí a ramen a hlavně koordinaci. Učíš se vnímat, kde je tvoje tělo v prostoru a jak plynule propojit jeden pohyb s druhým.\n\nA taky je to hra. Tohle je sestřih z mého semináře lokomocí v Praze a uvidíš, že na zemi se dospělí smějí jako děti.",
    exercise: "Udělej si na zemi trochu místa a zkus jednoduchou sekvenci:\n\n1. Medvěd: na čtyřech, kolena kousek nad zemí. Udělej 5 kroků dopředu a 5 dozadu, záda drž rovná a pohybuj se tiše.\n\n2. Krab: sedni si, ruce opři za sebe, zvedni pánev a jdi 5 kroků dopředu a 5 dozadu.\n\n3. Přechod: z medvěda protáhni jednu nohu pod tělem na druhou stranu, otoč se do kraba a zase zpátky do medvěda. Střídej strany, 3× na každou.\n\nAž ti jednotlivé části půjdou, spoj je do jednoho plynulého celku a pohybuj se tak 2 až 3 minuty. Nejde o rychlost, ale o plynulost a kontrolu.\n\nLehčí varianta: medvěda dělej s koleny na zemi a přechod si rozlož na pomalé kroky. Těžší varianta: zpomal celý flow na polovinu, nebo ho zkus se zavřenýma očima.",
    reelUrl: "",
    challenge: true,
  },
  {
    day: 14,
    unlockDate: "2026-12-14",
    title: "Zimní únava",
    purpose: "V zimě je přirozené mít méně energie. Je brzy tma, spíme hůř a prosinec bývá plný povinností. Únava ale nemusí znamenat, že potřebuješ odpočinek. Někdy stačí tělo trochu probudit a energie se vrátí.\n\nProto začni krátkou aktivací. Pět minut ti řekne víc než jakékoli přemlouvání. Pokud se po nich cítíš líp, máš chuť pokračovat. Pokud ne, tělo ti dává jasný signál, že dnes potřebuje klid.\n\nPauza není selhání. Je to součást tréninku, protože tělo sílí hlavně při odpočinku. Naučit se rozpoznat, kdy zabrat a kdy povolit, je jedna z nejcennějších dovedností v pohybu i v životě.",
    exercise: "Pětiminutová aktivace, každá část zhruba minutu:\n\n1. Kroužky klouby: krk, ramena, zápěstí, boky, kolena a kotníky. Pomalu a v celém rozsahu.\n\n2. Kočka a kráva na čtyřech: střídavě vyhrb a prohni záda v rytmu dechu.\n\n3. Hluboký dřep: drž se v dřepu, přenášej váhu ze strany na stranu a střídavě natahuj ruku ke stropu.\n\n4. Medvěd: na čtyřech se zvednutými koleny pár kroků dopředu a dozadu.\n\n5. Poskoky na místě: lehce poskakuj a protřep celé tělo.\n\nPak se zastav a upřímně se zeptej: je mi líp, nebo hůř? Když máš víc energie, pokračuj v tréninku. Když je únava pořád stejná nebo větší, dej si dnes volno, jdi na procházku nebo si dřív lehni.",
    reelUrl: "",
    challenge: true,
  },
  {
    day: 15,
    unlockDate: "2026-12-15",
    title: "Je to pro mě?",
    purpose: "Výpad patří k nejpřirozenějším pohybům, které děláme. Klekáme si, sbíráme věci ze země, saháme pod stůl nebo pod stromeček. Většinou to ale uděláme ohnutím v zádech, a tak je dobré mít výpad ve svém pohybovém slovníku.\n\nVýpad posiluje stehna a hýždě, protahuje kyčle a trénuje rovnováhu. Navíc tě naučí, jak se dostat nízko k zemi bez zbytečné zátěže pro záda.\n\nA když už se pod stromečkem stejně chystáš kontrolovat dárky, můžeš to rovnou spojit s pohybem.",
    exercise: "Postav se asi metr od stromečku nebo od místa, kde máš dárek.\n\nUdělej velký krok dopředu a pokrč obě kolena, až se zadní koleno skoro dotkne země. Přední koleno míří nad kotník nebo lehce před něj, trup zůstává vzpřímený.\n\nV dolní pozici se natáhni rukou k dárku a přečti si jmenovku. Pak se přední nohou odraz zpátky do stoje.\n\nUdělej 10 výpadů na každou nohu. Zkus pohyb dělat plynule a pod kontrolou, bez dopadání kolenem na zem.\n\nLehčí varianta: drž se rukou opěradla židle nebo stěny. Těžší varianta: zastav se dole na 3 vteřiny, nebo z výpadu rovnou přejdi do druhého výpadu dopředu a projdi se tak kolem celého stromečku.",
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
