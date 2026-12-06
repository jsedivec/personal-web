"use client";

import type { Mood } from "@/lib/reakce";

type Quadrant = {
  energy: Mood["energy"];
  valence: Mood["valence"];
  name: string;
  words: string[];
  tint: string;
  chip: string;
  active: string;
};

// Řazení: nahoře vysoká energie, dole nízká. Vlevo nepříjemné, vpravo příjemné.
const quadrants: Quadrant[] = [
  {
    energy: "high",
    valence: "unpleasant",
    name: "Hodně energie, nepříjemný pocit",
    words: ["vystresovaný", "napjatý", "podrážděný", "nervózní"],
    tint: "bg-ember-soft border-ember/35",
    chip: "hover:bg-ember/15",
    active: "bg-ember text-paper",
  },
  {
    energy: "high",
    valence: "pleasant",
    name: "Hodně energie, příjemný pocit",
    words: ["nadšený", "nabuzený", "veselý", "plný elánu"],
    tint: "bg-[#f1e4c4] border-gold",
    chip: "hover:bg-gold/30",
    active: "bg-gold text-foreground",
  },
  {
    energy: "low",
    valence: "unpleasant",
    name: "Málo energie, nepříjemný pocit",
    words: ["unavený", "vyčerpaný", "smutný", "otupělý"],
    tint: "bg-[#dde5ec] border-[#7d97ad]/60",
    chip: "hover:bg-[#7d97ad]/25",
    active: "bg-[#42617e] text-paper",
  },
  {
    energy: "low",
    valence: "pleasant",
    name: "Málo energie, příjemný pocit",
    words: ["klidný", "uvolněný", "spokojený", "v pohodě"],
    tint: "bg-teal-soft border-teal/35",
    chip: "hover:bg-teal/15",
    active: "bg-teal text-paper",
  },
];

/** Dvě osy: energie nahoru a dolů, pocit od nepříjemného k příjemnému. Čtyři barevná pole se slovy. */
export default function MoodCompass({
  value,
  onChange,
}: {
  value: Mood | null;
  onChange: (mood: Mood) => void;
}) {
  return (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className="mb-1 font-display text-xl text-foreground">Jak se právě cítíš?</legend>
      <p className="mb-3 text-sm text-foreground/65">
        Vyber jedno slovo. Nahoře je víc energie, dole míň. Vlevo je pocit nepříjemný, vpravo příjemný.
      </p>
      <div className="grid grid-cols-[1.5rem_1fr_1fr] grid-rows-[auto_1fr_1fr] gap-1.5 sm:gap-2">
        <span />
        <span className="text-center text-xs tracking-wide text-foreground/55 uppercase">
          Nepříjemně
        </span>
        <span className="text-center text-xs tracking-wide text-foreground/55 uppercase">
          Příjemně
        </span>

        <span
          aria-hidden
          className="row-start-2 flex items-center justify-center text-xs tracking-wide text-foreground/55 uppercase [writing-mode:vertical-rl] rotate-180"
        >
          Hodně energie
        </span>
        <span
          aria-hidden
          className="row-start-3 flex items-center justify-center text-xs tracking-wide text-foreground/55 uppercase [writing-mode:vertical-rl] rotate-180"
        >
          Málo energie
        </span>

        {quadrants.map((quadrant) => {
          const col = quadrant.valence === "unpleasant" ? "col-start-2" : "col-start-3";
          const row = quadrant.energy === "high" ? "row-start-2" : "row-start-3";
          return (
            <div
              key={`${quadrant.energy}-${quadrant.valence}`}
              role="group"
              aria-label={quadrant.name}
              className={`${col} ${row} flex flex-col gap-1 rounded-sm border p-1.5 sm:gap-1.5 sm:p-2 ${quadrant.tint}`}
            >
              {quadrant.words.map((word) => {
                const selected =
                  value?.word === word &&
                  value.energy === quadrant.energy &&
                  value.valence === quadrant.valence;
                return (
                  <button
                    key={word}
                    type="button"
                    aria-pressed={selected}
                    onClick={() =>
                      onChange({ energy: quadrant.energy, valence: quadrant.valence, word })
                    }
                    className={`min-h-11 w-full rounded-sm px-1.5 text-sm font-medium transition-colors sm:text-base ${
                      selected ? quadrant.active : `text-foreground ${quadrant.chip}`
                    }`}
                  >
                    {word}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
