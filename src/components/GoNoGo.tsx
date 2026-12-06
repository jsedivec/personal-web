"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import ReakceStage from "@/components/ReakceStage";
import {
  GNG_ANTICIPATION_MS,
  GNG_BLANK_MAX_MS,
  GNG_BLANK_MIN_MS,
  GNG_STIMULUS_MS,
  GNG_TRIALS,
  TEST_BUILD,
  type GngResult,
  type InputKind,
  eventTime,
  makeGngSequence,
  summarizeGo,
} from "@/lib/reakce";
import { clearGngResults, newId, saveGngResult, useGngResults } from "@/lib/reakce-storage";

type Phase = "intro" | "countdown" | "running" | "result" | "aborted";

const dateFormat = new Intl.DateTimeFormat("cs-CZ", {
  day: "numeric",
  month: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export default function GoNoGo() {
  const history = useGngResults();
  const [phase, setPhase] = useState<Phase>("intro");
  const [count, setCount] = useState(3);
  const [result, setResult] = useState<GngResult | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);

  const zoneRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLSpanElement>(null);
  const goRef = useRef<HTMLDivElement>(null);
  const nogoRef = useRef<HTMLDivElement>(null);
  const feedbackRef = useRef<HTMLParagraphElement>(null);
  const pressRef = useRef<((time: number, kind: InputKind) => void) | null>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);

  const cancel = useCallback(() => {
    setAnnouncement("Hra zrušena.");
    setPhase("intro");
  }, []);

  useEffect(() => {
    if (phase !== "countdown") return;
    const id = window.setTimeout(() => {
      if (count > 1) setCount(count - 1);
      else setPhase("running");
    }, 1000);
    return () => window.clearTimeout(id);
  }, [phase, count]);

  useEffect(() => {
    if (phase !== "running") return;
    const go = goRef.current;
    const nogo = nogoRef.current;
    const status = statusRef.current;
    const feedback = feedbackRef.current;
    if (!go || !nogo || !status || !feedback) return;

    const sequence = makeGngSequence(GNG_TRIALS);
    const startedAt = new Date();
    const inputs: Record<InputKind, number> = { touch: 0, mouse: 0, key: 0 };

    type Mode = "blank" | "arming" | "showing";
    let mode: Mode = "blank";
    let index = 0;
    let blankUntil = performance.now() + 600;
    let onset = 0;
    let responded = false;
    let feedbackUntil = 0;
    let raf = 0;
    let done = false;

    const goRts: number[] = [];
    let omissions = 0;
    let commissions = 0;
    let anticipations = 0;

    const nowTrialIsNogo = () => sequence[index];
    const hide = () => {
      go.style.visibility = "hidden";
      nogo.style.visibility = "hidden";
    };
    const say = (text: string, until: number) => {
      feedback.textContent = text;
      feedbackUntil = until;
    };
    const nextBlank = (from: number) => {
      hide();
      mode = "blank";
      blankUntil = from + GNG_BLANK_MIN_MS + Math.random() * (GNG_BLANK_MAX_MS - GNG_BLANK_MIN_MS);
    };
    const endTrial = (from: number) => {
      index += 1;
      status.textContent = `${Math.min(index + 1, GNG_TRIALS)} / ${GNG_TRIALS}`;
      nextBlank(from);
    };

    status.textContent = `1 / ${GNG_TRIALS}`;

    const press = (t: number, kind: InputKind) => {
      if (done) return;
      inputs[kind] += 1;
      if (mode === "showing" && !responded) {
        const rt = t - onset;
        responded = true;
        if (rt < GNG_ANTICIPATION_MS) {
          anticipations += 1;
          say("Příliš brzy", t + 700);
          endTrial(t);
        } else if (nowTrialIsNogo()) {
          commissions += 1;
          say("Tady ne", t + 700);
          endTrial(t);
        } else {
          goRts.push(rt);
          say(`${Math.round(rt)} ms`, t + 500);
          endTrial(t);
        }
      } else if (mode === "arming" || mode === "blank") {
        anticipations += 1;
        say("Příliš brzy", t + 700);
      }
    };
    pressRef.current = press;

    const cleanup = () => {
      window.cancelAnimationFrame(raf);
      pressRef.current = null;
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("keydown", onKey);
    };

    const finish = () => {
      done = true;
      cleanup();
      const goTotal = sequence.filter((x) => !x).length;
      const nogoTotal = sequence.length - goTotal;
      const { median, mean } = summarizeGo(goRts);
      const coarse = window.matchMedia("(pointer: coarse)").matches;
      const input = (Object.keys(inputs) as InputKind[]).reduce((a, b) => (inputs[b] > inputs[a] ? b : a));
      const saved: GngResult = {
        id: newId(),
        startedAt: startedAt.toISOString(),
        device: coarse || window.innerWidth < 640 ? "mobile" : "desktop",
        input,
        goTotal,
        nogoTotal,
        hits: goRts.length,
        omissions,
        commissions,
        anticipations,
        medianGoMs: median,
        meanGoMs: mean,
      };
      saveGngResult(saved);
      setResult(saved);
      setAnnouncement("Hra je hotová.");
      setPhase("result");
    };

    const onVisibility = () => {
      if (document.hidden && !done) {
        done = true;
        cleanup();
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
      if (index >= sequence.length) {
        finish();
        return;
      }
      if (mode === "arming") {
        onset = ts;
        mode = "showing";
        responded = false;
      } else if (mode === "blank" && ts >= blankUntil) {
        (nowTrialIsNogo() ? nogo : go).style.visibility = "visible";
        mode = "arming";
      } else if (mode === "showing" && ts - onset >= GNG_STIMULUS_MS) {
        if (!responded && !nowTrialIsNogo()) omissions += 1;
        endTrial(ts);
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
      cleanup();
    };
  }, [phase]);

  useEffect(() => {
    if (phase === "result") resultRef.current?.focus();
  }, [phase]);

  const onZonePress = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary) return;
    pressRef.current?.(
      eventTime(event.nativeEvent.timeStamp),
      event.pointerType === "touch" || event.pointerType === "pen" ? "touch" : "mouse",
    );
  }, []);

  const inStage = phase === "countdown" || phase === "running";

  function start() {
    setResult(null);
    setCount(3);
    setAnnouncement("");
    setPhase("countdown");
  }

  const go = (
    <div className="flex flex-col items-center gap-2">
      <div className="h-16 w-16 rounded-full bg-teal" aria-hidden />
      <p className="font-display text-lg text-foreground">Zelený kruh</p>
      <p className="text-sm text-foreground/70">Klepni nebo stiskni mezerník</p>
    </div>
  );
  const nogo = (
    <div className="flex flex-col items-center gap-2">
      <div className="h-16 w-16 rounded-sm bg-ember" aria-hidden />
      <p className="font-display text-lg text-foreground">Oranžový čtverec</p>
      <p className="text-sm text-foreground/70">Nedělej nic</p>
    </div>
  );

  return (
    <div>
      {TEST_BUILD ? (
        <p className="mb-4 rounded-sm border border-ember/50 bg-ember-soft px-3 py-2 text-sm text-foreground">
          Testovací build: hra má jen {GNG_TRIALS} podnětů. Ostrá verze jich má 80.
        </p>
      ) : null}

      {phase === "result" && result ? (
        <div>
          <h2 ref={resultRef} tabIndex={-1} className="font-display text-3xl text-foreground outline-none sm:text-4xl">
            Hotovo
          </h2>
          <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <GngStat
              label="Reakce na kruh"
              value={result.hits ? `${Math.round(result.medianGoMs)} ms` : "bez odpovědi"}
              note="medián"
            />
            <GngStat
              label="Vynechané kruhy"
              value={`${result.omissions}`}
              note={`z ${result.goTotal}, nezareagoval jsi`}
            />
            <GngStat
              label="Klepnutí na čtverec"
              value={`${result.commissions}`}
              note={`z ${result.nogoTotal}, neubrzdil ses`}
            />
            <GngStat
              label="Předčasná klepnutí"
              value={`${result.anticipations}`}
              note="mimo podnět nebo pod 100 ms"
            />
          </dl>
          <p className="mt-4 max-w-xl text-sm text-foreground/65">
            Výsledek je jen pro tebe a nepočítá se do denního testu. Rychlejší odpovědi bývají
            nepřesnější, hledej tempo, ve kterém neděláš chyby.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={start}
              className="min-h-12 rounded-sm bg-teal px-8 font-display text-lg text-paper transition-colors hover:bg-teal/90"
            >
              Hrát znovu
            </button>
            <button
              type="button"
              onClick={() => setPhase("intro")}
              className="min-h-12 rounded-sm border border-foreground/25 px-6 font-display text-lg text-foreground transition-colors hover:border-teal/60"
            >
              Zpět
            </button>
          </div>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:gap-12">
          <div>
            {phase === "aborted" ? (
              <p className="mb-4 rounded-sm border border-ember/50 bg-ember-soft px-3 py-2 text-sm text-foreground">
                Karta se na chvíli skryla, a tak se hra přerušila. Zkus to znovu.
              </p>
            ) : null}
            <h2 className="font-display text-2xl text-foreground sm:text-3xl">Pravidla</h2>
            <p className="mt-3 max-w-xl text-foreground/70">
              Na ploše se po krátkých pauzách objevují dva tvary. Je jich {GNG_TRIALS}, čtverec přijde
              zhruba každý pátý.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-sm border border-teal/40 bg-teal-soft p-4">{go}</div>
              <div className="rounded-sm border border-ember/40 bg-ember-soft p-4">{nogo}</div>
            </div>
            <button
              type="button"
              onClick={start}
              className="mt-6 min-h-12 w-full rounded-sm bg-teal px-8 font-display text-lg text-paper transition-colors hover:bg-teal/90 sm:w-auto"
            >
              Spustit hru
            </button>
            <p className="mt-3 max-w-xl text-sm text-foreground/60">
              Je to oddělená hra pro trénink zpomalení. Do denního testu se nezapočítává.
            </p>
          </div>

          <div>
            <h2 className="font-display text-2xl text-foreground sm:text-3xl">Poslední hry</h2>
            {history.length === 0 ? (
              <p className="mt-3 text-foreground/65">Zatím žádná. Výsledky zůstávají jen v tomto prohlížeči.</p>
            ) : (
              <>
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full min-w-[26rem] border-collapse text-left text-sm">
                    <caption className="sr-only">Poslední hry Go a No go</caption>
                    <thead>
                      <tr className="border-b border-foreground/15 text-xs tracking-wide text-foreground/55 uppercase">
                        <th scope="col" className="py-2 pr-3 font-normal">Kdy</th>
                        <th scope="col" className="py-2 pr-3 font-normal">Reakce</th>
                        <th scope="col" className="py-2 pr-3 font-normal">Vynechané</th>
                        <th scope="col" className="py-2 font-normal">Na čtverec</th>
                      </tr>
                    </thead>
                    <tbody>
                      {history
                        .slice(-6)
                        .reverse()
                        .map((item) => (
                          <tr key={item.id} className="border-b border-foreground/10">
                            <td className="py-2 pr-3">{dateFormat.format(new Date(item.startedAt))}</td>
                            <td className="py-2 pr-3 font-display tabular-nums">
                              {item.hits ? `${Math.round(item.medianGoMs)} ms` : "bez odpovědi"}
                            </td>
                            <td className="py-2 pr-3 tabular-nums">{item.omissions}</td>
                            <td className="py-2 tabular-nums">
                              {item.commissions} z {item.nogoTotal}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (confirmClear) {
                      clearGngResults();
                      setConfirmClear(false);
                    } else setConfirmClear(true);
                  }}
                  onBlur={() => setConfirmClear(false)}
                  className={`mt-4 min-h-11 rounded-sm border px-4 text-sm font-medium transition-colors ${
                    confirmClear
                      ? "border-ember bg-ember text-paper"
                      : "border-foreground/20 text-foreground/80 hover:border-ember/60 hover:text-ember"
                  }`}
                >
                  {confirmClear ? "Opravdu smazat vše" : "Smazat data"}
                </button>
              </>
            )}
          </div>
        </div>
      )}

      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>

      {inStage ? (
        <ReakceStage
          statusRef={statusRef}
          status={phase === "countdown" ? "Připrav se" : `1 / ${GNG_TRIALS}`}
          zoneRef={zoneRef}
          zoneLabel="Klepni nebo stiskni mezerník, když se objeví zelený kruh. Při oranžovém čtverci nedělej nic"
          onPress={onZonePress}
          onCancel={cancel}
        >
          {phase === "countdown" ? (
            <span className="font-display text-8xl text-teal tabular-nums">{count}</span>
          ) : null}
          <div className="reakce-slot" style={{ display: phase === "running" ? undefined : "none" }}>
            <div ref={goRef} className="reakce-go" aria-hidden />
            <div ref={nogoRef} className="reakce-nogo" aria-hidden />
          </div>
          <p
            ref={feedbackRef}
            className="reakce-feedback"
            aria-hidden
            style={{ display: phase === "running" ? undefined : "none" }}
          />
          {phase === "running" ? (
            <p className="absolute bottom-4 px-4 text-center text-sm text-foreground/55">
              Kruh: klepni. Čtverec: nic.
            </p>
          ) : null}
        </ReakceStage>
      ) : null}
    </div>
  );
}

function GngStat({ label, value, note }: { label: string; value: string; note?: string }) {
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
