import { useMemo, useSyncExternalStore } from "react";
import {
  type DailyEntry,
  type GngResult,
  durationOf,
  groupOf,
  isFamiliarization,
  parseEntries,
  parseGng,
} from "@/lib/reakce";
import { readStored, subscribeStored, writeStored } from "@/lib/soustredeni-storage";

const DAILY_KEY = "soustredeni:v1:denni-test";
const GNG_KEY = "soustredeni:v1:go-no-go";
const MAX_DAILY = 300;
const MAX_GNG = 40;

export function useDailyEntries(): DailyEntry[] {
  const raw = useSyncExternalStore(
    subscribeStored,
    () => readStored(DAILY_KEY),
    () => null,
  );
  return useMemo(() => parseEntries(raw), [raw]);
}

/** Uloží test a doplní, zda byl seznamovací. Vrací uložený záznam a testy před ním. */
export function commitDailyEntry(draft: Omit<DailyEntry, "familiarization">): {
  entry: DailyEntry;
  earlier: DailyEntry[];
} {
  const earlier = parseEntries(readStored(DAILY_KEY));
  const entry: DailyEntry = {
    ...draft,
    familiarization: isFamiliarization(earlier, groupOf(draft), durationOf(draft)),
  };
  writeStored(DAILY_KEY, JSON.stringify([...earlier, entry].slice(-MAX_DAILY)));
  return { entry, earlier };
}

export function clearDailyEntries() {
  writeStored(DAILY_KEY, "[]");
}

export function useGngResults(): GngResult[] {
  const raw = useSyncExternalStore(
    subscribeStored,
    () => readStored(GNG_KEY),
    () => null,
  );
  return useMemo(() => parseGng(raw), [raw]);
}

export function saveGngResult(result: GngResult) {
  const current = parseGng(readStored(GNG_KEY));
  current.push(result);
  writeStored(GNG_KEY, JSON.stringify(current.slice(-MAX_GNG)));
}

export function clearGngResults() {
  writeStored(GNG_KEY, "[]");
}

/** Stejné identifikátory pro záznamy, bez závislosti na krypto API. */
export function newId(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}
