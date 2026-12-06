"use client";

import { useEffect, type RefObject } from "react";

type ReakceStageProps = {
  /** Text vlevo nahoře, plní se z herní smyčky. */
  statusRef?: RefObject<HTMLSpanElement | null>;
  status?: string;
  zoneRef: RefObject<HTMLDivElement | null>;
  zoneLabel: string;
  onPress?: (event: React.PointerEvent<HTMLDivElement>) => void;
  onCancel: () => void;
  children: React.ReactNode;
};

/**
 * Celoobrazovková klidná plocha pro reakční úlohy. Zamkne posun stránky,
 * dá fokus na plochu a Escape úlohu zruší.
 */
export default function ReakceStage({
  statusRef,
  status,
  zoneRef,
  zoneLabel,
  onPress,
  onCancel,
  children,
}: ReakceStageProps) {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("focus-locked");
    zoneRef.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      root.classList.remove("focus-locked");
      window.removeEventListener("keydown", onKey);
    };
  }, [zoneRef, onCancel]);

  return (
    <div className="reakce-stage">
      <div className="flex items-center justify-between gap-3 pb-3">
        <span
          ref={statusRef}
          className="font-display text-2xl tabular-nums text-foreground sm:text-3xl"
        >
          {status}
        </span>
        <button
          type="button"
          onClick={onCancel}
          onPointerDown={(event) => event.stopPropagation()}
          className="min-h-11 rounded-sm border border-foreground/25 px-4 text-sm font-medium text-foreground transition-colors hover:border-ember/60 hover:text-ember"
        >
          Zrušit
        </button>
      </div>
      <div
        ref={zoneRef}
        role="button"
        tabIndex={0}
        aria-label={zoneLabel}
        onPointerDown={onPress}
        className="reakce-zone"
      >
        {children}
      </div>
    </div>
  );
}
