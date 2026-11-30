import { NextResponse } from "next/server";

// Contact form → Discord channel, via a channel webhook.
// The webhook URL is a secret: it lives only in the server env (DISCORD_CONTACT_WEBHOOK),
// never in the browser bundle. Set it in .env.local locally and in your host's env settings.

const LIMITS = { name: 80, email: 120, message: 2000 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// small per-IP rate limit (best effort: resets when the server restarts)
const hits = new Map<string, number[]>();
const WINDOW = 10 * 60 * 1000;
const MAX_PER_WINDOW = 3;

function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

const clean = (s: string, max: number) => s.replace(/\r/g, "").trim().slice(0, max);

export async function POST(req: Request) {
  const webhook = process.env.DISCORD_CONTACT_WEBHOOK;
  if (!webhook || !/^https:\/\/(?:canary\.|ptb\.)?discord(?:app)?\.com\/api\/webhooks\//.test(webhook)) {
    return NextResponse.json({ error: "The contact form isn't set up yet. Please email me instead." }, { status: 503 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // honeypot: real people never see or fill this field
  if (typeof body.company === "string" && body.company.trim()) {
    return NextResponse.json({ ok: true });
  }

  const name = clean(String(body.name ?? ""), LIMITS.name);
  const email = clean(String(body.email ?? ""), LIMITS.email);
  const message = clean(String(body.message ?? ""), LIMITS.message);

  if (!name || !message || !EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Please add your name, a valid email and a message." }, { status: 400 });
  }

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";
  if (limited(ip)) {
    return NextResponse.json({ error: "Too many messages. Please try again in a few minutes." }, { status: 429 });
  }

  const res = await fetch(webhook, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username: "Portfolio contact",
      allowed_mentions: { parse: [] }, // never ping @everyone / roles / users
      embeds: [
        {
          title: "New message from your portfolio",
          color: 0xff8a3d,
          description: message,
          fields: [
            { name: "Name", value: name, inline: true },
            { name: "Email", value: email, inline: true },
          ],
          timestamp: new Date().toISOString(),
        },
      ],
    }),
  }).catch(() => null);

  if (!res || !res.ok) {
    return NextResponse.json({ error: "Couldn't send right now. Please email me instead." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
