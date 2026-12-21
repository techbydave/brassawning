// Supabase Edge Function: ba-track  (public)
// brassawning.com sends one small beacon per page view. No cookies, no IP stored:
// just the page, where the visitor came from, the device type and a random per-tab id.
const ORIGINS = ["https://brassawning.com", "https://www.brassawning.com", "https://techbydave.github.io"];
const clip = (v: unknown, n: number) => (typeof v === "string" ? v.slice(0, n) : null);

Deno.serve(async (req) => {
  const origin = req.headers.get("origin") ?? "";
  const h = { "Access-Control-Allow-Origin": ORIGINS.includes(origin) ? origin : ORIGINS[0], "Access-Control-Allow-Headers": "content-type", "Access-Control-Allow-Methods": "POST, OPTIONS", Vary: "Origin" };
  if (req.method === "OPTIONS") return new Response("ok", { headers: h });
  if (req.method !== "POST" || !ORIGINS.includes(origin)) return new Response("no", { status: 403, headers: h });
  let b: any = {};
  try { b = JSON.parse((await req.text()).slice(0, 4000)); } catch { return new Response("bad", { status: 400, headers: h }); }
  const ua = req.headers.get("user-agent") ?? "";
  if (/bot|crawl|spider|preview|headless|lighthouse/i.test(ua)) return new Response(null, { status: 204, headers: h });
  const row = {
    path: clip(b.path, 300), referrer: clip(b.ref, 300), session_id: clip(b.sid, 40), utm: clip(b.utm, 200),
    device: /Mobi|Android|iPhone/i.test(ua) ? "mobile" : /iPad|Tablet/i.test(ua) ? "tablet" : "desktop",
    country: req.headers.get("cf-ipcountry") ?? req.headers.get("x-country") ?? null,
  };
  const url = Deno.env.get("SUPABASE_URL")!, key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  await fetch(`${url}/rest/v1/ba_visits`, { method: "POST", headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify(row) });
  return new Response(null, { status: 204, headers: h });
});
