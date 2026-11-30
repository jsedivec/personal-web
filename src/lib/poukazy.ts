export const POUKAZ_VALUES = [2000, 1500, 1000] as const;

export type PoukazValue = (typeof POUKAZ_VALUES)[number];

export function isPoukazValue(value: unknown): value is PoukazValue {
  return typeof value === "number" && (POUKAZ_VALUES as readonly number[]).includes(value);
}

export function formatPoukazValue(value: PoukazValue) {
  return `${value.toLocaleString("cs-CZ")} Kč`;
}

export const POUKAZ_PREVIEWS: { value: PoukazValue; src: string; alt: string }[] = [
  {
    value: 2000,
    src: "/images/poukazy/2000.webp",
    alt: "Dárkový poukaz na 2 000 Kč",
  },
  {
    value: 1500,
    src: "/images/poukazy/1500.webp",
    alt: "Dárkový poukaz na 1 500 Kč",
  },
  {
    value: 1000,
    src: "/images/poukazy/1000.webp",
    alt: "Dárkový poukaz na 1 000 Kč",
  },
];
