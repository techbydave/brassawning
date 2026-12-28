// Supabase Edge Function: ba-files  (dashboard.brassawning.com mail attachments)
// Gives a signed-in dashboard admin a short-lived download link for one email attachment.
// Same rules as the main "ba" function: only public.is_admin() users, and the Resend key never reaches the browser.

const ORIGINS = (Deno.env.get("BA_ORIGINS") ??
  "https://dashboard.brassawning.com,https://techbydave.github.io,http://localhost:8765").split(",").map((s) => s.trim());
const SB = Deno.env.get("SUPABASE_URL")!, ANON = Deno.env.get("SUPABASE_ANON_KEY")!, SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const RESEND = "https://api.resend.com";
const ID = /^[A-Za-z0-9._-]{4,128}$/;

const cors = (req: Request) => {
  const o = req.headers.get("origin") ?? "";
  return { "Access-Control-Allow-Origin": ORIGINS.includes(o) ? o : ORIGINS[0], "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS", Vary: "Origin" };
};
const json = (b: unknown, s: number, h: Record<string, string>) => new Response(JSON.stringify(b), { status: s, headers: { ...h, "Content-Type": "application/json" } });

async function resendKey() {
  const r = await fetch(`${SB}/rest/v1/ba_keys?select=value&name=eq.resend`, { headers: { apikey: SERVICE, Authorization: `Bearer ${SERVICE}` } });
  if (r.ok) { const rows = await r.json(); if (rows[0]?.value) return rows[0].value as string; }
  return Deno.env.get("RESEND_API_KEY") ?? "";
}

async function get(path: string, k: string) {
  const r = await fetch(RESEND + path, { headers: { Authorization: `Bearer ${k}` } });
  const t = await r.text(); let d: any = null; try { d = t ? JSON.parse(t) : null; } catch { d = null; }
  return { ok: r.ok, status: r.status, d };
}

Deno.serve(async (req) => {
  const h = cors(req);
  if (req.method === "OPTIONS") return new Response("ok", { headers: h });
  if (req.method !== "POST") return json({ error: "Use POST." }, 405, h);
  const check = await fetch(`${SB}/rest/v1/rpc/is_admin`, { method: "POST", headers: { apikey: ANON, Authorization: req.headers.get("authorization") ?? "", "Content-Type": "application/json" }, body: "{}" });
  if (!check.ok || (await check.json()) !== true) return json({ error: "Not allowed. Sign in first." }, 403, h);
  let p: any; try { p = await req.json(); } catch { return json({ error: "Bad request." }, 400, h); }
  const email = String(p.email ?? ""), id = String(p.id ?? "");
  if (!ID.test(email) || !ID.test(id)) return json({ error: "Missing email or attachment." }, 400, h);
  const k = await resendKey();
  if (!k) return json({ error: "Mail isn't connected yet. Add your Resend key in Settings." }, 503, h);
  // Received mail lives under /emails/receiving, mail the inbox sent under /emails.
  let r = await get(`/emails/receiving/${encodeURIComponent(email)}/attachments/${encodeURIComponent(id)}`, k);
  if (!r.ok || !r.d?.download_url) r = await get(`/emails/${encodeURIComponent(email)}/attachments/${encodeURIComponent(id)}`, k);
  if (!r.ok || !r.d?.download_url) return json({ error: r.status === 401 ? "Resend refused the key (it needs full access)." : "Resend didn't return a download link for that file." }, 502, h);
  return json({ url: r.d.download_url, filename: r.d.filename, content_type: r.d.content_type, size: r.d.size, expires_at: r.d.expires_at }, 200, h);
});
