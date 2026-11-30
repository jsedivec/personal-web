"use client";

import { useState } from "react";
import InstagramEmbed from "./InstagramEmbed";
import {
  INSTAGRAM_PROFILE_URL,
  VANOCE_DAYS,
  VANOCE_WEEKS,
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
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const effectiveSelected = selectedDay ?? (unlockedCount > 0 ? unlockedCount : null);

  const selected = VANOCE_DAYS.find((item) => item.day === effectiveSelected) ?? null;
  const selectedUnlocked = selected ? selected.day <= unlockedCount : false;

  return (
    <section className="pb-20 sm:pb-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        {VANOCE_WEEKS.map((week) => {
          const days = VANOCE_DAYS.filter((item) => item.day >= week.start && item.day <= week.end);
          return (
            <div key={week.start} className="mt-12 first:mt-0 sm:mt-16">
              <h2 className="font-display text-lg text-foreground sm:text-xl">{week.heading}</h2>
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
                {days.map((item) => (
                  <Door
                    key={item.day}
                    item={item}
                    unlocked={item.day <= unlockedCount}
                    selected={effectiveSelected === item.day}
                    onSelect={() => setSelectedDay(item.day)}
                  />
                ))}
              </div>
            </div>
          );
        })}

        <div id="oknenko" className="mt-14 scroll-mt-28 sm:mt-20">
          {selected && selectedUnlocked ? (
            <UnlockedDetail item={selected} />
          ) : selected ? (
            <LockedDetail item={selected} />
          ) : (
            <p className="max-w-xl text-foreground/70">
              První okénko se otevře 1. 12. Do té doby můžeš sledovat{" "}
              <a
                href={INSTAGRAM_PROFILE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-ember underline decoration-ember/30 underline-offset-4 hover:decoration-ember"
              >
                @jirka_sedivec
              </a>
              .
            </p>
          )}
        </div>
      </div>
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

function UnlockedDetail({ item }: { item: VanoceDay }) {
  const hasReel = item.reelUrl.trim().length > 0;

  return (
    <article className="grid gap-8 border-t border-gold/50 pt-10 lg:grid-cols-[minmax(0,1fr)_328px] lg:items-start lg:gap-12">
      <div>
        <p className="text-sm text-ember">Den {item.day} · {dayLabel(item.day)}</p>
        <h2 className="mt-2 font-display text-3xl text-foreground sm:text-4xl lg:text-5xl">{item.title}</h2>
        {item.challenge ? (
          <p className="mt-3 text-sm tracking-wide text-ember uppercase">Výzva · zkus to se mnou</p>
        ) : null}
        <p className="mt-5 max-w-xl text-base leading-relaxed text-foreground/75 sm:text-lg">
          {item.exercise}
        </p>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-foreground/60">{item.purpose}</p>
        {!hasReel ? (
          <p className="mt-6 text-sm text-foreground/70">
            Video ještě doplňuju. Zatím ho hledej na{" "}
            <a
              href={INSTAGRAM_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-ember underline decoration-ember/30 underline-offset-4 hover:decoration-ember"
            >
              Instagramu @jirka_sedivec
            </a>
            .
          </p>
        ) : (
          <p className="mt-6 text-sm">
            <a
              href={item.reelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-ember underline decoration-ember/30 underline-offset-4 hover:decoration-ember"
            >
              Otevřít Reel na Instagramu
            </a>
          </p>
        )}
      </div>
      <div className="justify-self-center lg:justify-self-end">
        {hasReel ? (
          <InstagramEmbed url={item.reelUrl} title={item.title} />
        ) : (
          <a
            href={INSTAGRAM_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex aspect-[9/16] w-full max-w-[280px] flex-col items-center justify-center rounded-sm border border-gold/60 bg-sand px-6 text-center"
          >
            <span className="font-display text-5xl text-ember">{item.day}</span>
            <span className="mt-3 text-sm text-foreground/70">Sledovat na Instagramu</span>
          </a>
        )}
      </div>
    </article>
  );
}

function LockedDetail({ item }: { item: VanoceDay }) {
  return (
    <div className="border-t border-foreground/10 pt-10">
      <p className="font-display text-2xl text-foreground">Den {item.day} se otevře {dayLabel(item.day)}</p>
      <p className="mt-3 max-w-xl text-foreground/70">
        Do té doby můžeš sledovat nová videa na{" "}
        <a
          href={INSTAGRAM_PROFILE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-ember underline decoration-ember/30 underline-offset-4 hover:decoration-ember"
        >
          Instagramu @jirka_sedivec
        </a>
        .
      </p>
    </div>
  );
}
