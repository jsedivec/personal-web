"use client";

import { useState } from "react";
import VanoceDayModal from "./VanoceDayModal";
import {
  INSTAGRAM_PROFILE_URL,
  VANOCE_DAYS,
  type VanoceDay,
} from "@/data/vanoce";

type VanoceCalendarProps = {
  initialUnlockedCount: number;
};

function dayLabel(day: number): string {
  return `${day}. 12.`;
}

export default function VanoceCalendar({ initialUnlockedCount }: VanoceCalendarProps) {
  const unlockedCount = initialUnlockedCount;
  const [openDay, setOpenDay] = useState<number | null>(null);
  const selected = VANOCE_DAYS.find((item) => item.day === openDay) ?? null;
  const selectedUnlocked = selected ? selected.day <= unlockedCount : false;

  return (
    <section className="pb-20 sm:pb-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
          {VANOCE_DAYS.map((item) => (
            <Door
              key={item.day}
              item={item}
              unlocked={item.day <= unlockedCount}
              selected={openDay === item.day}
              onSelect={() => setOpenDay(item.day)}
            />
          ))}
        </div>
      </div>
      {selected && selectedUnlocked ? (
        <VanoceDayModal item={selected} onClose={() => setOpenDay(null)} />
      ) : null}
    </section>
  );
}

function Door({
  item,
  unlocked,
  selected,
  onSelect,
}: {
  item: VanoceDay;
  unlocked: boolean;
  selected: boolean;
  onSelect: () => void;
}) {
  const className = [
    "flex min-h-[8.5rem] flex-col items-start justify-between rounded-sm border px-3 py-3 text-left transition-colors sm:min-h-[9.5rem] sm:px-4 sm:py-4",
    unlocked
      ? selected
        ? "border-ember bg-ember-soft"
        : "border-gold/60 bg-paper hover:border-ember/50"
      : "border-foreground/10 bg-sand/60 text-foreground/70",
  ].join(" ");

  if (unlocked) {
    return (
      <button type="button" onClick={onSelect} className={className} aria-pressed={selected}>
        <DoorBody item={item} unlocked />
      </button>
    );
  }

  return (
    <a href={INSTAGRAM_PROFILE_URL} target="_blank" rel="noopener noreferrer" className={className}>
      <DoorBody item={item} unlocked={false} />
    </a>
  );
}

function DoorBody({ item, unlocked }: { item: VanoceDay; unlocked: boolean }) {
  return (
    <>
      <span className="font-display text-3xl leading-none text-ember sm:text-4xl">{item.day}</span>
      <span className="mt-3 block">
        {unlocked ? (
          <>
            <span className="block text-sm font-medium text-foreground">{item.title}</span>
            {item.challenge ? (
              <span className="mt-1 block text-xs tracking-wide text-ember/80 uppercase">Výzva</span>
            ) : null}
          </>
        ) : (
          <span className="block text-sm text-foreground/60">Otevře se {dayLabel(item.day)}</span>
        )}
      </span>
    </>
  );
}
