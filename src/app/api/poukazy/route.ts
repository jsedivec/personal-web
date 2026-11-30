import { Resend } from "resend";
import { NextResponse } from "next/server";
import {
  formatPoukazValue,
  isPoukazValue,
  type PoukazValue,
} from "@/lib/poukazy";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 5;
const recentRequests = new Map<string, number[]>();

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function getClientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

function isRateLimited(ip: string) {
  const now = Date.now();
  const recent = (recentRequests.get(ip) ?? []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS) {
    recentRequests.set(ip, recent);
    return true;
  }
  recent.push(now);
  recentRequests.set(ip, recent);
  return false;
}

function parseOptionalText(value: unknown, maxLength: number) {
  if (value == null) return "";
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (trimmed.length > maxLength) return null;
  return trimmed;
}

export async function POST(request: Request) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "E-mailová služba není nakonfigurovaná." },
      { status: 500 },
    );
  }

  if (isRateLimited(getClientIp(request))) {
    return NextResponse.json(
      { error: "Příliš mnoho pokusů. Zkuste to prosím za chvíli." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Neplatný požadavek." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Neplatný požadavek." }, { status: 400 });
  }

  const data = body as Record<string, unknown>;

  // Honeypot: bots fill this, humans leave it empty
  if (typeof data.website === "string" && data.website.trim() !== "") {
    return NextResponse.json({ ok: true });
  }

  const rawValue =
    typeof data.value === "string" ? Number(data.value) : data.value;
  if (!isPoukazValue(rawValue)) {
    return NextResponse.json({ error: "Vyberte hodnotu poukazu." }, { status: 400 });
  }
  const value: PoukazValue = rawValue;

  if (typeof data.email !== "string") {
    return NextResponse.json({ error: "Vyplňte e-mail." }, { status: 400 });
  }

  const email = data.email.trim();
  const name = parseOptionalText(data.name, 120);
  const recipient = parseOptionalText(data.recipient, 120);
  const note = parseOptionalText(data.note, 2000);

  if (name == null || recipient == null || note == null) {
    return NextResponse.json({ error: "Některé pole je příliš dlouhé." }, { status: 400 });
  }

  if (!email) {
    return NextResponse.json({ error: "Vyplňte e-mail." }, { status: 400 });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) {
    return NextResponse.json({ error: "Neplatný e-mail." }, { status: 400 });
  }

  const to = process.env.POUKAZY_TO_EMAIL ?? "jiri.sedivec@seznam.cz";
  const from =
    process.env.RESEND_FROM_EMAIL ?? "Jirka Šedivec <kontakt@nalekci.cz>";
  const formattedValue = formatPoukazValue(value);
  const resend = new Resend(apiKey);

  const detailLines = [
    `Hodnota: ${formattedValue}`,
    `E-mail kupujícího: ${email}`,
    `Jméno kupujícího: ${name || "neuvedeno"}`,
    `Poukaz je pro: ${recipient || "neuvedeno"}`,
    "",
    note ? `Poznámka:\n${note}` : "Poznámka: neuvedena",
  ];

  const { error } = await resend.emails.send(
    {
      from,
      to: [to],
      replyTo: email,
      subject: `Objednávka poukazu ${formattedValue}`,
      text: detailLines.join("\n"),
      html: `
        <p><strong>Hodnota:</strong> ${escapeHtml(formattedValue)}</p>
        <p><strong>E-mail kupujícího:</strong> ${escapeHtml(email)}</p>
        <p><strong>Jméno kupujícího:</strong> ${escapeHtml(name || "neuvedeno")}</p>
        <p><strong>Poukaz je pro:</strong> ${escapeHtml(recipient || "neuvedeno")}</p>
        ${
          note
            ? `<p><strong>Poznámka:</strong></p><p style="white-space:pre-wrap">${escapeHtml(note)}</p>`
            : "<p><strong>Poznámka:</strong> neuvedena</p>"
        }
      `,
    },
    { idempotencyKey: `poukaz/${Date.now()}-${crypto.randomUUID()}` },
  );

  if (error) {
    console.error("Resend error (poukaz notification):", error.message);
    return NextResponse.json(
      { error: "Odeslání se nepovedlo. Zkuste to prosím znovu." },
      { status: 502 },
    );
  }

  const confirm = await resend.emails.send(
    {
      from,
      to: [email],
      subject: `Díky za objednávku poukazu ${formattedValue}`,
      text: [
        "Díky za objednávku dárkového poukazu na pohybové lekce Pohyb Plzeň.",
        "",
        `Hodnota: ${formattedValue}`,
        recipient ? `Poukaz je pro: ${recipient}` : null,
        "",
        "Na tenhle e-mail vám pošlu fakturu. Po zaplacení dostanete samotný poukaz e-mailem jako PDF.",
        "",
        "Jirka Šedivec",
        "jirisedivec.cz",
      ]
        .filter((line) => line !== null)
        .join("\n"),
      html: `
        <p>Díky za objednávku dárkového poukazu na pohybové lekce Pohyb Plzeň.</p>
        <p><strong>Hodnota:</strong> ${escapeHtml(formattedValue)}</p>
        ${
          recipient
            ? `<p><strong>Poukaz je pro:</strong> ${escapeHtml(recipient)}</p>`
            : ""
        }
        <p>Na tenhle e-mail vám pošlu fakturu. Po zaplacení dostanete samotný poukaz e-mailem jako PDF.</p>
        <p>Jirka Šedivec<br>jirisedivec.cz</p>
      `,
    },
    { idempotencyKey: `poukaz-confirm/${Date.now()}-${crypto.randomUUID()}` },
  );

  if (confirm.error) {
    console.error("Resend error (poukaz confirmation):", confirm.error.message);
  }

  return NextResponse.json({ ok: true });
}
