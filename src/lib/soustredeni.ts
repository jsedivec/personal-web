export type ExerciseId = "schulte" | "mrizka";

export type ExerciseSize = {
  /** Hodnota ukládaná do rekordů a do tlačítka (Schulte: strana, mřížka: počet polí). */
  value: number;
  /** Text na tlačítku. */
  label: string;
  /** Popis pro čtečky obrazovky. */
  ariaLabel: string;
  cells: number;
  /** Sloupce a řádky na telefonu. */
  cols: number;
  rows: number;
  /** Sloupce a řádky od šířky tabletu výš. */
  colsWide: number;
  rowsWide: number;
};

export type Exercise = {
  id: ExerciseId;
  name: string;
  defaultSize: number;
  sizes: ExerciseSize[];
  /** Text čísla na políčku, index začíná od nuly. */
  cellLabel: (index: number, cells: number) => string;
  /** Kolik znaků má nejdelší popisek (pro velikost písma). */
  labelLength: (cells: number) => number;
  /** Pokyn před startem, bez doplňovaných nul. */
  readyPrompt: (cells: number) => string;
};

const schulteSizes: ExerciseSize[] = [3, 4, 5, 6, 7].map((n) => ({
  value: n,
  label: `${n}×${n}`,
  ariaLabel: `${n} krát ${n} polí`,
  cells: n * n,
  cols: n,
  rows: n,
  colsWide: n,
  rowsWide: n,
}));

const mrizkaSizes: ExerciseSize[] = [
  { value: 10, cols: 5, rows: 2, colsWide: 5, rowsWide: 2 },
  { value: 25, cols: 5, rows: 5, colsWide: 5, rowsWide: 5 },
  { value: 50, cols: 5, rows: 10, colsWide: 10, rowsWide: 5 },
  { value: 100, cols: 10, rows: 10, colsWide: 10, rowsWide: 10 },
].map((s) => ({
  ...s,
  label: String(s.value),
  ariaLabel: `${s.value} polí`,
  cells: s.value,
}));

export const EXERCISES: Record<ExerciseId, Exercise> = {
  schulte: {
    id: "schulte",
    name: "Schulteho tabulka",
    defaultSize: 5,
    sizes: schulteSizes,
    cellLabel: (index) => String(index + 1),
    labelLength: (cells) => String(cells).length,
    readyPrompt: (cells) => `Najdi čísla od 1 do ${cells} popořadě.`,
  },
  mrizka: {
    id: "mrizka",
    name: "Koncentrační tabulka",
    defaultSize: 25,
    sizes: mrizkaSizes,
    cellLabel: (index, cells) => String(index).padStart(String(cells - 1).length, "0"),
    labelLength: (cells) => String(cells - 1).length,
    readyPrompt: (cells) => `Najdi ${cells} čísel od 0 do ${cells - 1} popořadě.`,
  },
};

export function orderedCells(count: number): number[] {
  return Array.from({ length: count }, (_, i) => i);
}

/** Fisher Yates. Volat jen z obsluhy události, ne při renderu. */
export function shuffledCells(count: number): number[] {
  const cells = orderedCells(count);
  for (let i = cells.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cells[i], cells[j]] = [cells[j], cells[i]];
  }
  return cells;
}

/** 12,3 s nebo 1:05,3 */
export function formatTime(ms: number): string {
  const tenths = Math.floor(ms / 100);
  const minutes = Math.floor(tenths / 600);
  const rest = (tenths - minutes * 600) / 10;
  const seconds = rest.toFixed(1).replace(".", ",");
  if (minutes === 0) return `${seconds} s`;
  return `${minutes}:${rest < 10 ? "0" : ""}${seconds}`;
}

export function errorsLabel(count: number): string {
  if (count === 0) return "Bez chyby";
  if (count === 1) return "1 chyba";
  if (count >= 2 && count <= 4) return `${count} chyby`;
  return `${count} chyb`;
}

export function printHeading(name: string, sizeLabel: string, cells: number, kind: ExerciseId): string {
  if (kind === "mrizka") return `${name} · ${cells} čísel`;
  return `${name} · ${sizeLabel}`;
}

export const MAX_PRINT_SHEETS = 20;

export type PrintGrid = {
  cols: number;
  rows: number;
};

/** Rozložení, které na A4 dá největší políčka. */
export function printShape(size: ExerciseSize, tablesPerPage: 1 | 2): PrintGrid {
  const unique: PrintGrid[] = [];
  for (const candidate of [
    { cols: size.cols, rows: size.rows },
    { cols: size.colsWide, rows: size.rowsWide },
  ]) {
    if (!unique.some((item) => item.cols === candidate.cols && item.rows === candidate.rows)) {
      unique.push(candidate);
    }
  }

  const availW = 186;
  const availH = tablesPerPage === 1 ? 248 : 118;
  let best = unique[0];
  let bestCell = 0;
  for (const candidate of unique) {
    const cell = Math.min(availW / candidate.cols, availH / candidate.rows);
    if (cell > bestCell) {
      best = candidate;
      bestCell = cell;
    }
  }
  return best;
}

/** Nově zamíchané tabulky pro zadaný počet listů. Volat jen z obsluhy události. */
export function makePrintSheets(sheetCount: number, tablesPerPage: 1 | 2, cells: number): number[][][] {
  const sheets = Math.min(MAX_PRINT_SHEETS, Math.max(1, Math.round(sheetCount)));
  return Array.from({ length: sheets }, () =>
    Array.from({ length: tablesPerPage }, () => shuffledCells(cells)),
  );
}
