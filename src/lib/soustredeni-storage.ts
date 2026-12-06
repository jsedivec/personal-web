import { useMemo, useSyncExternalStore } from "react";

const PREFIX = "soustredeni:v1:";
const CHANGE_EVENT = "soustredeni-storage";
const BEST_KEY = `${PREFIX}best`;

export function readStored(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStored(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Soukromý režim nebo plné úložiště: hra běží dál, jen se nic neuloží.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function subscribeStored(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

/** Přepínač uložený v prohlížeči. Na serveru a při hydrataci vrací výchozí hodnotu. */
export function useStoredFlag(name: string, fallback: boolean): boolean {
  const raw = useSyncExternalStore(
    subscribeStored,
    () => readStored(`${PREFIX}${name}`),
    () => null,
  );
  if (raw === null) return fallback;
  return raw === "1";
}

export function setStoredFlag(name: string, value: boolean) {
  writeStored(`${PREFIX}${name}`, value ? "1" : "0");
}

function parseBest(raw: string | null): Record<string, number> {
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return {};
    const result: Record<string, number> = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (typeof value === "number" && Number.isFinite(value) && value > 0) result[key] = value;
    }
    return result;
  } catch {
    return {};
  }
}

/** Nejlepší časy v milisekundách podle klíče cvičení a velikosti. */
export function useBestTimes(): Record<string, number> {
  const raw = useSyncExternalStore(
    subscribeStored,
    () => readStored(BEST_KEY),
    () => null,
  );
  return useMemo(() => parseBest(raw), [raw]);
}

export function bestKey(exercise: string, size: number): string {
  return `${exercise}-${size}`;
}

export function saveBest(key: string, ms: number) {
  const current = parseBest(readStored(BEST_KEY));
  current[key] = Math.round(ms);
  writeStored(BEST_KEY, JSON.stringify(current));
}
