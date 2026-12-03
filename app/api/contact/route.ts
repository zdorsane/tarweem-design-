import { NextResponse } from "next/server";
import { validateContact } from "@/lib/contact-schema";
import { site } from "@/lib/content";

export const runtime = "nodejs";

const MIN_FILL_MS = 3000; // humans take longer than this to fill the form
const RATE_LIMIT = { windowMs: 10 * 60 * 1000, max: 5 };
// Best-effort, per-instance limiter. Use a shared store (e.g. Upstash) for multi-instance deployments.
const hits = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < RATE_LIMIT.windowMs);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > RATE_LIMIT.max;
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: real visitors never see or fill this field. Silently accept bots.
  if (typeof body.website === "string" && body.website.length > 0) {
    return NextResponse.json({ ok: true });
  }

  const startedAt = Number(body.startedAt);
  if (!Number.isFinite(startedAt) || Date.now() - startedAt < MIN_FILL_MS) {
    return NextResponse.json({ error: "That was a little quick — please try submitting again." }, { status: 400 });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) {
    return NextResponse.json({ error: "Too many messages. Please try again in a few minutes." }, { status: 429 });
  }

  const { data, errors } = validateContact(body);
  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ error: "Please check the highlighted fields.", fields: errors }, { status: 422 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!apiKey || !to || !from) {
    // Never pretend the message was sent.
    const fallback = site.contact.email ? ` Please email us directly at ${site.contact.email}.` : "";
    return NextResponse.json({ error: `Our contact form is not available right now.${fallback}` }, { status: 503 });
  }

  const html = `
    <h2>New enquiry from ${escapeHtml(site.name)} website</h2>
    <p><strong>Name:</strong> ${escapeHtml(data.name)}</p>
    <p><strong>Email:</strong> ${escapeHtml(data.email)}</p>
    <p><strong>Subject:</strong> ${escapeHtml(data.subject)}</p>
    <p><strong>Message:</strong></p>
    <p style="white-space:pre-wrap">${escapeHtml(data.message)}</p>`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: to.split(",").map((s) => s.trim()),
        reply_to: data.email,
        subject: `[Website] ${data.subject}`,
        html,
        text: `Name: ${data.name}\nEmail: ${data.email}\nSubject: ${data.subject}\n\n${data.message}`,
      }),
    });
    if (!res.ok) {
      console.error("Contact form: email provider error", res.status, await res.text());
      return NextResponse.json({ error: "We couldn't send your message. Please try again shortly." }, { status: 502 });
    }
  } catch (err) {
    console.error("Contact form: network error", err);
    return NextResponse.json({ error: "We couldn't send your message. Please try again shortly." }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
