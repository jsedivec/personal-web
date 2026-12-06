"use client";

import { useState } from "react";
import {
  type DailyEntry,
  type Light,
  type Verdict,
  TIME_WINDOW_LABEL,
  durationOf,
  entriesToCsv,
  evaluate,
  formatSpeed,
  groupLabel,
  groupOf,
  timeWindowOf,
} from "@/lib/reakce";
import { clearDailyEntries } from "@/lib/reakce-storage";

export const LIGHT_COLOR: Record<Light, string> = {
  green: "#2e8b57",
  orange: "#e09a1f",
  red: "#c0392b",
};

export const LIGHT_NAME: Record<Light, string> = {
  green: "zelená",
  orange: "oranžová",
  red: "červená",
};

const dateFormat = new Intl.DateTimeFormat("cs-CZ", { day: "numeric", month: "numeric" });
const timeFormat = new Intl.DateTimeFormat("cs-CZ", { hour: "2-digit", minute: "2-digit" });

function durationLabel(ms: number): string {
  if (ms === 60_000) return "1 minuta";
  if (ms === 180_000) return "3 minuty";
  if (ms < 60_000) return `${Math.round(ms / 1000)} s`;
  const minutes = Math.round(ms / 60_000);
  if (minutes === 1) return "1 minuta";
  if (minutes >= 2 && minutes <= 4) return `${minutes} minuty`;
  return `${minutes} minut`;
}

function verdictFor(entries: DailyEntry[], index: number): Verdict {
  return evaluate(entries[index], entries.slice(0, index));
}

const CHART_POINTS = 14;

export default function DailyHistory({ entries }: { entries: DailyEntry[] }) {
  const [picked, setPicked] = useState<string | null>(null);
  const [pickedDuration, setPickedDuration] = useState<number | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  if (entries.length === 0) {
    return (
      <p className="text-foreground/65">
        Zatím tu nic není. Po prvním dokončeném testu se tu objeví tvoje historie, jen v tomto
        prohlížeči.
      </p>
    );
  }

  const groups = Array.from(new Set(entries.map(groupOf)));
  const latestGroup = groupOf(entries[entries.length - 1]);
  const group = picked && groups.includes(picked) ? picked : latestGroup;

  // Pořadí v celé historii zůstává, ať se výchozí hodnota počítá ze správných dřívějších testů.
  const inGroup = entries
    .map((entry, index) => ({ entry, index }))
    .filter(({ entry }) => groupOf(entry) === group);
  const durations = Array.from(new Set(inGroup.map(({ entry }) => durationOf(entry))));
  const latestDuration = inGroup.length ? durationOf(inGroup[inGroup.length - 1].entry) : 60_000;
  const duration =
    pickedDuration !== null && durations.includes(pickedDuration) ? pickedDuration : latestDuration;
  const indexed = inGroup.filter(({ entry }) => durationOf(entry) === duration);
  const recent = indexed.slice(-CHART_POINTS);
  const verdicts = recent.map(({ index }) => verdictFor(entries, index));

  const speeds = recent.map(({ entry }) => entry.metrics.speed);
  const lastVerdict = verdicts[verdicts.length - 1];
  const bandValues = [...speeds];
  if (lastVerdict?.kind === "light") {
    bandValues.push(
      lastVerdict.baseline.mean - lastVerdict.baseline.sd * 2,
      lastVerdict.baseline.mean + lastVerdict.baseline.sd,
    );
  }
  const lo = Math.min(...bandValues);
  const hi = Math.max(...bandValues);
  const pad = Math.max((hi - lo) * 0.15, 0.1);
  const yMin = lo - pad;
  const yMax = hi + pad;

  const W = 600;
  const H = 200;
  const left = 36;
  const right = 12;
  const top = 12;
  const bottom = 26;
  const x = (i: number) =>
    recent.length === 1 ? (left + W - right) / 2 : left + (i * (W - left - right)) / (recent.length - 1);
  const y = (value: number) => top + ((yMax - value) / (yMax - yMin)) * (H - top - bottom);
  const path = speeds.map((value, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)} ${y(value).toFixed(1)}`).join(" ");

  const rows = indexed.slice(-7).reverse();

  function downloadCsv() {
    const blob = new Blob([entriesToCsv(entries)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "denni-test-soustredeni.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      {groups.length > 1 ? (
        <div className="mb-4 flex flex-wrap items-center gap-2" role="group" aria-label="Zařízení a ovládání">
          {groups.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={item === group}
              onClick={() => setPicked(item)}
              className={`min-h-11 rounded-sm border px-4 text-sm font-medium transition-colors ${
                item === group
                  ? "border-teal bg-teal text-paper"
                  : "border-teal/30 text-foreground/75 hover:bg-teal-soft"
              }`}
            >
              {groupLabel(item)}
            </button>
          ))}
        </div>
      ) : (
        <p className="mb-3 text-sm text-foreground/65">Zařízení a ovládání: {groupLabel(group)}</p>
      )}

      {durations.length > 1 ? (
        <div className="mb-4">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Délka testu">
            {durations.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={item === duration}
                onClick={() => setPickedDuration(item)}
                className={`min-h-11 rounded-sm border px-4 text-sm font-medium transition-colors ${
                  item === duration
                    ? "border-teal bg-teal text-paper"
                    : "border-teal/30 text-foreground/75 hover:bg-teal-soft"
                }`}
              >
                {durationLabel(item)}
              </button>
            ))}
          </div>
          <p className="mt-2 text-sm text-foreground/60">
            Testy o různé délce se do stejné výchozí hodnoty nepočítají. Semafor u každé délky bere jen
            testy stejné délky.
          </p>
        </div>
      ) : null}

      <figure className="m-0">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={`Rychlost odpovědi v posledních ${recent.length} testech: ${speeds
            .map(formatSpeed)
            .join(", ")} za sekundu`}
          className="w-full rounded-sm border border-foreground/10 bg-paper"
        >
          {lastVerdict?.kind === "light" ? (
            <>
              <rect
                x={left}
                y={y(lastVerdict.baseline.mean + lastVerdict.baseline.sd)}
                width={W - left - right}
                height={Math.max(
                  1,
                  y(lastVerdict.baseline.mean - lastVerdict.baseline.sd) -
                    y(lastVerdict.baseline.mean + lastVerdict.baseline.sd),
                )}
                fill="#1f6f6a"
                opacity="0.12"
              />
              <line
                x1={left}
                x2={W - right}
                y1={y(lastVerdict.baseline.mean)}
                y2={y(lastVerdict.baseline.mean)}
                stroke="#1f6f6a"
                strokeDasharray="4 4"
                opacity="0.6"
              />
            </>
          ) : null}
          {[yMin + pad, (yMin + yMax) / 2, yMax - pad].map((tick) => (
            <text key={tick} x={left - 6} y={y(tick) + 4} textAnchor="end" fontSize="11" fill="#1c1915" opacity="0.55">
              {formatSpeed(tick)}
            </text>
          ))}
          {recent.length > 1 ? (
            <path d={path} fill="none" stroke="#1c1915" strokeWidth="1.5" opacity="0.45" />
          ) : null}
          {recent.map(({ entry }, i) => {
            const verdict = verdicts[i];
            const light = verdict.kind === "light" ? verdict.light : null;
            return (
              <circle
                key={entry.id}
                cx={x(i)}
                cy={y(speeds[i])}
                r="6"
                fill={light ? LIGHT_COLOR[light] : "#f3eadc"}
                stroke={light ? LIGHT_COLOR[light] : "#1c1915"}
                strokeWidth="2"
                opacity={entry.familiarization ? 0.55 : 1}
              />
            );
          })}
          {recent.map(({ entry }, i) =>
            i === 0 || i === recent.length - 1 ? (
              <text
                key={`d-${entry.id}`}
                x={x(i)}
                y={H - 6}
                textAnchor={i === 0 ? "start" : "end"}
                fontSize="11"
                fill="#1c1915"
                opacity="0.55"
              >
                {dateFormat.format(new Date(entry.startedAt))}
              </text>
            ) : null,
          )}
        </svg>
        <figcaption className="mt-2 text-sm text-foreground/60">
          Rychlost odpovědi, vyšší je lepší. Prázdné body jsou seznamovací testy nebo doba, kdy se ještě
          sbírá tvoje výchozí hodnota. Barevné body jsou testy se semaforem.
        </figcaption>
      </figure>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[30rem] border-collapse text-left text-sm">
          <caption className="sr-only">Poslední testy</caption>
          <thead>
            <tr className="border-b border-foreground/15 text-xs tracking-wide text-foreground/55 uppercase">
              <th scope="col" className="py-2 pr-3 font-normal">Kdy</th>
              <th scope="col" className="py-2 pr-3 font-normal">Rychlost</th>
              <th scope="col" className="py-2 pr-3 font-normal">Výpadky</th>
              <th scope="col" className="py-2 pr-3 font-normal">Medián</th>
              <th scope="col" className="py-2 pr-3 font-normal">Spánek</th>
              <th scope="col" className="py-2 font-normal">Stav</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ entry, index }) => {
              const verdict = verdictFor(entries, index);
              const date = new Date(entry.startedAt);
              return (
                <tr key={entry.id} className="border-b border-foreground/10">
                  <td className="py-2 pr-3">
                    {dateFormat.format(date)} {timeFormat.format(date)}
                    <span className="block text-xs text-foreground/55">
                      {TIME_WINDOW_LABEL[timeWindowOf(date)]}
                    </span>
                  </td>
                  <td className="py-2 pr-3 font-display tabular-nums">{formatSpeed(entry.metrics.speed)}</td>
                  <td className="py-2 pr-3 tabular-nums">{entry.metrics.lapses}</td>
                  <td className="py-2 pr-3 tabular-nums">{Math.round(entry.metrics.median)} ms</td>
                  <td className="py-2 pr-3">{entry.sleepQuality} z 5</td>
                  <td className="py-2">
                    {verdict.kind === "light" ? (
                      <span className="inline-flex items-center gap-2">
                        <span
                          aria-hidden
                          className="inline-block h-3 w-3 rounded-full"
                          style={{ backgroundColor: LIGHT_COLOR[verdict.light] }}
                        />
                        {LIGHT_NAME[verdict.light]}
                      </span>
                    ) : entry.familiarization ? (
                      <span className="text-foreground/60">seznamovací</span>
                    ) : (
                      <span className="text-foreground/60">sbírá se</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={downloadCsv}
          className="min-h-11 rounded-sm border border-foreground/20 px-4 text-sm font-medium text-foreground transition-colors hover:border-teal/50"
        >
          Stáhnout CSV
        </button>
        <button
          type="button"
          onClick={() => {
            if (confirmClear) {
              clearDailyEntries();
              setConfirmClear(false);
            } else {
              setConfirmClear(true);
            }
          }}
          onBlur={() => setConfirmClear(false)}
          className={`min-h-11 rounded-sm border px-4 text-sm font-medium transition-colors ${
            confirmClear
              ? "border-ember bg-ember text-paper"
              : "border-foreground/20 text-foreground/80 hover:border-ember/60 hover:text-ember"
          }`}
        >
          {confirmClear ? "Opravdu smazat vše" : "Smazat data"}
        </button>
      </div>
    </div>
  );
}
