/**
 * Čistá logika reakčních úloh: měření, metriky, osobní výchozí hodnota a semafor.
 * Žádný React ani prohlížeč, ať jde snadno testovat.
 */

/** Délka denního testu. Testovací build může zkrátit přes NEXT_PUBLIC_REAKCE_TEST_SECONDS. */
const testSeconds = Number(process.env.NEXT_PUBLIC_REAKCE_TEST_SECONDS);
export const TEST_BUILD = Number.isFinite(testSeconds) && testSeconds > 0;
export const PVT_DURATION_MS = TEST_BUILD ? testSeconds * 1000 : 60_000;
/** Kolik platných odpovědí je potřeba, aby se test uložil. */
export const PVT_MIN_VALID = TEST_BUILD ? 4 : 20;
/** Starší záznamy bez uložené délky vznikly v tříminutové verzi. */
export const LEGACY_PVT_DURATION_MS = 180_000;

export const ISI_MIN_MS = 1000;
export const ISI_MAX_MS = 3000;
export const FALSE_START_MS = 100;
export const LAPSE_MS = 355;
export const STIMULUS_TIMEOUT_MS = 30_000;

/** Kolik testů je seznamovacích a do výchozí hodnoty se nepočítají. */
export const FAMILIARIZATION_TESTS = 2;
/** Kolik srovnatelných testů je potřeba k zobrazení semaforu. */
export const BASELINE_MIN = 5;
/** Výchozí hodnota se bere z posledních 14 dní. */
export const BASELINE_DAYS = 14;

export type InputKind = "touch" | "mouse" | "key";
export type DeviceKind = "mobile" | "desktop";
export type TimeWindow = "morning" | "day" | "evening" | "night";
export type Light = "green" | "orange" | "red";

/** Jeden platný podnět: čekání před ním a naměřený čas v ms, null znamená bez odpovědi. */
export type Trial = [isiMs: number, rtMs: number | null];

export type Mood = {
  energy: "high" | "low";
  valence: "pleasant" | "unpleasant";
  word: string;
};

export type PvtMetrics = {
  /** Počet podnětů s platnou odpovědí, tedy od 100 ms výše. */
  valid: number;
  /** Průměr 1/RT v 1/s, hlavní ukazatel rychlosti odpovědi. */
  speed: number;
  /** Výpadky: odpověď od 355 ms výše nebo bez odpovědi. */
  lapses: number;
  /** Medián času v ms z platných odpovědí. */
  median: number;
  /** Směrodatná odchylka času v ms. */
  sd: number;
  /** Variační koeficient v procentech. */
  cv: number;
  /** Předčasné reakce: stisk bez podnětu nebo pod 100 ms. */
  falseStarts: number;
};

export type DailyEntry = {
  id: string;
  /** ISO čas začátku. */
  startedAt: string;
  tzOffsetMin: number;
  device: DeviceKind;
  input: InputKind;
  screenWidth: number;
  refreshHz: number | null;
  userAgent: string;
  sleepQuality: number;
  sleepHours: number | null;
  mood: Mood;
  trials: Trial[];
  early: number;
  metrics: PvtMetrics;
  /** Délka testu v ms. Chybějící hodnota u starších záznamů znamená 3 minuty. */
  durationMs: number;
  /** Seznamovací pokus se do výchozí hodnoty nepočítá. */
  familiarization: boolean;
};

export function randomIsi(): number {
  return ISI_MIN_MS + Math.random() * (ISI_MAX_MS - ISI_MIN_MS);
}

function mean(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function sdOf(values: number[]): number {
  if (values.length < 2) return 0;
  const m = mean(values);
  return Math.sqrt(values.reduce((sum, value) => sum + (value - m) ** 2, 0) / (values.length - 1));
}

function medianOf(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

/** Metriky z jednotlivých pokusů a z počtu předčasných stisků. */
export function computeMetrics(trials: Trial[], early: number): PvtMetrics {
  const answered = trials.filter((trial): trial is [number, number] => trial[1] !== null);
  const tooFast = answered.filter(([, rt]) => rt < FALSE_START_MS).length;
  const valid = answered.filter(([, rt]) => rt >= FALSE_START_MS).map(([, rt]) => rt);
  const timeouts = trials.length - answered.length;
  const m = mean(valid);
  const sd = sdOf(valid);
  return {
    valid: valid.length + timeouts,
    speed: valid.length ? mean(valid.map((rt) => 1000 / rt)) : 0,
    lapses: valid.filter((rt) => rt >= LAPSE_MS).length + timeouts,
    median: medianOf(valid),
    sd,
    cv: m ? (sd / m) * 100 : 0,
    falseStarts: early + tooFast,
  };
}

export function timeWindowOf(date: Date): TimeWindow {
  const h = date.getHours();
  if (h >= 5 && h < 11) return "morning";
  if (h >= 11 && h < 17) return "day";
  if (h >= 17 && h < 23) return "evening";
  return "night";
}

export const TIME_WINDOW_LABEL: Record<TimeWindow, string> = {
  morning: "ráno",
  day: "přes den",
  evening: "večer",
  night: "v noci",
};

export const INPUT_LABEL: Record<InputKind, string> = {
  touch: "dotyk",
  mouse: "myš",
  key: "klávesnice",
};

export const DEVICE_LABEL: Record<DeviceKind, string> = {
  mobile: "telefon",
  desktop: "počítač",
};

/** Skupina, uvnitř které se testy smí srovnávat. */
export function groupOf(entry: Pick<DailyEntry, "device" | "input">): string {
  return `${entry.device}:${entry.input}`;
}

export function groupLabel(group: string): string {
  const [device, input] = group.split(":") as [DeviceKind, InputKind];
  return `${DEVICE_LABEL[device] ?? device}, ${INPUT_LABEL[input] ?? input}`;
}

export type Baseline = {
  mean: number;
  sd: number;
  count: number;
};

const DAY_MS = 86_400_000;

/** Délka testu. Starší záznam bez pole se bere jako tříminutový. */
export function durationOf(entry: { durationMs?: number }): number {
  return typeof entry.durationMs === "number" && entry.durationMs > 0
    ? entry.durationMs
    : LEGACY_PVT_DURATION_MS;
}

/**
 * Výchozí hodnota pro test: dřívější testy ze stejného zařízení a způsobu ovládání,
 * ze stejné části dne, stejné délky, z posledních 14 dní, bez seznamovacích.
 */
export function baselineFor(entry: DailyEntry, earlier: DailyEntry[]): Baseline {
  const at = new Date(entry.startedAt);
  const window = timeWindowOf(at);
  const since = at.getTime() - BASELINE_DAYS * DAY_MS;
  const duration = durationOf(entry);
  const comparable = earlier.filter((other) => {
    const t = new Date(other.startedAt);
    return (
      !other.familiarization &&
      groupOf(other) === groupOf(entry) &&
      durationOf(other) === duration &&
      timeWindowOf(t) === window &&
      t.getTime() >= since &&
      t.getTime() < at.getTime()
    );
  });
  const speeds = comparable.map((other) => other.metrics.speed);
  return { mean: mean(speeds), sd: sdOf(speeds), count: speeds.length };
}

export type Verdict =
  | { kind: "collecting"; have: number; need: number; familiarization: boolean }
  | { kind: "light"; light: Light; z: number; baseline: Baseline };

/** Rozlišení semaforu: z skóre rychlosti odpovědi proti osobní výchozí hodnotě. */
export function lightFromZ(z: number): Light {
  if (z >= -1) return "green";
  if (z >= -2) return "orange";
  return "red";
}

export function evaluate(entry: DailyEntry, earlier: DailyEntry[]): Verdict {
  if (entry.familiarization) {
    return { kind: "collecting", have: 0, need: BASELINE_MIN, familiarization: true };
  }
  const baseline = baselineFor(entry, earlier);
  if (baseline.count < BASELINE_MIN) {
    return { kind: "collecting", have: baseline.count, need: BASELINE_MIN, familiarization: false };
  }
  // Spodní mez rozptylu, ať skoro stejné dny nevyrobí přehnané z skóre.
  const sd = Math.max(baseline.sd, baseline.mean * 0.03);
  const z = (entry.metrics.speed - baseline.mean) / sd;
  return { kind: "light", light: lightFromZ(z), z, baseline };
}

/** Zda je zařazení do seznamovacích testů: prvních několik testů v dané skupině a délce. */
export function isFamiliarization(entries: DailyEntry[], group: string, durationMs: number): boolean {
  return (
    entries.filter((entry) => groupOf(entry) === group && durationOf(entry) === durationMs).length <
    FAMILIARIZATION_TESTS
  );
}

export function parseEntries(raw: string | null): DailyEntry[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is DailyEntry =>
          !!item &&
          typeof item === "object" &&
          typeof (item as DailyEntry).startedAt === "string" &&
          typeof (item as DailyEntry).metrics?.speed === "number" &&
          typeof (item as DailyEntry).device === "string" &&
          typeof (item as DailyEntry).input === "string",
      )
      .map((item) => ({ ...item, durationMs: durationOf(item) }));
  } catch {
    return [];
  }
}

const CSV_HEADER = [
  "zacatek",
  "zarizeni",
  "ovladani",
  "cast_dne",
  "spanek_kvalita_1_5",
  "spanek_hodiny",
  "nalada_slovo",
  "nalada_energie",
  "nalada_pocit",
  "platnych_odpovedi",
  "rychlost_1_nad_s",
  "vypadky",
  "median_ms",
  "sd_ms",
  "variace_procent",
  "predcasne_reakce",
  "seznamovaci",
  "delka_ms",
  "obnovovaci_frekvence_hz",
];

function csvCell(value: string | number | boolean | null): string {
  const text = value === null ? "" : String(value);
  return /[",\n;]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function entriesToCsv(entries: DailyEntry[]): string {
  const rows = entries.map((entry) =>
    [
      entry.startedAt,
      entry.device,
      entry.input,
      timeWindowOf(new Date(entry.startedAt)),
      entry.sleepQuality,
      entry.sleepHours,
      entry.mood.word,
      entry.mood.energy,
      entry.mood.valence,
      entry.metrics.valid,
      entry.metrics.speed.toFixed(3),
      entry.metrics.lapses,
      Math.round(entry.metrics.median),
      Math.round(entry.metrics.sd),
      entry.metrics.cv.toFixed(1),
      entry.metrics.falseStarts,
      entry.familiarization,
      durationOf(entry),
      entry.refreshHz,
    ]
      .map(csvCell)
      .join(","),
  );
  return [CSV_HEADER.join(","), ...rows].join("\n");
}

/** Čas události v časové ose performance.now(). Starší prohlížeče dávají epoch. */
export function eventTime(timeStamp: number): number {
  if (timeStamp > 0 && timeStamp < 1e11) return timeStamp;
  return performance.now();
}

export function formatSpeed(speed: number): string {
  return speed.toFixed(2).replace(".", ",");
}

export function formatClock(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

// Go/No go

export const GNG_STIMULUS_MS = 800;
export const GNG_BLANK_MIN_MS = 450;
export const GNG_BLANK_MAX_MS = 950;
export const GNG_ANTICIPATION_MS = 100;
const gngTrials = Number(process.env.NEXT_PUBLIC_REAKCE_TEST_TRIALS);
export const GNG_TRIALS = Number.isFinite(gngTrials) && gngTrials > 0 ? gngTrials : 80;
/** Podíl No go podnětů, asi 4 ku 1 vůči Go. */
export const GNG_NOGO_SHARE = 0.2;

/** Pořadí podnětů: true je No go. Nikdy víc než dva No go za sebou. */
export function makeGngSequence(total: number, random: () => number = Math.random): boolean[] {
  const nogo = Math.round(total * GNG_NOGO_SHARE);
  for (let attempt = 0; attempt < 200; attempt++) {
    const sequence = Array.from({ length: total }, (_, i) => i < nogo);
    for (let i = sequence.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [sequence[i], sequence[j]] = [sequence[j], sequence[i]];
    }
    let run = 0;
    let ok = sequence[0] === false; // začít vždy Go
    for (const isNogo of sequence) {
      run = isNogo ? run + 1 : 0;
      if (run > 2) ok = false;
    }
    if (ok) return sequence;
  }
  // Záloha: pravidelné rozložení.
  return Array.from({ length: total }, (_, i) => i % 5 === 4);
}

export type GngResult = {
  id: string;
  startedAt: string;
  device: DeviceKind;
  input: InputKind;
  goTotal: number;
  nogoTotal: number;
  hits: number;
  omissions: number;
  commissions: number;
  /** Stisky mimo podnět nebo pod 100 ms po Go podnětu. */
  anticipations: number;
  medianGoMs: number;
  meanGoMs: number;
};

export function parseGng(raw: string | null): GngResult[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is GngResult =>
        !!item &&
        typeof item === "object" &&
        typeof (item as GngResult).startedAt === "string" &&
        typeof (item as GngResult).hits === "number",
    );
  } catch {
    return [];
  }
}

export function summarizeGo(rts: number[]): { median: number; mean: number } {
  return { median: medianOf(rts), mean: mean(rts) };
}
