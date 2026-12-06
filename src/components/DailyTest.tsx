"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import DailyHistory, { LIGHT_COLOR, LIGHT_NAME } from "@/components/DailyHistory";
import MoodCompass from "@/components/MoodCompass";
import ReakceStage from "@/components/ReakceStage";
import {
  BASELINE_DAYS,
  FALSE_START_MS,
  LAPSE_MS,
  PVT_DURATION_MS,
  PVT_MIN_VALID,
  STIMULUS_TIMEOUT_MS,
  TEST_BUILD,
  TIME_WINDOW_LABEL,
  type DailyEntry,
  type InputKind,
  type Mood,
  type PvtMetrics,
  type Trial,
  type Verdict,
  computeMetrics,
  evaluate,
  eventTime,
  formatClock,
  formatSpeed,
  groupLabel,
  groupOf,
  randomIsi,
  timeWindowOf,
} from "@/lib/reakce";
import { commitDailyEntry, newId, useDailyEntries } from "@/lib/reakce-storage";

type Phase = "setup" | "countdown" | "running" | "result" | "aborted";

type Outcome =
  | { kind: "saved"; entry: DailyEntry; verdict: Verdict }
  | { kind: "invalid"; metrics: PvtMetrics };

type Setup = { sleepQuality: number; sleepHours: number | null; mood: Mood };

const SLEEP_LABELS = ["Velmi špatně", "Spíš špatně", "Průměrně", "Dobře", "Skvěle"];
const SLEEP_HOURS = [
  { value: 4, label: "do 4" },
  { value: 5, label: "5" },
  { value: 6, label: "6" },
  { value: 7, label: "7" },
  { value: 8, label: "8" },
  { value: 9, label: "9 a víc" },
];

function minutesText(ms: number): string {
  const minutes = Math.round(ms / 60000);
  if (ms < 60000) return `${Math.round(ms / 1000)} sekund`;
  if (minutes === 1) return "1 minutu";
  if (minutes >= 2 && minutes <= 4) return `${minutes} minuty`;
  return `${minutes} minut`;
}

export default function DailyTest() {
  const entries = useDailyEntries();
  const [phase, setPhase] = useState<Phase>("setup");
  const [sleepQuality, setSleepQuality] = useState<number | null>(null);
  const [sleepHours, setSleepHours] = useState<number | null>(null);
  const [mood, setMood] = useState<Mood | null>(null);
  const [count, setCount] = useState(3);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [announcement, setAnnouncement] = useState("");

  const setupRef = useRef<Setup | null>(null);
  const zoneRef = useRef<HTMLDivElement>(null);
  const clockRef = useRef<HTMLSpanElement>(null);
  const stimRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const feedbackRef = useRef<HTMLParagraphElement>(null);
  const pressRef = useRef<((time: number, kind: InputKind) => void) | null>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);

  const ready = sleepQuality !== null && mood !== null;

  const cancel = useCallback(() => {
    setAnnouncement("Test zrušen.");
    setPhase("setup");
  }, []);

  function begin() {
    if (sleepQuality === null || mood === null) return;
    setupRef.current = { sleepQuality, sleepHours, mood };
    setOutcome(null);
    setCount(3);
    setAnnouncement("");
    setPhase("countdown");
  }

  // Odpočet 3, 2, 1.
  useEffect(() => {
    if (phase !== "countdown") return;
    const id = window.setTimeout(() => {
      if (count > 1) setCount(count - 1);
      else setPhase("running");
    }, 1000);
    return () => window.clearTimeout(id);
  }, [phase, count]);

  // Samotné měření. Podnět se zobrazuje v requestAnimationFrame a čas se bere z performance.now().
  useEffect(() => {
    if (phase !== "running") return;
    const zone = zoneRef.current;
    const stim = stimRef.current;
    const counter = counterRef.current;
    const clock = clockRef.current;
    const feedback = feedbackRef.current;
    const setup = setupRef.current;
    if (!zone || !stim || !counter || !clock || !feedback || !setup) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const startedAt = new Date();
    const t0 = performance.now();
    const endAt = t0 + PVT_DURATION_MS;

    type Mode = "waiting" | "arming" | "showing";
    let mode: Mode = "waiting";
    let isi = randomIsi();
    let nextOnsetAt = t0 + isi;
    let onset = 0;
    let feedbackUntil = 0;
    let lastClock = -1;
    let lastTs = 0;
    let raf = 0;
    let done = false;
    const trials: Trial[] = [];
    let early = 0;
    const inputs: Record<InputKind, number> = { touch: 0, mouse: 0, key: 0 };
    const deltas: number[] = [];

    const hideStimulus = () => {
      stim.style.visibility = "hidden";
    };
    const say = (text: string, until: number) => {
      feedback.textContent = text;
      feedbackUntil = until;
    };
    const restartWait = (from: number) => {
      isi = randomIsi();
      nextOnsetAt = from + isi;
      mode = "waiting";
    };

    clock.textContent = formatClock(PVT_DURATION_MS);

    const press = (t: number, kind: InputKind) => {
      if (done) return;
      inputs[kind] += 1;
      if (mode === "showing") {
        const rt = t - onset;
        trials.push([Math.round(isi), Math.round(rt * 10) / 10]);
        hideStimulus();
        say(rt < FALSE_START_MS ? "Příliš brzy" : `${Math.round(rt)} ms`, t + 1000);
        restartWait(t);
      } else if (mode === "arming") {
        early += 1;
        hideStimulus();
        say("Příliš brzy", t + 1000);
        restartWait(t);
      } else {
        early += 1;
        say("Příliš brzy", t + 1000);
        restartWait(t);
      }
    };
    pressRef.current = press;

    const finish = () => {
      if (done) return;
      done = true;
      window.cancelAnimationFrame(raf);
      pressRef.current = null;
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("keydown", onKey);

      const metrics = computeMetrics(trials, early);
      if (metrics.valid < PVT_MIN_VALID) {
        setOutcome({ kind: "invalid", metrics });
        setPhase("result");
        return;
      }
      const sorted = [...deltas].sort((a, b) => a - b);
      const medianDelta = sorted.length ? sorted[Math.floor(sorted.length / 2)] : 0;
      const input = (Object.keys(inputs) as InputKind[]).reduce((a, b) => (inputs[b] > inputs[a] ? b : a));
      const coarse = window.matchMedia("(pointer: coarse)").matches;
      const { entry, earlier } = commitDailyEntry({
        id: newId(),
        startedAt: startedAt.toISOString(),
        tzOffsetMin: -startedAt.getTimezoneOffset(),
        device: coarse || window.innerWidth < 640 ? "mobile" : "desktop",
        input,
        screenWidth: window.screen.width,
        refreshHz: medianDelta ? Math.round(1000 / medianDelta) : null,
        userAgent: navigator.userAgent.slice(0, 160),
        sleepQuality: setup.sleepQuality,
        sleepHours: setup.sleepHours,
        mood: setup.mood,
        trials,
        early,
        metrics,
        durationMs: PVT_DURATION_MS,
      });
      setOutcome({ kind: "saved", entry, verdict: evaluate(entry, earlier) });
      setAnnouncement("Test je hotový.");
      setPhase("result");
    };

    const onVisibility = () => {
      if (document.hidden && !done) {
        done = true;
        window.cancelAnimationFrame(raf);
        pressRef.current = null;
        document.removeEventListener("visibilitychange", onVisibility);
        window.removeEventListener("keydown", onKey);
        setPhase("aborted");
      }
    };

    const onKey = (event: KeyboardEvent) => {
      if (event.repeat) return;
      if (event.key === " " || event.key === "Enter") {
        const target = event.target as HTMLElement | null;
        if (target?.tagName === "BUTTON") return;
        event.preventDefault();
        press(eventTime(event.timeStamp), "key");
      }
    };

    const frame = (ts: number) => {
      if (done) return;
      if (lastTs) {
        const delta = ts - lastTs;
        if (deltas.length < 240 && delta > 4 && delta < 40) deltas.push(delta);
      }
      lastTs = ts;

      const remaining = endAt - ts;
      if (remaining <= 0) {
        finish();
        return;
      }
      const second = Math.ceil(remaining / 1000);
      if (second !== lastClock) {
        lastClock = second;
        clock.textContent = formatClock(remaining);
      }

      if (mode === "arming") {
        // První snímek po zapsání podnětu do DOM: tehdy je podnět skutečně na obrazovce.
        onset = ts;
        mode = "showing";
      } else if (mode === "waiting" && ts >= nextOnsetAt) {
        counter.textContent = reduced ? "" : "0";
        stim.style.visibility = "visible";
        mode = "arming";
      } else if (mode === "showing") {
        const elapsed = ts - onset;
        if (!reduced) counter.textContent = String(Math.round(elapsed));
        if (elapsed >= STIMULUS_TIMEOUT_MS) {
          trials.push([Math.round(isi), null]);
          hideStimulus();
          say("Bez odpovědi", ts + 1000);
          restartWait(ts);
        }
      }

      if (feedbackUntil && ts >= feedbackUntil) {
        feedback.textContent = "";
        feedbackUntil = 0;
      }
      raf = window.requestAnimationFrame(frame);
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("keydown", onKey);
    raf = window.requestAnimationFrame(frame);

    return () => {
      done = true;
      window.cancelAnimationFrame(raf);
      pressRef.current = null;
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("keydown", onKey);
    };
  }, [phase]);

  // Po dokončení fokus na nadpis výsledku.
  useEffect(() => {
    if (phase === "result") resultRef.current?.focus({ preventScroll: false });
  }, [phase]);

  const onZonePress = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary) return;
    pressRef.current?.(
      eventTime(event.nativeEvent.timeStamp),
      event.pointerType === "touch" || event.pointerType === "pen" ? "touch" : "mouse",
    );
  }, []);

  const inStage = phase === "countdown" || phase === "running";

  return (
    <div>
      {TEST_BUILD ? (
        <p className="mb-4 rounded-sm border border-ember/50 bg-ember-soft px-3 py-2 text-sm text-foreground">
          Testovací build: test trvá jen {minutesText(PVT_DURATION_MS)}. Ostrá verze trvá 1 minutu.
        </p>
      ) : null}

      {phase === "result" && outcome ? (
        <ResultView
          outcome={outcome}
          headingRef={resultRef}
          onAgain={() => {
            setOutcome(null);
            setPhase("setup");
            window.scrollTo({ top: 0 });
          }}
        />
      ) : (
        <SetupView
          aborted={phase === "aborted"}
          sleepQuality={sleepQuality}
          setSleepQuality={setSleepQuality}
          sleepHours={sleepHours}
          setSleepHours={setSleepHours}
          mood={mood}
          setMood={setMood}
          ready={ready}
          onBegin={begin}
        />
      )}

      <section className="mt-12 sm:mt-16" aria-labelledby="historie">
        <h2 id="historie" className="font-display text-2xl text-foreground sm:text-3xl">
          Tvoje historie
        </h2>
        <p className="mt-2 mb-5 max-w-xl text-foreground/65">
          Data zůstávají jen v tomto prohlížeči. Žádný účet, nic se neposílá na server.
        </p>
        <DailyHistory entries={entries} />
      </section>

      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>

      {inStage ? (
        <ReakceStage
          statusRef={clockRef}
          status={phase === "countdown" ? "Připrav se" : formatClock(PVT_DURATION_MS)}
          zoneRef={zoneRef}
          zoneLabel="Reaguj klepnutím nebo mezerníkem, jakmile se objeví obdélník"
          onPress={onZonePress}
          onCancel={cancel}
        >
          {phase === "countdown" ? (
            <span className="font-display text-8xl text-teal tabular-nums">{count}</span>
          ) : null}
          <div
            ref={stimRef}
            className="reakce-stimulus"
            aria-hidden
            style={{ display: phase === "running" ? undefined : "none" }}
          >
            <span ref={counterRef} />
          </div>
          <p ref={feedbackRef} className="reakce-feedback" aria-hidden />
          {phase === "running" ? (
            <p className="absolute bottom-4 px-4 text-center text-sm text-foreground/55">
              Klepni kamkoliv nebo stiskni mezerník, jakmile se objeví obdélník.
            </p>
          ) : null}
        </ReakceStage>
      ) : null}
    </div>
  );
}

function Notices() {
  return (
    <ul className="grid gap-3 text-sm text-foreground/75 sm:grid-cols-2">
      <li className="rounded-sm border border-foreground/10 p-3">
        Dělej test na stejném zařízení, ve stejnou denní dobu a stejným způsobem ovládání. Telefon a
        počítač mezi sebou neporovnávej, mají každý jiné zpoždění.
      </li>
      <li className="rounded-sm border border-foreground/10 p-3">
        Není to diagnóza ani lékařský test. Neodhaluje přetrénování, neříká nic o tom, zda můžeš řídit
        nebo trénovat, a není to laboratorní přístroj.
      </li>
    </ul>
  );
}

function SetupView({
  aborted,
  sleepQuality,
  setSleepQuality,
  sleepHours,
  setSleepHours,
  mood,
  setMood,
  ready,
  onBegin,
}: {
  aborted: boolean;
  sleepQuality: number | null;
  setSleepQuality: (value: number) => void;
  sleepHours: number | null;
  setSleepHours: (value: number | null) => void;
  mood: Mood | null;
  setMood: (mood: Mood) => void;
  ready: boolean;
  onBegin: () => void;
}) {
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:gap-12">
      <div className="order-2 lg:order-1">
        <h2 className="font-display text-2xl text-foreground sm:text-3xl">Jak to funguje</h2>
        <ol className="mt-4 grid gap-3 text-foreground/75">
          <li className="border-t border-foreground/10 pt-3">
            Odpovíš na dvě rychlé otázky: jak ses vyspal a jak se cítíš.
          </li>
          <li className="border-t border-foreground/10 pt-3">
            Pak {minutesText(PVT_DURATION_MS)} sleduješ prázdnou plochu. Kdykoli se objeví obdélník,
            co nejrychleji klepni nebo stiskni mezerník.
          </li>
          <li className="border-t border-foreground/10 pt-3">
            Obdélník přichází po náhodné pauze 1 až 3 sekundy. Klepnutí před ním se počítá jako předčasné.
          </li>
          <li className="border-t border-foreground/10 pt-3">
            Test nepřerušuj. Když přepneš kartu, zruší se a výsledek se neuloží.
          </li>
        </ol>
        <p className="mt-5 max-w-xl text-sm text-foreground/65">
          Je to zkrácená verze na jednu minutu. Je méně přesná než klasický tříminutový PVT B, hodí se
          ale k každodennímu sledování.
        </p>
        <div className="mt-6">
          <Notices />
        </div>
      </div>

      <div className="order-1 lg:order-2">
        {aborted ? (
          <p className="mb-4 rounded-sm border border-ember/50 bg-ember-soft px-3 py-2 text-sm text-foreground">
            Karta se na chvíli skryla, a tak se test přerušil. Výsledek se neuložil, zkus to znovu.
          </p>
        ) : null}

        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend className="mb-1 font-display text-xl text-foreground">Jak ses vyspal?</legend>
          <div className="flex gap-1.5 sm:gap-2" role="group" aria-label="Kvalita spánku od 1 do 5">
            {SLEEP_LABELS.map((label, index) => {
              const value = index + 1;
              const selected = sleepQuality === value;
              return (
                <button
                  key={label}
                  type="button"
                  aria-pressed={selected}
                  aria-label={`${value} z 5, ${label}`}
                  onClick={() => setSleepQuality(value)}
                  className={`flex min-h-14 flex-1 flex-col items-center justify-center rounded-sm border px-1 transition-colors ${
                    selected
                      ? "border-teal bg-teal text-paper"
                      : "border-teal/30 text-foreground hover:bg-teal-soft"
                  }`}
                >
                  <span className="font-display text-xl leading-none">{value}</span>
                  <span className="mt-1 text-[0.65rem] leading-tight sm:text-xs">{label}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="m-0 mt-6 min-w-0 border-0 p-0">
          <legend className="mb-1 font-display text-xl text-foreground">
            Kolik hodin to bylo <span className="text-base text-foreground/55">(nepovinné)</span>
          </legend>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Hodiny spánku">
            {SLEEP_HOURS.map((option) => {
              const selected = sleepHours === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setSleepHours(selected ? null : option.value)}
                  className={`min-h-11 min-w-11 rounded-sm border px-3 text-sm font-medium transition-colors ${
                    selected
                      ? "border-teal bg-teal text-paper"
                      : "border-teal/30 text-foreground/80 hover:bg-teal-soft"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="mt-8">
          <MoodCompass value={mood} onChange={setMood} />
        </div>

        <div className="mt-8">
          <button
            type="button"
            onClick={onBegin}
            disabled={!ready}
            className="min-h-12 w-full rounded-sm bg-teal px-8 font-display text-lg text-paper transition-colors hover:bg-teal/90 disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
          >
            Spustit test na {minutesText(PVT_DURATION_MS)}
          </button>
          {!ready ? (
            <p className="mt-2 text-sm text-foreground/60">
              Nejdřív vyber kvalitu spánku a jedno slovo o tom, jak se cítíš.
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="rounded-sm border border-foreground/10 p-3 sm:p-4">
      <dt className="text-xs tracking-wide text-foreground/55 uppercase">{label}</dt>
      <dd className="mt-1 font-display text-2xl leading-tight tabular-nums text-foreground sm:text-3xl">
        {value}
      </dd>
      {note ? <p className="mt-1 text-xs text-foreground/60">{note}</p> : null}
    </div>
  );
}

function ResultView({
  outcome,
  headingRef,
  onAgain,
}: {
  outcome: Outcome;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onAgain: () => void;
}) {
  if (outcome.kind === "invalid") {
    return (
      <div>
        <h2 ref={headingRef} tabIndex={-1} className="font-display text-2xl text-foreground outline-none sm:text-3xl">
          Test se nepodařilo vyhodnotit
        </h2>
        <p className="mt-3 max-w-xl text-foreground/70">
          Bylo málo platných odpovědí ({outcome.metrics.valid} z potřebných {PVT_MIN_VALID}), takže se
          výsledek neuložil. Zkus to znovu a reaguj na každý obdélník.
        </p>
        <button
          type="button"
          onClick={onAgain}
          className="mt-5 min-h-12 rounded-sm bg-teal px-8 font-display text-lg text-paper transition-colors hover:bg-teal/90"
        >
          Zkusit znovu
        </button>
      </div>
    );
  }

  const { entry, verdict } = outcome;
  const m = entry.metrics;
  const date = new Date(entry.startedAt);

  return (
    <div>
      <p className="text-sm text-teal">
        {`${TIME_WINDOW_LABEL[timeWindowOf(date)]}, ${groupLabel(groupOf(entry))}`.replace(/^./, (c) => c.toUpperCase())}
      </p>
      <h2 ref={headingRef} tabIndex={-1} className="mt-1 font-display text-3xl text-foreground outline-none sm:text-4xl">
        Hotovo
      </h2>

      <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <Stat label="Rychlost" value={formatSpeed(m.speed)} note="průměr 1/RT, vyšší je lepší" />
        <Stat label="Výpadky" value={String(m.lapses)} note={`odpověď od ${LAPSE_MS} ms`} />
        <Stat label="Medián" value={`${Math.round(m.median)} ms`} note="typická reakce" />
        <Stat label="Předčasné" value={String(m.falseStarts)} note={`před podnětem nebo pod ${FALSE_START_MS} ms`} />
        <Stat label="Kolísání" value={`${Math.round(m.sd)} ms`} note={`${m.cv.toFixed(0)} % průměru`} />
      </dl>
      <p className="mt-3 text-sm text-foreground/60">Platných odpovědí: {m.valid}.</p>

      <div className="mt-6">
        <VerdictView verdict={verdict} />
      </div>

      <div className="mt-6">
        <Notices />
      </div>

      <button
        type="button"
        onClick={onAgain}
        className="mt-6 min-h-12 rounded-sm border border-foreground/25 px-6 font-display text-lg text-foreground transition-colors hover:border-teal/60"
      >
        Zpět na začátek
      </button>
    </div>
  );
}

function VerdictView({ verdict }: { verdict: Verdict }) {
  if (verdict.kind === "collecting") {
    return (
      <div className="rounded-sm border border-foreground/15 bg-sand/40 p-4">
        <p className="font-display text-xl text-foreground">Sbíráme tvoji osobní hladinu</p>
        <p className="mt-2 max-w-xl text-foreground/70">
          {verdict.familiarization
            ? "Tohle je seznamovací test. Do tvé výchozí hodnoty se nepočítá."
            : `Semafor se ukáže, až bude ${verdict.need} srovnatelných testů (stejné zařízení, stejné ovládání, stejná část dne, stejná délka, posledních ${BASELINE_DAYS} dní). Zatím jich je ${verdict.have}.`}
        </p>
      </div>
    );
  }

  const copy = {
    green: "Dnešní rychlost je v pásmu, které u tebe bývá běžné.",
    orange: "Dnes jsi o něco pomalejší než obvykle.",
    red: "Dnes jsi výrazně pomalejší než obvykle.",
  } as const;

  return (
    <div className="flex gap-4 rounded-sm border border-foreground/15 p-4">
      <span
        aria-hidden
        className="mt-1 inline-block h-8 w-8 shrink-0 rounded-full"
        style={{ backgroundColor: LIGHT_COLOR[verdict.light] }}
      />
      <div>
        <p className="font-display text-xl text-foreground">
          Semafor: {LIGHT_NAME[verdict.light]}
        </p>
        <p className="mt-1 max-w-xl text-foreground/75">{copy[verdict.light]}</p>
        <p className="mt-2 max-w-xl text-sm text-foreground/60">
          Porovnání s tvým průměrem z {verdict.baseline.count} testů: {formatSpeed(verdict.baseline.mean)}.
          Dnešek je o {Math.abs(verdict.z).toFixed(1).replace(".", ",")} směrodatné odchylky {verdict.z >= 0 ? "nad" : "pod"} ním. Barva ukazuje jen odchylku od
          tvé obvyklé hladiny na tomto zařízení, ne nic dalšího. Může za ní spánek, stres nebo prostě horší den.
        </p>
      </div>
    </div>
  );
}
