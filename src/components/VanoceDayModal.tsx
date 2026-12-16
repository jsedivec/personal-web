"use client";

import { useEffect, useId, useRef } from "react";
import InstagramEmbed from "./InstagramEmbed";
import { type VanoceDay } from "@/data/vanoce";

type VanoceDayModalProps = {
  item: VanoceDay;
  onClose: () => void;
};

function dayLabel(day: number): string {
  return `${day}. 12.`;
}

export default function VanoceDayModal({ item, onClose }: VanoceDayModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const hasReel = item.reelUrl.trim().length > 0;

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose, item.day]);

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-6">
      <div
        className="absolute inset-0 bg-foreground/45"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-10 flex max-h-[92svh] w-full max-w-3xl flex-col overflow-hidden rounded-t-xl bg-paper shadow-[0_-8px_40px_rgba(28,25,21,0.18)] sm:rounded-sm sm:shadow-[0_16px_50px_rgba(28,25,21,0.2)]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-foreground/10 px-5 py-4 sm:px-6">
          <div className="min-w-0 pr-2">
            <p className="text-sm text-ember">
              Den {item.day} · {dayLabel(item.day)}
            </p>
            <h2
              id={titleId}
              className="mt-1 font-display text-2xl leading-tight text-foreground sm:text-3xl"
            >
              {item.title}
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Zavřít"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-sm text-foreground/70 transition-colors hover:bg-sand hover:text-foreground"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-5 sm:px-6 sm:py-6">
          <div
            className={
              hasReel
                ? "grid gap-6 sm:gap-8 lg:grid-cols-[minmax(0,1fr)_328px] lg:items-start"
                : "max-w-xl"
            }
          >
            {hasReel ? (
              <div className="order-1 justify-self-center lg:order-2 lg:justify-self-end">
                <InstagramEmbed url={item.reelUrl} title={item.title} />
              </div>
            ) : null}

            <div className={hasReel ? "order-2 lg:order-1" : undefined}>
              {item.challenge ? (
                <p className="text-sm tracking-wide text-ember uppercase">Výzva · zkus to se mnou</p>
              ) : null}
              {item.exercise.split(/\n\s*\n/).map((paragraph, index) => (
                <p
                  key={index}
                  className={`text-base leading-relaxed text-foreground/75 sm:text-lg${index > 0 ? " mt-4" : ""}`}
                >
                  {paragraph}
                </p>
              ))}
              {item.purpose.split(/\n\s*\n/).map((paragraph, index) => (
                <p
                  key={index}
                  className={`text-sm leading-relaxed text-foreground/60${index > 0 ? " mt-3" : " mt-4"}`}
                >
                  {paragraph}
                </p>
              ))}
              {hasReel ? (
                <p className="mt-6 text-sm">
                  <a
                    href={item.reelUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-ember underline decoration-ember/30 underline-offset-4 hover:decoration-ember"
                  >
                    Otevřít na Instagramu
                  </a>
                </p>
              ) : (
                <p className="mt-6 text-sm text-foreground/70">Video k tomuto dni ještě doplňuju.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
