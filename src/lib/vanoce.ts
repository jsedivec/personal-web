import { VANOCE_TIMEZONE, VANOCE_YEAR } from "@/data/vanoce";

export function pragueYmd(now = new Date()): { year: number; month: number; day: number } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: VANOCE_TIMEZONE,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(now);

  const value = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);

  return { year: value("year"), month: value("month"), day: value("day") };
}

/** Kolik adventních okének je už otevřených. 1. 12. 2026 v Prague = 1, od 24. 12. dál = 24. */
export function getUnlockedCount(now = new Date()): number {
  const { year, month, day } = pragueYmd(now);
  if (year < VANOCE_YEAR) return 0;
  if (year > VANOCE_YEAR) return 24;
  if (month < 12) return 0;
  return Math.min(24, Math.max(0, day));
}

/** Parsuje YYYY-MM-DD jako poledne UTC, ať zůstane stejný kalendářní den v Prague. */
export function parsePreviewDate(value: string | undefined | null): Date | null {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
}

export function instagramReelId(url: string): string | null {
  const match = url.match(/instagram\.com\/(?:reel|reels|p)\/([A-Za-z0-9_-]+)/i);
  return match?.[1] ?? null;
}
