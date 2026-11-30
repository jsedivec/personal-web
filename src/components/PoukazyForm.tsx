"use client";

import { useState } from "react";
import Image from "next/image";
import {
  POUKAZ_PREVIEWS,
  formatPoukazValue,
  type PoukazValue,
} from "@/lib/poukazy";

type Status = "idle" | "loading" | "success" | "error";

type FormState = {
  value: PoukazValue | null;
  email: string;
  name: string;
  recipient: string;
  note: string;
  website: string;
};

const EMPTY_FORM: FormState = {
  value: null,
  email: "",
  name: "",
  recipient: "",
  note: "",
  website: "",
};

export default function PoukazyForm() {
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.value == null) {
      setStatus("error");
      setErrorMessage("Vyberte hodnotu poukazu.");
      return;
    }

    setStatus("loading");
    setErrorMessage("");

    try {
      const res = await fetch("/api/poukazy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          value: form.value,
          email: form.email,
          name: form.name,
          recipient: form.recipient,
          note: form.note,
          website: form.website,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as { error?: string };

      if (!res.ok) {
        setStatus("error");
        setErrorMessage(data.error ?? "Odeslání se nepovedlo.");
        return;
      }

      setStatus("success");
      setForm(EMPTY_FORM);
    } catch {
      setStatus("error");
      setErrorMessage("Odeslání se nepovedlo. Zkontrolujte připojení.");
    }
  };

  if (status === "success") {
    return (
      <div className="space-y-4 py-8">
        <p className="font-display text-2xl text-foreground">Díky za objednávku.</p>
        <p className="max-w-md text-foreground/70">
          Na e-mail vám pošlu fakturu. Po zaplacení dostanete samotný poukaz,
          buď jako PDF, nebo i vytištěný, když budete chtít.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="pt-2 text-teal underline-offset-4 hover:underline"
        >
          Objednat další poukaz
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="relative space-y-8">
      <fieldset>
        <legend className="mb-4 text-sm text-foreground/60">Hodnota poukazu</legend>
        <div className="grid gap-4 sm:grid-cols-3">
          {POUKAZ_PREVIEWS.map((preview) => {
            const selected = form.value === preview.value;
            return (
              <label
                key={preview.value}
                className={`group cursor-pointer overflow-hidden rounded-2xl border bg-sand/40 transition-colors ${
                  selected
                    ? "border-ember/60 ring-2 ring-ember/30"
                    : "border-foreground/10 hover:border-ember/35"
                }`}
              >
                <input
                  type="radio"
                  name="value"
                  value={preview.value}
                  checked={selected}
                  onChange={() => setForm({ ...form, value: preview.value })}
                  className="sr-only"
                  required
                />
                <Image
                  src={preview.src}
                  alt={preview.alt}
                  width={1600}
                  height={1128}
                  className="aspect-[210/148] w-full object-cover"
                  priority
                />
                <p
                  className={`px-3 py-3 text-center font-display text-lg ${
                    selected ? "text-ember" : "text-foreground"
                  }`}
                >
                  {formatPoukazValue(preview.value)}
                </p>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div>
        <label htmlFor="poukaz-email" className="mb-2 block text-sm text-foreground/60">
          E-mail
        </label>
        <input
          type="email"
          id="poukaz-email"
          name="email"
          required
          autoComplete="email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="w-full border-b border-foreground/20 bg-transparent py-3 transition-colors outline-none focus:border-teal"
          placeholder="vas@email.cz"
        />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="poukaz-name" className="mb-2 block text-sm text-foreground/60">
            Vaše jméno <span className="text-foreground/40">(nepovinné)</span>
          </label>
          <input
            type="text"
            id="poukaz-name"
            name="name"
            autoComplete="name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full border-b border-foreground/20 bg-transparent py-3 transition-colors outline-none focus:border-teal"
            placeholder="Vaše jméno"
          />
        </div>
        <div>
          <label
            htmlFor="poukaz-recipient"
            className="mb-2 block text-sm text-foreground/60"
          >
            Pro koho je poukaz <span className="text-foreground/40">(nepovinné)</span>
          </label>
          <input
            type="text"
            id="poukaz-recipient"
            name="recipient"
            value={form.recipient}
            onChange={(e) => setForm({ ...form, recipient: e.target.value })}
            className="w-full border-b border-foreground/20 bg-transparent py-3 transition-colors outline-none focus:border-teal"
            placeholder="Jméno obdarovaného"
          />
        </div>
      </div>

      <div>
        <label htmlFor="poukaz-note" className="mb-2 block text-sm text-foreground/60">
          Poznámka <span className="text-foreground/40">(nepovinná)</span>
        </label>
        <textarea
          id="poukaz-note"
          name="note"
          rows={4}
          value={form.note}
          onChange={(e) => setForm({ ...form, note: e.target.value })}
          className="w-full resize-none border-b border-foreground/20 bg-transparent py-3 transition-colors outline-none focus:border-teal"
          placeholder="Třeba vzkaz nebo jestli chcete poukaz vytisknout"
        />
      </div>

      <div className="absolute left-[-9999px] h-0 w-0 overflow-hidden" aria-hidden>
        <label htmlFor="poukaz-website">Website</label>
        <input
          type="text"
          id="poukaz-website"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={form.website}
          onChange={(e) => setForm({ ...form, website: e.target.value })}
        />
      </div>

      <button
        type="submit"
        disabled={status === "loading"}
        className="group inline-flex items-center gap-2 pt-2 text-lg text-foreground disabled:opacity-50"
      >
        {status === "loading" ? "Odesílám…" : "Chci poukaz"}
        <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
      </button>

      {status === "error" && (
        <p className="text-sm text-red-700" role="alert">
          {errorMessage}
        </p>
      )}

      <p className="text-sm text-foreground/45">
        Pošlu vám fakturu e-mailem. Až ji zaplatíte, dostanete poukaz.
      </p>
    </form>
  );
}
