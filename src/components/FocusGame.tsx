"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import {
  EXERCISES,
  MAX_PRINT_SHEETS,
  errorsLabel,
  formatTime,
  makePrintSheets,
  orderedCells,
  printHeading,
  printShape,
  shuffledCells,
  type ExerciseId,
} from "@/lib/soustredeni";
import {
  bestKey,
  saveBest,
  setStoredFlag,
  useBestTimes,
  useStoredFlag,
} from "@/lib/soustredeni-storage";

type Status = "ready" | "playing" | "done";

type Result = {
  ms: number;
  mistakes: number;
  previous: number | null;
  record: boolean;
};

function subscribeFullscreen(onChange: () => void) {
  document.addEventListener("fullscreenchange", onChange);
  return () => document.removeEventListener("fullscreenchange", onChange);
}

function noopSubscribe() {
  return () => {};
}

export default function FocusGame({ exercise }: { exercise: ExerciseId }) {
  const config = EXERCISES[exercise];
  const [sizeValue, setSizeValue] = useState(config.defaultSize);
  const size = config.sizes.find((item) => item.value === sizeValue) ?? config.sizes[0];

  const [status, setStatus] = useState<Status>("ready");
  const [order, setOrder] = useState<number[] | null>(null);
  const [found, setFound] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [wrong, setWrong] = useState<number | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [focusIndex, setFocusIndex] = useState(0);
  const [printOpen, setPrintOpen] = useState(false);
  const [tablesPerPage, setTablesPerPage] = useState<1 | 2>(1);
  const [sheetCount, setSheetCount] = useState(1);
  const [printSheets, setPrintSheets] = useState<number[][][]>([]);

  const showTimer = useStoredFlag("timer", true);
  const bestTimes = useBestTimes();
  const best = bestTimes[bestKey(exercise, size.value)] ?? null;

  const canFullscreen = useSyncExternalStore(
    noopSubscribe,
    () => document.fullscreenEnabled === true,
    () => false,
  );
  const isFullscreen = useSyncExternalStore(
    subscribeFullscreen,
    () => Boolean(document.fullscreenElement),
    () => false,
  );

  const areaRef = useRef<HTMLDivElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const actionRef = useRef<HTMLButtonElement>(null);
  const startedAt = useRef(0);
  const wrongTimer = useRef<number | null>(null);
  const touched = useRef(false);

  const cells = useMemo(() => order ?? orderedCells(size.cells), [order, size.cells]);
  const labelOf = (value: number) => config.cellLabel(value, size.cells);

  // Čas v desetinách sekundy.
  useEffect(() => {
    if (status !== "playing") return;
    const id = window.setInterval(() => {
      setElapsed(performance.now() - startedAt.current);
    }, 100);
    return () => window.clearInterval(id);
  }, [status]);

  // Na telefonu během hraní zamkneme posun stránky pod hrou.
  useEffect(() => {
    if (status !== "playing") return;
    if (!window.matchMedia("(max-width: 39.99rem)").matches) return;
    const root = document.documentElement;
    root.classList.add("focus-locked");
    return () => root.classList.remove("focus-locked");
  }, [status]);

  // Fokus: po startu na první políčko, po konci zpět na tlačítko.
  useEffect(() => {
    if (!touched.current) return;
    if (status === "playing") {
      boardRef.current?.querySelector<HTMLButtonElement>("button[tabindex='0']")?.focus();
    } else {
      actionRef.current?.focus();
    }
  }, [status]);

  useEffect(() => {
    return () => {
      if (wrongTimer.current !== null) window.clearTimeout(wrongTimer.current);
    };
  }, []);

  // Dřívější přepínač dalšího čísla už v hře není, klíč z prohlížeče smažeme.
  useEffect(() => {
    try {
      window.localStorage.removeItem("soustredeni:v1:hint");
    } catch {
      /* prázdné */
    }
  }, []);

  useEffect(() => {
    if (!printOpen) return;
    const root = document.documentElement;
    root.classList.add("focus-printing");

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior: ScrollBehavior = reduced ? "auto" : "smooth";
    let cancelled = false;
    let secondFrame = 0;

    // Po vykreslení náhledu, a až potom scroll. Fokus pryč z tlačítka,
    // ať ho prohlížeč nenechá nahoře a neskrývá panel pod ohybem.
    const firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => {
        if (cancelled) return;
        const panel = document.getElementById("focus-print-panel");
        const title = document.getElementById("focus-print-panel-title");
        if (!panel) return;
        title?.focus({ preventScroll: true });
        panel.scrollIntoView({ block: "start", inline: "nearest", behavior });
      });
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(firstFrame);
      window.cancelAnimationFrame(secondFrame);
      root.classList.remove("focus-printing");
    };
  }, [printOpen]);

  // Při tisku čistý titulek, ať v záhlaví prohlížeče není celá věta z metadata.
  useEffect(() => {
    if (!printOpen) return;
    const previous = document.title;
    const title = printHeading(config.name, size.label, size.cells, exercise);
    const onBefore = () => {
      document.title = title;
    };
    const onAfter = () => {
      document.title = previous;
    };
    window.addEventListener("beforeprint", onBefore);
    window.addEventListener("afterprint", onAfter);
    return () => {
      window.removeEventListener("beforeprint", onBefore);
      window.removeEventListener("afterprint", onAfter);
      document.title = previous;
    };
  }, [printOpen, config.name, size.label, size.cells, exercise]);

  function clearWrong() {
    if (wrongTimer.current !== null) window.clearTimeout(wrongTimer.current);
    wrongTimer.current = null;
    setWrong(null);
  }

  function reset() {
    clearWrong();
    setStatus("ready");
    setOrder(null);
    setFound(0);
    setMistakes(0);
    setElapsed(0);
    setResult(null);
    setFocusIndex(0);
  }

  function start() {
    touched.current = true;
    clearWrong();
    setOrder(shuffledCells(size.cells));
    setFound(0);
    setMistakes(0);
    setElapsed(0);
    setResult(null);
    setFocusIndex(0);
    setAnnouncement("");
    startedAt.current = performance.now();
    setStatus("playing");
  }

  function cancel() {
    touched.current = true;
    setAnnouncement("Hra zrušena.");
    reset();
  }

  function changeSize(value: number) {
    if (status === "playing") return;
    setSizeValue(value);
    reset();
    const nextSize = config.sizes.find((item) => item.value === value);
    if (printOpen && nextSize) setPrintSheets(makePrintSheets(sheetCount, tablesPerPage, nextSize.cells));
  }

  function openPrint() {
    setPrintSheets(makePrintSheets(sheetCount, tablesPerPage, size.cells));
    setPrintOpen(true);
  }

  function reshufflePrint() {
    setPrintSheets(makePrintSheets(sheetCount, tablesPerPage, size.cells));
  }

  function changeTablesPerPage(count: number) {
    const next: 1 | 2 = count === 2 ? 2 : 1;
    setTablesPerPage(next);
    setPrintSheets(makePrintSheets(sheetCount, next, size.cells));
  }

  function changeSheetCount(count: number) {
    const next = Math.min(MAX_PRINT_SHEETS, Math.max(1, Math.round(count)));
    setSheetCount(next);
    setPrintSheets(makePrintSheets(next, tablesPerPage, size.cells));
  }

  function finish(finalMistakes: number, at: number) {
    const ms = at - startedAt.current;
    const previous = best;
    const record = previous === null || ms < previous;
    if (record) saveBest(bestKey(exercise, size.value), ms);
    setElapsed(ms);
    setResult({ ms, mistakes: finalMistakes, previous, record });
    setAnnouncement(`Hotovo za ${formatTime(ms)}. ${errorsLabel(finalMistakes)}.`);
    setStatus("done");
  }

  function tap(value: number, at: number) {
    if (status !== "playing" || value < found) return;
    if (value === found) {
      const next = found + 1;
      setFound(next);
      if (next === size.cells) finish(mistakes, at);
      return;
    }
    setMistakes((count) => count + 1);
    setWrong(value);
    setAnnouncement("Chyba.");
    if (wrongTimer.current !== null) window.clearTimeout(wrongTimer.current);
    wrongTimer.current = window.setTimeout(() => {
      wrongTimer.current = null;
      setWrong(null);
    }, 350);
  }

  function onBoardKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const board = boardRef.current;
    if (!board || status !== "playing") return;
    const buttons = Array.from(board.querySelectorAll<HTMLButtonElement>("button"));
    const current = buttons.findIndex((button) => button === document.activeElement);
    if (current === -1) return;
    const columns = getComputedStyle(board).gridTemplateColumns.split(" ").length;
    let next = current;
    if (event.key === "ArrowRight") next = current + 1;
    else if (event.key === "ArrowLeft") next = current - 1;
    else if (event.key === "ArrowDown") next = current + columns;
    else if (event.key === "ArrowUp") next = current - columns;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = buttons.length - 1;
    else return;
    event.preventDefault();
    if (next < 0 || next >= buttons.length) return;
    buttons[next].focus();
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    } else {
      void areaRef.current?.requestFullscreen().catch(() => {});
    }
  }

  const playing = status === "playing";
  const heading = printHeading(config.name, size.label, size.cells, exercise);
  const printGrid = printShape(size, tablesPerPage);

  const frameStyle = {
    "--c": size.cols,
    "--r": size.rows,
    "--c-wide": size.colsWide,
    "--r-wide": size.rowsWide,
    "--len": config.labelLength(size.cells),
  } as React.CSSProperties;

  return (
    <div>
      <div className="flex flex-wrap items-end gap-x-8 gap-y-5">
        <Segmented
          legend="Velikost"
          disabled={playing}
          options={config.sizes.map((item) => ({
            value: item.value,
            label: item.label,
            ariaLabel: item.ariaLabel,
          }))}
          selected={size.value}
          onSelect={changeSize}
        />
        <Segmented
          legend="Časovač"
          options={[
            { value: 1, label: "Zobrazit", ariaLabel: "Zobrazit časovač" },
            { value: 0, label: "Skrýt", ariaLabel: "Skrýt časovač" },
          ]}
          selected={showTimer ? 1 : 0}
          onSelect={(value) => setStoredFlag("timer", value === 1)}
        />
        <div>
          <p className="mb-2 text-xs tracking-wide text-foreground/55 uppercase">Tisk</p>
          <button
            type="button"
            onClick={openPrint}
            aria-expanded={printOpen}
            aria-controls="focus-print-panel"
            className="min-h-11 rounded-sm border border-teal/30 px-4 text-sm font-medium text-foreground transition-colors hover:bg-teal-soft"
          >
            Tisk / PDF
          </button>
        </div>
      </div>

      <p className="mt-5 text-sm text-foreground/65">
        Rekord pro {size.label}:{" "}
        <span className="font-display text-base font-medium text-foreground">
          {best === null ? "zatím žádný" : formatTime(best)}
        </span>
      </p>

      <div
        ref={areaRef}
        className="focus-play mt-4"
        data-playing={playing ? "true" : "false"}
      >
        <div className="flex items-center justify-between gap-3">
          <dl className="flex min-w-0 items-end gap-5 sm:gap-8">
            <Stat label="Čas">
              {playing && !showTimer ? "skryto" : formatTime(playing || status === "done" ? elapsed : 0)}
            </Stat>
            <Stat label="Nalezeno">
              {found}/{size.cells}
            </Stat>
          </dl>
          <div className="flex shrink-0 items-center gap-2">
            {canFullscreen ? (
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-pressed={isFullscreen}
                aria-label={isFullscreen ? "Ukončit celou obrazovku" : "Zapnout celou obrazovku"}
                className="hidden min-h-11 rounded-sm border border-foreground/20 px-3 text-sm text-foreground/80 transition-colors hover:border-teal/50 hover:text-foreground sm:inline-flex sm:items-center"
              >
                {isFullscreen ? "Zavřít celou obrazovku" : "Celá obrazovka"}
              </button>
            ) : null}
            {playing ? (
              <button
                type="button"
                onClick={cancel}
                className="min-h-11 rounded-sm border border-foreground/25 px-4 text-sm font-medium text-foreground transition-colors hover:border-ember/60 hover:text-ember"
              >
                Zrušit
              </button>
            ) : null}
          </div>
        </div>

        <div className="focus-stage">
          <div className="focus-frame" data-exercise={exercise} style={frameStyle}>
            <div
              ref={boardRef}
              role="group"
              aria-label={`${config.name}, ${size.ariaLabel}`}
              aria-hidden={status === "playing" ? undefined : true}
              onKeyDown={onBoardKeyDown}
              className={`focus-board ${status === "playing" ? "" : "pointer-events-none blur-[3px]"}`}
            >
              {cells.map((value, index) => {
                const isFound = value < found;
                const isWrong = wrong === value;
                return (
                  <button
                    key={value}
                    type="button"
                    tabIndex={playing && index === focusIndex ? 0 : -1}
                    aria-disabled={isFound ? true : undefined}
                    onFocus={() => setFocusIndex(index)}
                    onClick={(event) => tap(value, event.timeStamp)}
                    className={[
                      "focus-cell flex items-center justify-center rounded-md border font-display font-medium tabular-nums motion-safe:transition-[opacity,background-color,color] motion-safe:duration-300",
                      isWrong
                        ? "border-ember bg-ember text-paper"
                        : isFound
                          ? "border-transparent bg-paper text-foreground opacity-20"
                          : "border-foreground/15 bg-paper text-foreground active:bg-teal-soft [@media(hover:hover)]:hover:border-teal/60",
                    ].join(" ")}
                  >
                    {labelOf(value)}
                  </button>
                );
              })}
            </div>

            {status === "ready" ? (
              <Overlay>
                <p className="max-w-xs text-center text-base text-foreground/75">
                  {config.readyPrompt(size.cells)}
                </p>
                <button
                  ref={actionRef}
                  type="button"
                  onClick={start}
                  className="mt-5 min-h-12 rounded-sm bg-teal px-8 font-display text-lg text-paper transition-colors hover:bg-teal/90"
                >
                  Start
                </button>
              </Overlay>
            ) : null}

            {status === "done" && result ? (
              <Overlay>
                <p className="text-sm tracking-wide text-ember uppercase">Hotovo</p>
                <p className="mt-2 font-display text-5xl text-foreground sm:text-6xl">
                  {formatTime(result.ms)}
                </p>
                <p className="mt-3 text-base text-foreground/75">{errorsLabel(result.mistakes)}</p>
                <p className="mt-2 max-w-xs text-center text-base font-medium text-teal">
                  {resultMessage(result)}
                </p>
                <button
                  ref={actionRef}
                  type="button"
                  onClick={start}
                  className="mt-6 min-h-12 rounded-sm bg-teal px-8 font-display text-lg text-paper transition-colors hover:bg-teal/90"
                >
                  Hrát znovu
                </button>
              </Overlay>
            ) : null}
          </div>
        </div>
      </div>

      {printOpen ? (
        <PrintPanel
          heading={heading}
          cols={printGrid.cols}
          rows={printGrid.rows}
          labelLength={config.labelLength(size.cells)}
          labelOf={labelOf}
          preview={printSheets[0] ?? []}
          sheetCount={sheetCount}
          tablesPerPage={tablesPerPage}
          onTablesPerPage={changeTablesPerPage}
          onSheetCount={changeSheetCount}
          onReshuffle={reshufflePrint}
          onPrint={() => window.print()}
          onClose={() => setPrintOpen(false)}
        />
      ) : null}

      {printOpen && printSheets.length > 0
        ? createPortal(
            <div className="focus-print-root" aria-hidden="true">
              {printSheets.map((tables, sheetIndex) => (
                <PrintSheetView
                  key={sheetIndex}
                  className="focus-print-sheet"
                  heading={heading}
                  cols={printGrid.cols}
                  rows={printGrid.rows}
                  labelLength={config.labelLength(size.cells)}
                  labelOf={labelOf}
                  tables={tables}
                  tablesPerPage={tablesPerPage}
                />
              ))}
            </div>,
            document.body,
          )
        : null}

      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

function resultMessage(result: Result): string {
  if (result.previous === null) return "První čas je uložený jako rekord.";
  if (result.record) {
    return `Nový rekord! O ${formatTime(result.previous - result.ms)} rychleji než dřív.`;
  }
  return `Rekord zůstává ${formatTime(result.previous)}.`;
}

function Overlay({ children }: { children: React.ReactNode }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center rounded-lg bg-paper/75 p-4">
      {children}
    </div>
  );
}

function Stat({
  label,
  accent,
  children,
}: {
  label: string;
  accent?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-0">
      <dt className="text-xs tracking-wide text-foreground/55 uppercase">{label}</dt>
      <dd
        className={`font-display text-xl leading-tight whitespace-nowrap tabular-nums sm:text-3xl ${
          accent ? "text-ember" : "text-foreground"
        }`}
      >
        {children}
      </dd>
    </div>
  );
}

function Segmented({
  legend,
  options,
  selected,
  onSelect,
  disabled,
}: {
  legend: string;
  options: { value: number; label: string; ariaLabel: string }[];
  selected: number;
  onSelect: (value: number) => void;
  disabled?: boolean;
}) {
  return (
    <fieldset className="min-w-0" disabled={disabled}>
      <legend className="mb-2 text-xs tracking-wide text-foreground/55 uppercase">{legend}</legend>
      <div className="inline-flex flex-wrap gap-0.5 rounded-sm border border-teal/30 p-0.5">
        {options.map((option) => {
          const active = option.value === selected;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              aria-label={option.ariaLabel}
              onClick={() => onSelect(option.value)}
              className={`min-h-11 min-w-11 rounded-sm px-3 text-sm font-medium transition-colors disabled:opacity-50 ${
                active ? "bg-teal text-paper" : "text-foreground/75 hover:bg-teal-soft"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

function PrintPanel({
  heading,
  cols,
  rows,
  labelLength,
  labelOf,
  preview,
  sheetCount,
  tablesPerPage,
  onTablesPerPage,
  onSheetCount,
  onReshuffle,
  onPrint,
  onClose,
}: {
  heading: string;
  cols: number;
  rows: number;
  labelLength: number;
  labelOf: (value: number) => string;
  preview: number[][];
  sheetCount: number;
  tablesPerPage: 1 | 2;
  onTablesPerPage: (value: number) => void;
  onSheetCount: (value: number) => void;
  onReshuffle: () => void;
  onPrint: () => void;
  onClose: () => void;
}) {
  return (
    <section
      id="focus-print-panel"
      className="focus-print-panel mt-6 rounded-sm border border-foreground/10 p-4 sm:p-5"
      aria-labelledby="focus-print-panel-title"
    >
      <h2
        id="focus-print-panel-title"
        tabIndex={-1}
        className="font-display text-xl font-medium text-foreground outline-none sm:text-2xl"
      >
        Tisk tabulek
      </h2>
      <div className="focus-print-toolbar mt-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-start gap-x-6 gap-y-3">
          <PrintControl legend="Tabulek na listu">
            <div className="inline-flex h-11 box-border items-stretch gap-0.5 rounded-sm border border-teal/30 p-0.5">
              <button
                type="button"
                aria-pressed={tablesPerPage === 1}
                onClick={() => onTablesPerPage(1)}
                className={`inline-flex items-center rounded-sm px-4 text-sm font-medium transition-colors ${
                  tablesPerPage === 1 ? "bg-teal text-paper" : "text-foreground/75 hover:bg-teal-soft"
                }`}
              >
                1 tabulka
              </button>
              <button
                type="button"
                aria-pressed={tablesPerPage === 2}
                onClick={() => onTablesPerPage(2)}
                className={`inline-flex items-center rounded-sm px-4 text-sm font-medium transition-colors ${
                  tablesPerPage === 2 ? "bg-teal text-paper" : "text-foreground/75 hover:bg-teal-soft"
                }`}
              >
                2 tabulky
              </button>
            </div>
          </PrintControl>
          <PrintControl legend="Počet listů" hint={`1 až ${MAX_PRINT_SHEETS} listů`}>
            <div className="inline-flex h-11 box-border items-stretch gap-0.5 rounded-sm border border-teal/30 p-0.5">
              <button
                type="button"
                onClick={() => onSheetCount(sheetCount - 1)}
                disabled={sheetCount <= 1}
                aria-label="O jeden list méně"
                className="inline-flex w-11 shrink-0 items-center justify-center rounded-sm text-lg font-medium text-foreground transition-colors hover:bg-teal-soft disabled:opacity-40"
              >
                −
              </button>
              <input
                id="focus-print-sheet-count"
                type="number"
                inputMode="numeric"
                min={1}
                max={MAX_PRINT_SHEETS}
                value={sheetCount}
                aria-label="Počet listů k tisku, od 1 do 20"
                onChange={(event) => {
                  const raw = event.target.value;
                  if (raw === "") return;
                  const parsed = Number(raw);
                  if (Number.isFinite(parsed)) onSheetCount(parsed);
                }}
                className="h-full w-16 border-0 bg-transparent text-center font-display text-lg text-foreground tabular-nums outline-none"
              />
              <button
                type="button"
                onClick={() => onSheetCount(sheetCount + 1)}
                disabled={sheetCount >= MAX_PRINT_SHEETS}
                aria-label="O jeden list více"
                className="inline-flex w-11 shrink-0 items-center justify-center rounded-sm text-lg font-medium text-foreground transition-colors hover:bg-teal-soft disabled:opacity-40"
              >
                +
              </button>
            </div>
          </PrintControl>
          <PrintControl>
            <button
              type="button"
              onClick={onReshuffle}
              className="inline-flex h-11 items-center justify-center rounded-sm border border-foreground/20 px-4 text-sm font-medium text-foreground transition-colors hover:border-teal/50"
            >
              Zamíchat znovu
            </button>
          </PrintControl>
          <div className="flex flex-wrap items-start gap-2 sm:ml-auto">
            <PrintControl>
              <button
                type="button"
                onClick={onPrint}
                className="inline-flex h-11 items-center justify-center rounded-sm bg-teal px-5 text-sm font-medium text-paper transition-colors hover:bg-teal/90"
              >
                Tisk / PDF
              </button>
            </PrintControl>
            <PrintControl>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-11 items-center justify-center rounded-sm border border-foreground/20 px-4 text-sm text-foreground/80 transition-colors hover:text-foreground"
              >
                Zavřít
              </button>
            </PrintControl>
          </div>
        </div>
        <p className="text-sm text-foreground/70">{printSummary(sheetCount, tablesPerPage)}</p>
      </div>

      <PrintSheetView
        className="focus-print-preview"
        heading={heading}
        cols={cols}
        rows={rows}
        labelLength={labelLength}
        labelOf={labelOf}
        tables={preview}
        tablesPerPage={tablesPerPage}
      />
      {sheetCount > 1 ? (
        <p className="mt-3 text-sm text-foreground/55">
          Náhled ukazuje první list. Další listy se při tisku zamíchají samostatně.
        </p>
      ) : null}
    </section>
  );
}

function PrintControl({
  legend,
  hint,
  children,
}: {
  legend?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  const spacer = "\u00a0";
  const body = (
    <>
      <span
        className="flex h-4 items-center text-xs tracking-wide text-foreground/55 uppercase"
        aria-hidden={legend ? undefined : true}
      >
        {legend ?? spacer}
      </span>
      <div className="mt-2 flex h-11 items-stretch">{children}</div>
      <span className="mt-2 flex h-4 items-center text-xs text-foreground/55" aria-hidden={hint ? undefined : true}>
        {hint ?? spacer}
      </span>
    </>
  );

  if (!legend) {
    return <div className="min-w-0">{body}</div>;
  }

  return (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className="sr-only">{legend}</legend>
      {body}
    </fieldset>
  );
}

function PrintSheetView({
  className,
  heading,
  cols,
  rows,
  labelLength,
  labelOf,
  tables,
  tablesPerPage,
}: {
  className: string;
  heading: string;
  cols: number;
  rows: number;
  labelLength: number;
  labelOf: (value: number) => string;
  tables: number[][];
  tablesPerPage: 1 | 2;
}) {
  const tableStyle = {
    "--c": cols,
    "--r": rows,
    "--len": labelLength,
  } as React.CSSProperties;

  return (
    <div className={className} data-count={tablesPerPage} style={tableStyle}>
      <p className="focus-print-title">{heading}</p>
      <div className="focus-print-tables">
        {tables.map((table, index) => (
          <div
            key={index}
            className="focus-print-table"
            role="img"
            aria-label={tables.length === 1 ? heading : `${heading}, tabulka ${index + 1}`}
          >
            {table.map((value) => (
              <span key={`${index}-${value}`} className="focus-print-cell">
                {labelOf(value)}
              </span>
            ))}
          </div>
        ))}
      </div>
      <p className="focus-print-footer">jirisedivec.cz</p>
    </div>
  );
}

function printSummary(sheets: number, tablesPerPage: 1 | 2): string {
  const listy =
    sheets === 1 ? "1 list" : sheets >= 2 && sheets <= 4 ? `${sheets} listy` : `${sheets} listů`;
  if (tablesPerPage === 1) {
    return sheets === 1
      ? "K tisku je 1 list s 1 tabulkou."
      : `K tisku jsou ${listy}, na každém 1 tabulka.`;
  }
  return sheets === 1
    ? "K tisku je 1 list se 2 tabulkami."
    : `K tisku jsou ${listy}, na každém 2 tabulky.`;
}
