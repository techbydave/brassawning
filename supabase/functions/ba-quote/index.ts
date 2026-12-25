// Supabase Edge Function: ba-quote  (public)
// The quote form on brassawning.com posts here. The request is saved to ba_quotes (only dashboard
// admins can read it; the dashboard shows it live under Leads) and an email goes straight to info@ and
// dave@brassawning.com, with Reply-To set to the customer so a reply goes right back to them.
// The Resend key is the one saved in dashboard Settings (ba_keys), the same key the Mail page uses,
// with the RESEND_API_KEY project secret as a fallback. Keys never leave the server.
// Spam guards: allowed origins only, a hidden honeypot field, a minimum time on the page, and limits
// per email address and per hour.
const ORIGINS = ["https://brassawning.com", "https://www.brassawning.com", "https://techbydave.github.io"];
const TO = ["info@brassawning.com", "dave@brassawning.com"];
const FROM = "Brass Awning website <info@brassawning.com>";
const clip = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : "");
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

Deno.serve(async (req) => {
  const origin = req.headers.get("origin") ?? "";
  const h = { "Access-Control-Allow-Origin": ORIGINS.includes(origin) ? origin : ORIGINS[0], "Access-Control-Allow-Headers": "content-type", "Access-Control-Allow-Methods": "POST, OPTIONS", Vary: "Origin", "Content-Type": "application/json" };
  const out = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: h });
  if (req.method === "OPTIONS") return new Response("ok", { headers: h });
  if (req.method !== "POST" || !ORIGINS.includes(origin)) return out({ error: "Not allowed." }, 403);
  let b: any = {};
  try { b = JSON.parse((await req.text()).slice(0, 8000)); } catch { return out({ error: "Something went wrong. Please email info@brassawning.com." }, 400); }

  // Bots fill the hidden field or submit instantly. Pretend it worked so they learn nothing.
  if (clip(b.website, 200) || Number(b.t) < 2500) return out({ ok: true });

  const row = {
    name: clip(b.name, 120), email: clip(b.email, 200).toLowerCase(), phone: clip(b.phone, 40), business: clip(b.business, 160),
    plan: clip(b.plan, 120), message: clip(b.message, 3000), page: clip(b.page, 300),
  };
  if (!row.name) return out({ error: "Please add your name." }, 422);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(row.email)) return out({ error: "Please add a valid email address." }, 422);
  const digits = row.phone.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) return out({ error: "Please add a phone number with area code." }, 422);

  const url = Deno.env.get("SUPABASE_URL")!, key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const db = (path: string, init: RequestInit = {}) => fetch(`${url}/rest/v1/${path}`, { ...init, headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", ...(init.headers ?? {}) } });

  // Limits: 3 requests per email in 10 minutes, 40 for the whole form per hour.
  const since = (min: number) => new Date(Date.now() - min * 60000).toISOString();
  const count = async (q: string) => { const r = await db(`ba_quotes?select=id&${q}`, { method: "HEAD", headers: { Prefer: "count=exact" } }); return Number((r.headers.get("content-range") ?? "*/0").split("/")[1]) || 0; };
  if ((await count(`email=eq.${encodeURIComponent(row.email)}&created_at=gt.${since(10)}`)) >= 3) return out({ error: "We already have your request. We'll be in touch soon." }, 429);
  if ((await count(`created_at=gt.${since(60)}`)) >= 40) return out({ error: "Too many requests right now. Please email info@brassawning.com." }, 429);

  const ins = await db("ba_quotes", { method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify(row) });
  if (!ins.ok) return out({ error: "We couldn't save your request. Please email info@brassawning.com." }, 500);
  const [saved] = await ins.json();

  // Tell Dave right away, with the Resend key from dashboard Settings.
  let rk = "";
  try { const k = await db("ba_keys?select=value&name=eq.resend"); if (k.ok) rk = (await k.json())?.[0]?.value ?? ""; } catch { /* fall back below */ }
  rk ||= Deno.env.get("RESEND_API_KEY") ?? "";
  if (rk) {
    const line = (k: string, v: string) => v ? `<tr><td style="padding:6px 14px 6px 0;color:#6b7486;vertical-align:top">${k}</td><td style="padding:6px 0;color:#0a1124">${esc(v).replace(/\n/g, "<br>")}</td></tr>` : "";
    const tel = digits.length === 10 ? `+1${digits}` : `+${digits}`;
    const html = `<div style="font:15px/1.5 Inter,Arial,sans-serif;color:#0a1124;max-width:560px"><p style="font-size:18px;font-weight:600;margin:0 0 12px">New quote request</p><table style="border-collapse:collapse">${line("Name", row.name)}${line("Business", row.business)}${line("Plan", row.plan)}${line("Email", row.email)}${line("Phone", row.phone)}${line("Message", row.message)}${line("Page", row.page)}</table><p style="margin:18px 0 0"><a href="tel:${tel}" style="background:#0a1124;color:#fff;padding:10px 16px;border-radius:999px;text-decoration:none">Call ${esc(row.name.split(" ")[0])}</a> &nbsp; Reply to this email to answer them directly.</p><p style="color:#8a93a4;font-size:12px;margin-top:18px">Also saved in your dashboard under Calls &amp; leads.</p></div>`;
    const text = `New quote request\n\nName: ${row.name}\nBusiness: ${row.business}\nPlan: ${row.plan}\nEmail: ${row.email}\nPhone: ${row.phone}\n\n${row.message}\n\nPage: ${row.page}`;
    const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${rk}`, "Content-Type": "application/json", "Idempotency-Key": `quote/${saved.id}` }, body: JSON.stringify({ from: FROM, to: TO, reply_to: row.email, subject: `New quote request: ${row.business || row.name}`, html, text }) });
    if (r.ok) await db(`ba_quotes?id=eq.${saved.id}`, { method: "PATCH", body: JSON.stringify({ notified: true }) });
    else console.error("resend", r.status, await r.text());
  }
  return out({ ok: true });
});
