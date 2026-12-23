// Supabase Edge Function: ba  (powers dashboard.brassawning.com)
// One door for everything the dashboard does on the server: mail (Resend), AI (free providers: Gemini, Groq, NVIDIA, OpenRouter), importing a business from its listing links,
// posting (Zernio, Brass Awning workspace), GitHub (new site repos, video renders) and the key store.
// Only signed-in dashboard admins (public.is_admin()) get in. Keys stay here; the browser never sees them.

const ORIGINS = (Deno.env.get("BA_ORIGINS") ??
  "https://dashboard.brassawning.com,https://techbydave.github.io,http://localhost:8765").split(",").map((s) => s.trim());
const SB = Deno.env.get("SUPABASE_URL")!, ANON = Deno.env.get("SUPABASE_ANON_KEY")!, SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ZERNIO = "https://zernio.com/api/v1", RESEND = "https://api.resend.com", GH = "https://api.github.com";
const RENDER_REPO = "techbydave/brassawning";
const KEY_NAMES = ["gemini", "groq", "nvidia", "openrouter", "google_places", "serpapi", "pexels", "unsplash", "zernio", "github", "resend", "elevenlabs"];

class Bad extends Error { constructor(msg: string, public status = 400) { super(msg); } }
const cors = (req: Request) => {
  const o = req.headers.get("origin") ?? "";
  return { "Access-Control-Allow-Origin": ORIGINS.includes(o) ? o : ORIGINS[0], "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS", Vary: "Origin" };
};
const json = (b: unknown, s: number, h: Record<string, string>) => new Response(JSON.stringify(b), { status: s, headers: { ...h, "Content-Type": "application/json" } });
const rest = (path: string, init: RequestInit = {}) => fetch(`${SB}/rest/v1/${path}`, { ...init, headers: { apikey: SERVICE, Authorization: `Bearer ${SERVICE}`, "Content-Type": "application/json", ...(init.headers ?? {}) } });

// ---------- keys: Settings first, then project secrets ----------
const ENV: Record<string, string[]> = { gemini: ["GEMINI_API_KEY"], groq: ["GROQ_API_KEY"], nvidia: ["NVIDIA_API_KEY"], openrouter: ["OPENROUTER_API_KEY"], google_places: ["GOOGLE_PLACES_API_KEY"], serpapi: ["SERPAPI_KEY"], pexels: ["PEXELS_API_KEY"], unsplash: ["UNSPLASH_ACCESS_KEY"], zernio: ["BA_ZERNIO_API_KEY"], github: ["BA_GITHUB_TOKEN"], resend: ["RESEND_API_KEY"], elevenlabs: ["ELEVENLABS_API_KEY"] };
let keyCache: Record<string, string> | null = null;
async function key(name: string) {
  if (!keyCache) {
    keyCache = {};
    const r = await rest("ba_keys?select=name,value");
    if (r.ok) for (const k of await r.json()) keyCache[k.name] = k.value;
  }
  if (keyCache[name]) return keyCache[name];
  for (const e of ENV[name] ?? []) { const v = Deno.env.get(e); if (v) return v; }
  return "";
}
async function need(name: string, what: string) {
  const k = await key(name);
  if (!k) throw new Bad(`${what} isn't connected yet. Add your ${name} key in Settings.`, 503);
  return k;
}

// ---------- Resend ----------
async function resend(method: string, path: string, payload?: unknown, idem?: string) {
  const k = await need("resend", "Mail");
  const headers: Record<string, string> = { Authorization: `Bearer ${k}` };
  if (payload !== undefined) headers["Content-Type"] = "application/json";
  if (idem) headers["Idempotency-Key"] = idem;
  let r: Response;
  for (let i = 0; ; i++) {
    r = await fetch(RESEND + path, { method, headers, body: payload === undefined ? undefined : JSON.stringify(payload) });
    if (r.status !== 429 || i >= 3 || !(method === "GET" || method === "PATCH" || idem)) break;
    await r.body?.cancel(); await new Promise((res) => setTimeout(res, 800 + i * 400));
  }
  const t = await r.text(); let d: any = null; try { d = t ? JSON.parse(t) : null; } catch { d = { message: t }; }
  if (!r.ok) throw new Bad(r.status === 401 ? "Resend refused the key (it needs full access)." : (d?.message || `Resend error ${r.status}`), 502);
  return d;
}
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const textToHtml = (t: string) => `<div style="font-family:Inter,Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#0a1124">${t.replace(/\r\n/g, "\n").split(/\n{2,}/).map((p) => `<p style="margin:0 0 14px">${esc(p).replace(/\n/g, "<br>")}</p>`).join("")}</div>`;
const ID = /^[A-Za-z0-9._%@-]{4,254}$/;
const sid = (v: unknown, n: string) => { if (typeof v !== "string" || !ID.test(v)) throw new Bad(`Missing ${n}.`); return encodeURIComponent(v); };
const emails = (v: unknown, req: boolean) => {
  const l = (Array.isArray(v) ? v : String(v ?? "").split(/[,;\n]/)).map((s) => String(s).trim()).filter(Boolean);
  if (req && !l.length) throw new Bad("Add at least one address.");
  if (l.some((a) => !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(a))) throw new Bad("One of the addresses doesn't look right.");
  return l.slice(0, 20);
};

async function mail(p: any) {
  switch (p.op) {
    case "inboxes": return { inboxes: (await resend("GET", "/inboxes?limit=100"))?.data ?? [] };
    case "threads": {
      const q = new URLSearchParams({ folders: ["inbox", "archive", "spam", "sent", "trash"].includes(p.folder) ? p.folder : "inbox", limit: "40" });
      if (p.after) q.set("after", String(p.after).slice(0, 64));
      const r = await resend("GET", `/inboxes/${sid(p.inbox, "inbox")}/threads?${q}`);
      return { threads: r?.data ?? [], has_more: !!r?.has_more };
    }
    case "thread": {
      const base = `/inboxes/${sid(p.inbox, "inbox")}/threads/${sid(p.thread, "thread")}`;
      const list = await resend("GET", `${base}/emails?limit=100`);
      const out = [];
      for (const e of (list?.data ?? []).slice(-30)) out.push(await resend("GET", `${base}/emails/${encodeURIComponent(e.id)}`));
      return { emails: out };
    }
    case "update": {
      const patch: any = {}; if (typeof p.read === "boolean") patch.read = p.read; if (["inbox", "archive", "spam", "trash"].includes(p.folder)) patch.folder = p.folder;
      await resend("PATCH", `/inboxes/${sid(p.inbox, "inbox")}/threads/${sid(p.thread, "thread")}`, patch); return { ok: true };
    }
    case "reply": {
      const text = String(p.text ?? "").slice(0, 100000); if (!text.trim()) throw new Bad("Write a message first.");
      const r = await resend("POST", `/inboxes/${sid(p.inbox, "inbox")}/threads/${sid(p.thread, "thread")}/emails/${sid(p.email, "email")}/reply`, { text, html: p.html || textToHtml(text) }, p.idem);
      return { ok: true, id: r?.id };
    }
    case "send": {
      const to = emails(p.to, true), subject = String(p.subject ?? "").replace(/[\r\n]+/g, " ").trim().slice(0, 900), text = String(p.text ?? "");
      if (!subject) throw new Bad("Add a subject."); if (!text.trim()) throw new Bad("Write a message first.");
      const inbox = sid(p.inbox, "inbox");
      const draft = await resend("POST", `/inboxes/${inbox}/drafts`, { to, subject, text, html: p.html || textToHtml(text) }, p.idem ? `${p.idem}/d` : undefined);
      const sent = await resend("POST", `/inboxes/${inbox}/drafts/${encodeURIComponent(draft.id)}/send`, {}, p.idem ? `${p.idem}/s` : undefined);
      return { ok: true, id: sent?.id };
    }
  }
  throw new Bad("Unknown mail action.");
}

// ---------- AI: free providers only, tried in order until one answers ----------
// Gemini (Google AI Studio free tier), Groq (free plan), NVIDIA build (free endpoint), OpenRouter (:free models).
type Msg = { system: string; prompt: string; max: number; json: boolean };
const PROVIDERS = ["gemini", "groq", "nvidia", "openrouter"] as const;
async function oaiChat(url: string, k: string, models: string[], m: Msg, extra: (model: string) => Record<string, unknown> = () => ({}), signal?: AbortSignal) {
  let last = "";
  for (const model of models) {
    if (signal?.aborted) break;
    let r: Response;
    try {
      r = await fetch(url, {
        method: "POST", signal: AbortSignal.any([signal ?? AbortSignal.timeout(100000), AbortSignal.timeout(models.length > 1 ? 60000 : 100000)]),
        headers: { Authorization: `Bearer ${k}`, "Content-Type": "application/json", "HTTP-Referer": "https://dashboard.brassawning.com", "X-Title": "Brass Awning" },
        body: JSON.stringify({ model, max_tokens: m.max, temperature: 0.7, messages: [...(m.system ? [{ role: "system", content: m.system }] : []), { role: "user", content: m.prompt }], ...(m.json ? { response_format: { type: "json_object" } } : {}), ...extra(model) }),
      });
    } catch (e) { last = e instanceof Error && /timed? ?out|abort/i.test(e.message + e.name) ? "too slow" : String(e); continue; }
    if (r.ok) {
      const d = await r.json(); const text = String(d.choices?.[0]?.message?.content ?? "").replace(/<think>[\s\S]*?<\/think>\s*/g, "");
      if (text.trim()) return text; last = "empty answer"; continue;
    }
    last = `${r.status} ${(await r.text()).slice(0, 160)}`;
    if (r.status === 401 || r.status === 403) break; // bad key: no point trying the next model
  }
  throw new Error(last);
}
// Gemini: if the newest Flash is overloaded (503) or rate-limited (429), drop to the lighter and older Flash models.
const GEMINI_MODELS = ["gemini-flash-latest", "gemini-flash-lite-latest", "gemini-2.5-flash", "gemini-2.5-flash-lite"];
// NVIDIA's free catalogue changes; ask it which chat models this account can use and keep the list for this server's life.
let nvCache: string[] | null = null;
async function nvidiaModels(k: string) {
  if (nvCache) return nvCache;
  const pref = [/nemotron.*lightning/i, /nemotron.*super/i, /llama-3\.3-70b-instruct/i, /gpt-oss-120b/i, /qwen3.*(235b|80b)/i, /deepseek-v3/i, /nemotron.*ultra/i, /llama-3\.1-70b-instruct/i, /mistral-large/i];
  let ids: string[] = [];
  try { const r = await fetch("https://integrate.api.nvidia.com/v1/models", { headers: { Authorization: `Bearer ${k}` }, signal: AbortSignal.timeout(8000) }); if (r.ok) ids = ((await r.json()).data ?? []).map((x: any) => String(x.id)); } catch { /* use the defaults */ }
  const pick: string[] = [];
  for (const p of pref) for (const id of ids) if (p.test(id) && !/embed|reward|guard|safety|vision|-vl|retriev|parse|code/i.test(id) && !pick.includes(id)) pick.push(id);
  nvCache = pick.length ? pick.slice(0, 4) : ["meta/llama-3.3-70b-instruct", "nvidia/llama-3.3-nemotron-super-49b-v1.5", "openai/gpt-oss-120b"];
  return nvCache;
}
async function callProvider(name: string, k: string, m: Msg, signal: AbortSignal) {
  if (name === "gemini") {
    let last = "";
    for (const model of GEMINI_MODELS) {
      if (signal.aborted) break;
      let r: Response;
      try {
        r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
          method: "POST", signal: AbortSignal.any([signal, AbortSignal.timeout(60000)]), headers: { "x-goog-api-key": k, "Content-Type": "application/json" },
          body: JSON.stringify({ systemInstruction: { parts: [{ text: m.system }] }, contents: [{ role: "user", parts: [{ text: m.prompt }] }], generationConfig: { maxOutputTokens: m.max, temperature: 0.7, ...(m.json ? { responseMimeType: "application/json" } : {}) } }),
        });
      } catch { last = "too slow"; continue; }
      if (r.ok) {
        const d = await r.json();
        const text = (d.candidates?.[0]?.content?.parts ?? []).filter((x: any) => !x.thought).map((x: any) => x.text ?? "").join("");
        if (text.trim()) return text; last = "empty answer"; continue;
      }
      last = `${r.status} ${(await r.text()).slice(0, 160)}`;
      if (![429, 500, 503, 404].includes(r.status)) break; // bad key or bad request: other models won't help
    }
    throw new Error(last);
  }
  if (name === "groq") return oaiChat("https://api.groq.com/openai/v1/chat/completions", k, ["openai/gpt-oss-120b", "llama-3.3-70b-versatile"], m, () => ({}), signal);
  if (name === "nvidia") {
    const models = await nvidiaModels(k);
    try { return await oaiChat("https://integrate.api.nvidia.com/v1/chat/completions", k, models, { ...m, max: Math.min(m.max, 16384) }, (id) => /nemotron/i.test(id) ? { chat_template_kwargs: { enable_thinking: false } } : {}, signal); }
    catch (e) { nvCache = null; throw e; } // look the list up again next time
  }
  // Named fast free models first; "openrouter/free" (which picks any free model, sometimes a slow one) last.
  return oaiChat("https://openrouter.ai/api/v1/chat/completions", k, ["nvidia/nemotron-3.5-lightning:free", "google/gemma-4-31b-it:free", "openrouter/free"], m, () => ({}), signal);
}
// Short, plain reasons for the error message.
const why = (e: unknown) => {
  const t = e instanceof Error ? e.message : String(e);
  if (/too slow|timed? ?out|abort/i.test(t)) return "too slow to answer";
  if (/^503|overload|high demand|UNAVAILABLE/i.test(t)) return "busy right now";
  if (/^429|quota|rate/i.test(t)) return "hit its free limit for now";
  if (/^40[13]/.test(t)) return "refused the key (check it in Settings)";
  if (/^404/.test(t)) return "model not available on your account";
  return t.slice(0, 120);
};
const LABEL: Record<string, string> = { gemini: "Gemini", groq: "Groq", nvidia: "NVIDIA", openrouter: "OpenRouter" };
async function aiText(p: any) {
  const m: Msg = { system: String(p.system ?? "").slice(0, 40000), prompt: String(p.prompt ?? "").slice(0, 80000), max: Math.min(Math.max(Number(p.max) || 4000, 200), 16000), json: !!p.json };
  if (!m.prompt.trim()) throw new Bad("Write a prompt first.");
  const want = PROVIDERS.includes(p.engine) ? [p.engine, ...PROVIDERS.filter((x) => x !== p.engine)] : [...PROVIDERS];
  const errors: string[] = []; const t0 = Date.now();
  for (const name of want) {
    const k = await key(name); if (!k) continue;
    const left = 140000 - (Date.now() - t0); if (left < 15000) break;
    try {
      const text = await callProvider(name, k, m, AbortSignal.timeout(Math.min(left - 5000, 70000)));
      if (text.trim()) return { text, engine: name };
      errors.push(`${LABEL[name]}: empty answer`);
    } catch (e) { errors.push(`${LABEL[name]} ${why(e)}`); }
  }
  if (!errors.length) throw new Bad("No AI key yet. Add a free Gemini, Groq, NVIDIA or OpenRouter key in Settings.", 503);
  throw new Bad(`The free AI services didn't answer: ${errors.join(", ")}. Try again in a minute.`, 502);
}
// Kept for older screens: returns the whole answer at once.
async function aiStream(p: any, h: Record<string, string>) {
  const r = await aiText(p);
  return new Response(r.text, { headers: { ...h, "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-AI-Engine": r.engine, "Access-Control-Expose-Headers": "X-AI-Engine" } });
}

// ---------- import a business from its own listing links ----------
// Uber Eats publishes schema.org Restaurant data (name, address, phone, hours, rating, full menu with prices)
// plus a catalog with item photos. Other pages: schema.org data, Open Graph, embedded app data, then AI on the page text.
// Google Maps links: the place name and position come from the link; details from Google Places (key) or the free lookups.
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const unesc = (s: string) => s.replace(/\\u0022/g, '"').replace(/\\u0026/g, "&").replace(/\\u003C/g, "<").replace(/\\u003E/g, ">").replace(/\\u002F/g, "/");
const clean = (s: unknown) => String(s ?? "").replace(/\s+/g, " ").trim();
// only fetch public web addresses (never this server's own network)
const isPublic = (u: string) => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) && !/^(localhost|0\.|127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|\[|metadata)/i.test(x.hostname) && x.hostname.includes("."); } catch { return false; } };
function ldBlocks(html: string) {
  const out: any[] = [];
  for (const m of html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try { const j = JSON.parse(m[1]); (Array.isArray(j) ? j : j["@graph"] ?? [j]).forEach((x: any) => out.push(x)); } catch { /* skip broken block */ }
  }
  return out;
}
function hoursFromLd(spec: any): string[] {
  const by: Record<string, string[]> = {};
  for (const s of Array.isArray(spec) ? spec : spec ? [spec] : []) {
    const days = (Array.isArray(s.dayOfWeek) ? s.dayOfWeek : [s.dayOfWeek]).map((d: string) => String(d ?? "").split("/").pop());
    const t = (x: string) => { const [h, mi] = String(x ?? "").split(":").map(Number); if (Number.isNaN(h)) return x; const ap = h >= 12 ? "pm" : "am"; const hh = h % 12 || 12; return `${hh}${mi ? ":" + String(mi).padStart(2, "0") : ""}${ap}`; };
    for (const d of days) if (d) { const v = `${t(s.opens)}–${t(s.closes)}`; if (!(by[d] ??= []).includes(v)) by[d].push(v); }
  }
  return DAYS.filter((d) => by[d]).map((d) => `${d}: ${by[d].join(", ")}`);
}
const phoneFmt = (p: string) => { const d = p.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, ""); return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : p; };
function addrText(a: any) { if (!a) return ""; if (typeof a === "string") return a; return [a.streetAddress, a.addressLocality, a.addressRegion, a.postalCode].filter(Boolean).join(", "); }
function fromLd(blocks: any[]) {
  const biz = blocks.find((b) => /Restaurant|FoodEstablishment|LocalBusiness|Store|Bakery|Cafe|BarOrPub|HairSalon|BeautySalon/i.test(String(b["@type"]))) ?? {};
  const menu: any[] = [];
  const hm = biz.hasMenu ?? blocks.find((b) => b["@type"] === "Menu");
  for (const sec of (hm?.hasMenuSection ?? [])) {
    const items = (sec.hasMenuItem ?? []).map((i: any) => ({ name: clean(i.name), desc: clean(i.description), price: i.offers?.price != null ? String(i.offers.price) : "", image: Array.isArray(i.image) ? i.image[0] : i.image ?? "" })).filter((i: any) => i.name);
    if (items.length) menu.push({ section: clean(sec.name) || "Menu", items });
  }
  // "Featured"/"Popular" sections repeat dishes from the real sections
  const real = menu.filter((m) => !/featured|popular|picked for you|most liked/i.test(m.section));
  if (real.length) menu.splice(0, menu.length, ...real);
  return {
    name: clean(biz.name), cuisine: clean(Array.isArray(biz.servesCuisine) ? biz.servesCuisine.join(", ") : biz.servesCuisine), priceRange: clean(biz.priceRange),
    address: addrText(biz.address), city: clean(biz.address?.addressLocality), phone: phoneFmt(clean(biz.telephone)), hours: hoursFromLd(biz.openingHoursSpecification),
    rating: biz.aggregateRating?.ratingValue ?? null, reviews: biz.aggregateRating?.reviewCount ?? null,
    photos: (Array.isArray(biz.image) ? biz.image : biz.image ? [biz.image] : []).filter((x: unknown) => typeof x === "string"), menu,
    geo: biz.geo?.latitude ? { lat: biz.geo.latitude, lng: biz.geo.longitude } : null,
  };
}
function uberPhotos(html: string) {
  const s = unesc(html), map: Record<string, { image: string; desc: string; price: string }> = {};
  for (const m of s.matchAll(/\{"uuid":"[^"]+","imageUrl":"(https:[^"]*)","title":"([^"]+)"(?:,"itemDescription":"((?:[^"\\]|\\.)*)")?(?:,"price":(\d+))?/g)) {
    const k = clean(m[2]).toLowerCase(); if (!map[k]) map[k] = { image: m[1], desc: clean(m[3] ?? ""), price: m[4] ? (Number(m[4]) / 100).toFixed(2) : "" };
  }
  return map;
}
function ogData(html: string) {
  const meta = (p: string) => html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${p}["'][^>]+content=["']([^"']+)`, "i"))?.[1] ?? html.match(new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${p}["']`, "i"))?.[1] ?? "";
  return { title: clean(meta("og:title") || html.match(/<title[^>]*>([^<]*)/i)?.[1]), image: meta("og:image"), desc: clean(meta("og:description") || meta("description")) };
}
function pageText(html: string) {
  return html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<noscript[\s\S]*?<\/noscript>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
}
async function fetchPage(url: string) {
  const r = await fetch(url, { redirect: "follow", headers: { "User-Agent": UA, Accept: "text/html,application/xhtml+xml", "Accept-Language": "en-CA,en;q=0.9" }, signal: AbortSignal.timeout(25000) });
  return { status: r.status, url: r.url, html: r.ok ? await r.text() : "" };
}
async function rehost(urls: string[], folder: string) {
  // copy listing photos into our own storage so the new site doesn't depend on the delivery app's links
  const out: Record<string, string> = {};
  await Promise.all(urls.filter(isPublic).slice(0, 30).map(async (u, i) => {
    try {
      const r = await fetch(u, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(15000) });
      const type = r.headers.get("content-type") ?? ""; if (!r.ok || !type.startsWith("image/")) return;
      const path = `imports/${folder}/${i + 1}.${type.includes("png") ? "png" : type.includes("webp") ? "webp" : "jpg"}`;
      const up = await fetch(`${SB}/storage/v1/object/ba-media/${path}`, { method: "POST", headers: { apikey: SERVICE, Authorization: `Bearer ${SERVICE}`, "Content-Type": type, "x-upsert": "true" }, body: await r.arrayBuffer() });
      if (up.ok) out[u] = `${SB}/storage/v1/object/public/ba-media/${path}`;
    } catch { /* skip this photo */ }
  }));
  return out;
}
async function googlePlace(url: string) {
  let final = url;
  try { const r = await fetch(url, { redirect: "follow", headers: { "User-Agent": UA }, signal: AbortSignal.timeout(15000) }); final = r.url || url; await r.body?.cancel(); } catch { /* use the link as given */ }
  const name = decodeURIComponent((final.match(/\/maps\/place\/([^/@?]+)/)?.[1] ?? final.match(/[?&]q=([^&]+)/)?.[1] ?? "").replace(/\+/g, " "));
  const at = final.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) ?? final.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
  const geo = at ? { lat: Number(at[1]), lng: Number(at[2]) } : null;
  const k = await key("google_places");
  if (!k) {
    // No Places key: look the business up with Google Search through the free Gemini key instead.
    if (!name) return { source: "google", note: "Couldn't read this Google link. Paste the full google.com/maps link." };
    const reasons: string[] = [];
    const found = await freeLookup(name, final, geo, reasons).catch((e) => { reasons.push(String(e)); return null; });
    if (found) return found;
    return { source: "google", name, geo, note: `Took the name from the Google link, but couldn't find the rest for free (${reasons.join("; ") || "no match"}). Add a free SerpApi key in Settings to read Google's own listing, or type the details in.` };
  }
  if (!name) return { source: "google", note: "Couldn't find the business name in that Google link. Paste the full google.com/maps/place/… link." };
  const r = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST", signal: AbortSignal.timeout(15000),
    headers: { "Content-Type": "application/json", "X-Goog-Api-Key": k, "X-Goog-FieldMask": "places.displayName,places.formattedAddress,places.nationalPhoneNumber,places.regularOpeningHours.weekdayDescriptions,places.rating,places.userRatingCount,places.websiteUri,places.googleMapsUri,places.primaryTypeDisplayName,places.location,places.addressComponents" },
    body: JSON.stringify({ textQuery: name, maxResultCount: 1, ...(geo ? { locationBias: { circle: { center: { latitude: geo.lat, longitude: geo.lng }, radius: 400 } } } : {}) }),
  });
  if (!r.ok) throw new Bad(`Google Places: ${(await r.text()).slice(0, 200)}`, 502);
  const pl = (await r.json()).places?.[0];
  if (!pl) return { source: "google", name, geo, note: "Google didn't find that place." };
  const city = (pl.addressComponents ?? []).find((c: any) => (c.types ?? []).includes("locality"))?.longText ?? "";
  return { source: "google", name: pl.displayName?.text ?? name, cuisine: pl.primaryTypeDisplayName?.text ?? "", address: pl.formattedAddress ?? "", city, phone: pl.nationalPhoneNumber ?? "",
    hours: pl.regularOpeningHours?.weekdayDescriptions ?? [], rating: pl.rating ?? null, reviews: pl.userRatingCount ?? null, website: pl.websiteUri ?? "", maps: pl.googleMapsUri ?? url,
    geo: pl.location ? { lat: pl.location.latitude, lng: pl.location.longitude } : geo };
}
// Finds a business's public Google listing details with Gemini + Google Search grounding (free tier). Only
// accepted when the answer is grounded in search results; anything not found comes back empty, never guessed.
async function groundedLookup(name: string, url: string, geo: { lat: number; lng: number } | null, why: string[] = []) {
  const k = await key("gemini"); if (!k) { why.push("Gemini: no key"); return null; }
  const prompt = `Look up this exact business with Google Search: "${name}"${geo ? ` (near latitude ${geo.lat}, longitude ${geo.lng})` : ""}. Its Google link: ${url}
Return ONLY one JSON object:
{"name":"","category":"what the business is, like Barbershop or Jamaican restaurant","address":"full street address","city":"","phone":"","website":"their own website, not a directory","hours":["Monday: 9am–7pm","Tuesday: …","…","Sunday: Closed"],"rating":null,"reviews":null,"services":[{"section":"","name":"","price":"number only","duration":""}],"instagram":"","booking":"their online booking page if they have one"}
Rules: only facts shown in the search results for this exact business and location. Services and prices only from their own website, booking page or Google listing. Use "" or [] or null for anything you did not find. Never guess or fill in typical prices or hours.`;
  const t0 = Date.now();
  // Only the Gemini 2.5 models: their Google Search grounding is free (500 a day on the free tier).
  // Grounding on Gemini 3 and newer is paid only, so those are never used here.
  for (const model of ["gemini-2.5-flash", "gemini-2.5-flash-lite"]) {
    const left = 55000 - (Date.now() - t0); if (left < 12000) break;
    let r: Response;
    try {
      r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: "POST", signal: AbortSignal.timeout(Math.min(left, 45000)), headers: { "x-goog-api-key": k, "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }], tools: [{ google_search: {} }], generationConfig: { temperature: 0.1, maxOutputTokens: 3000 } }) });
    } catch { why.push(`${model}: too slow`); continue; }
    if (!r.ok) { const t = (await r.text()).slice(0, 300); why.push(`${model}: ${r.status === 429 ? (/limit: 0|free_tier/i.test(t) ? "Google Search isn't in your key's free tier" : "free limit reached for today") : `error ${r.status}`}`); console.log("grounding", model, r.status, t); if ([429, 500, 503, 404].includes(r.status)) continue; return null; }
    const d = await r.json(), c = d.candidates?.[0];
    if (!(c?.groundingMetadata?.groundingChunks?.length)) { why.push(`${model}: no search results`); continue; } // not backed by search results: don't trust it
    const text = (c.content?.parts ?? []).filter((x: any) => !x.thought).map((x: any) => x.text ?? "").join("");
    let j: any; try { j = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)); } catch { continue; }
    const str = (v: unknown) => clean(typeof v === "string" ? v : "");
    const hours = (Array.isArray(j.hours) ? j.hours : []).map(str).filter((h: string) => /^(mon|tue|wed|thu|fri|sat|sun)/i.test(h)).slice(0, 7);
    const svc = (Array.isArray(j.services) ? j.services : []).filter((x: any) => x && str(x.name)).slice(0, 80);
    const sections: Record<string, any[]> = {};
    for (const x of svc) { const sec = str(x.section) || "Services"; (sections[sec] ??= []).push({ name: str(x.name), price: String(x.price ?? "").replace(/[^0-9.]/g, ""), duration: str(x.duration), desc: "" }); }
    const num = (v: unknown) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? n : null; };
    const links: Record<string, string> = {};
    const http = (v: unknown) => /^https?:\/\//.test(str(v)) ? str(v) : "";
    if (http(j.instagram)) links.instagram = http(j.instagram); else if (/^@?[A-Za-z0-9._]{2,30}$/.test(str(j.instagram))) links.instagram = `https://instagram.com/${str(j.instagram).replace(/^@/, "")}`;
    if (http(j.booking)) links.booking = http(j.booking);
    if (http(j.website)) links.website = http(j.website);
    const menu = Object.entries(sections).map(([section, items]) => ({ section, items }));
    return { source: "google", name: str(j.name) || name, cuisine: str(j.category), address: str(j.address), city: str(j.city), phone: phoneFmt(str(j.phone)),
      hours, rating: num(j.rating), reviews: num(j.reviews), website: links.website ?? "", maps: url, geo, menu, photos: [], links,
      counts: { items: menu.reduce((n, sct) => n + sct.items.length, 0), photos: 0 },
      note: "Found with Google Search through your free Gemini key. Check the details before you publish." };
  }
  return null;
}
// OpenStreetMap (free, no key): address, phone, hours, website and Instagram when the business is mapped there.
const OSM_DAY: Record<string, number> = { Mo: 0, Tu: 1, We: 2, Th: 3, Fr: 4, Sa: 5, Su: 6 };
function osmHours(oh: string): string[] {
  const by: string[][] = DAYS.map(() => []); const closed = new Set<number>();
  const t = (x: string) => { const [h, m] = x.split(":").map(Number); if (Number.isNaN(h)) return x; const ap = h >= 12 && h < 24 ? "pm" : "am"; return `${h % 12 || 12}${m ? ":" + String(m).padStart(2, "0") : ""}${ap}`; };
  for (const rule of oh.split(";").map((x) => x.trim()).filter(Boolean)) {
    const m = rule.match(/^((?:Mo|Tu|We|Th|Fr|Sa|Su)(?:\s*[-,]\s*(?:Mo|Tu|We|Th|Fr|Sa|Su))*)\s+(.+)$/); if (!m) { if (/^\d/.test(rule)) for (let i = 0; i < 7; i++) by[i] = rule.split(",").map((r) => r.trim().split("-").map(t).join("–")); continue; }
    const days: number[] = [];
    for (const part of m[1].split(",").map((x) => x.trim())) {
      const [a, b] = part.split("-").map((x) => OSM_DAY[x.trim()]);
      if (b === undefined) days.push(a); else for (let i = a; ; i = (i + 1) % 7) { days.push(i); if (i === b) break; }
    }
    if (/^(off|closed)$/i.test(m[2])) days.forEach((d) => closed.add(d));
    else for (const d of days) { by[d] = m[2].split(",").map((r) => r.trim().split("-").map(t).join("–")); closed.delete(d); }
  }
  if (!by.some((x) => x.length)) return [];
  return DAYS.map((d, i) => `${d}: ${by[i].length && !closed.has(i) ? by[i].join(", ") : "Closed"}`);
}
async function osmLookup(name: string, geo: { lat: number; lng: number } | null) {
  const q = new URLSearchParams({ q: name, format: "jsonv2", addressdetails: "1", extratags: "1", limit: "1" });
  if (geo) { q.set("viewbox", `${geo.lng - 0.03},${geo.lat + 0.03},${geo.lng + 0.03},${geo.lat - 0.03}`); q.set("bounded", "1"); }
  const r = await fetch(`https://nominatim.openstreetmap.org/search?${q}`, { headers: { "User-Agent": "BrassAwningDashboard/1.0 (info@brassawning.com)", "Accept-Language": "en-CA" }, signal: AbortSignal.timeout(10000) });
  if (!r.ok) return null;
  const x = (await r.json())?.[0]; if (!x) return null;
  const a = x.address ?? {}, e = x.extratags ?? {};
  const city = a.city ?? a.town ?? a.village ?? a.municipality ?? "";
  const street = [a.house_number, a.road].filter(Boolean).join(" ");
  const KIND: Record<string, string> = { hairdresser: e.hairdresser === "barber" || /barber/i.test(x.name ?? "") ? "Barbershop" : "Hair salon", beauty: "Beauty salon", restaurant: e.cuisine ? `${e.cuisine.split(";")[0].replace(/_/g, " ")} restaurant` : "Restaurant", cafe: "Café", fast_food: "Takeout", dry_cleaning: "Dry cleaning", psychotherapist: "Counselling" };
  const insta = e["contact:instagram"] ?? "";
  return { name: clean(x.name), cuisine: KIND[x.type] ?? "", address: [street, city, a.state, a.postcode].filter(Boolean).join(", "), city,
    phone: phoneFmt(clean(e.phone ?? e["contact:phone"] ?? "")), hours: e.opening_hours ? osmHours(String(e.opening_hours)) : [], website: clean(e.website ?? e["contact:website"] ?? ""),
    instagram: insta ? (/^https?:/.test(insta) ? insta : `https://instagram.com/${insta.replace(/^@/, "")}`) : "", geo: x.lat ? { lat: Number(x.lat), lng: Number(x.lon) } : geo };
}
// SerpApi's Google Maps search (free plan: 250 searches a month, no card): Google's own listing details.
async function serpLookup(name: string, url: string, geo: { lat: number; lng: number } | null, why: string[]) {
  const k = await key("serpapi"); if (!k) return null;
  const q = new URLSearchParams({ engine: "google_maps", type: "search", q: name, hl: "en", api_key: k });
  if (geo) q.set("ll", `@${geo.lat},${geo.lng},15z`);
  const r = await fetch(`https://serpapi.com/search.json?${q}`, { signal: AbortSignal.timeout(30000) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || d.error) { why.push(`SerpApi: ${String(d.error ?? r.status).slice(0, 100)}`); return null; }
  const pl = d.place_results ?? (d.local_results ?? [])[0];
  if (!pl?.title) { why.push("SerpApi: Google Maps had no match"); return null; }
  const oh = pl.operating_hours ?? Object.assign({}, ...(Array.isArray(pl.hours) ? pl.hours : []));
  const hours = DAYS.filter((dname) => oh?.[dname.toLowerCase()]).map((dname) => `${dname}: ${String(oh[dname.toLowerCase()]).replace(/\u202f/g, " ")}`);
  const parts = String(pl.address ?? "").split(",").map((x: string) => x.trim());
  const prov = parts.findIndex((x: string) => /^[A-Z]{2}(\s|$)/.test(x)); // "Toronto, ON M5V 1A1, Canada"
  const city = prov > 0 ? parts[prov - 1] : "";
  return { source: "google", name: clean(pl.title), cuisine: clean(Array.isArray(pl.type) ? pl.type[0] : pl.type), address: clean(pl.address), city, phone: phoneFmt(clean(pl.phone)),
    hours, rating: pl.rating ?? null, reviews: pl.reviews ?? null, website: clean(pl.website), maps: url,
    geo: pl.gps_coordinates ? { lat: pl.gps_coordinates.latitude, lng: pl.gps_coordinates.longitude } : geo, menu: [], photos: [], links: {} };
}
// Free lookup when there's no Google Places key: Gemini 2.5 + Google Search (free tier) and OpenStreetMap side by side,
// then the business's own website for a price list if neither found one.
async function freeLookup(name: string, url: string, geo: { lat: number; lng: number } | null, why: string[] = []) {
  const t0 = Date.now();
  const sp = await serpLookup(name, url, geo, why).catch((e) => { why.push(`SerpApi ${String(e).slice(0, 80)}`); return null; });
  if (sp) return await withWebsitePrices(sp, t0, "Google's listing (SerpApi free plan)");
  const [g, o0] = await Promise.all([groundedLookup(name, url, geo, why).catch(() => null), osmLookup(name, geo).catch(() => null)]);
  if (!o0) why.push("OpenStreetMap: not listed");
  // without map coordinates a name-only OpenStreetMap match could be another shop with the same name elsewhere
  const o = o0 && (geo || !g?.city || !o0.city || o0.city.toLowerCase() === g.city.toLowerCase()) ? o0 : null;
  if (!g && !o) return null;
  const out: any = g ?? { source: "google", name, cuisine: "", address: "", city: "", phone: "", hours: [], rating: null, reviews: null, website: "", maps: url, geo, menu: [], photos: [], links: {} };
  if (o) {
    for (const k of ["cuisine", "address", "city", "phone", "website"]) if (!out[k] && o[k]) out[k] = o[k];
    if (!out.hours?.length && o.hours.length) out.hours = o.hours;
    if (!out.geo && o.geo) out.geo = o.geo;
    if (o.instagram && !out.links.instagram) out.links.instagram = o.instagram;
    if (out.website && !out.links.website) out.links.website = out.website;
  }
  const used = [g && "Google Search (Gemini 2.5)", o && "OpenStreetMap"].filter(Boolean).join(", ");
  return await withWebsitePrices(out, t0, used);
}
// If a lookup found the business's own website but no prices, read the site for a price list.
async function withWebsitePrices(out: any, t0: number, used: string) {
  out.menu ??= []; out.links ??= {};
  if (out.website && !out.links.website) out.links.website = out.website;
  const had = out.menu.length;
  if (!out.menu.length && out.website && isPublic(out.website) && Date.now() - t0 < 70000) {
    try {
      const page = await fetchPage(out.website); const text = page.html ? pageText(page.html).slice(0, 20000) : "";
      if (text.length > 300) {
        const r = await Promise.race([
          aiText({ json: true, max: 3000, system: 'Extract the services or menu with prices from this business website text. Return ONLY JSON {"menu":[{"section":"","items":[{"name":"","desc":"","price":"","duration":""}]}]}. Use only items and prices that appear in the text; never invent. Price as a number string without a currency sign. If there are none, return {"menu":[]}.', prompt: text }),
          new Promise<never>((_, no) => setTimeout(() => no(new Error("slow")), 50000)),
        ]);
        out.menu = (JSON.parse(r.text.slice(r.text.indexOf("{"), r.text.lastIndexOf("}") + 1)).menu ?? []).filter((s: any) => s.items?.length);
      }
    } catch { /* keep what we have */ }
  }
  out.counts = { items: out.menu.reduce((n: number, s: any) => n + s.items.length, 0), photos: 0 };
  out.note = `Found for free with ${used}${out.counts.items && !had ? ", plus prices from their website" : ""}. Check the details before you publish.`;
  return out;
}
async function importLink(p: any) {
  let url: URL; try { url = new URL(String(p.url ?? "").trim()); } catch { throw new Bad("Paste a full link that starts with https://"); }
  if (!isPublic(url.href)) throw new Bad("Paste a full public link that starts with https://");
  const host = url.hostname.replace(/^www\./, "");
  const folder = String(p.folder ?? crypto.randomUUID()).replace(/[^a-z0-9-]/gi, "").slice(0, 40);
  if (/(^|\.)google\.[a-z.]+$|goo\.gl$|g\.page$|share\.google$/.test(host) && /maps|place|goo\.gl|g\.page|share/.test(url.href)) return await googlePlace(url.href);
  const source = host.includes("ubereats") ? "ubereats" : host.includes("doordash") ? "doordash" : host.includes("skipthedishes") ? "skip" : "web";
  const page = await fetchPage(url.href);
  if (!page.html) return { source, note: `${source === "web" ? "That site" : LABEL2[source]} blocked the request (${page.status}). Paste the menu as text instead, or try the restaurant's Uber Eats link.`, links: { [source]: url.href } };
  const ld = fromLd(ldBlocks(page.html)), og = ogData(page.html);
  const out: any = { source, ...ld, name: ld.name || og.title.replace(/\s*[|–-].*$/, ""), links: { [source]: page.url || url.href } };
  if (source === "ubereats") {
    const ph = uberPhotos(page.html);
    for (const sec of out.menu) for (const it of sec.items) { const x = ph[it.name.toLowerCase()]; if (x) { it.image ||= x.image; it.desc ||= x.desc; it.price ||= x.price; } }
    if (!out.menu.length && Object.keys(ph).length) out.menu = [{ section: "Menu", items: Object.entries(ph).map(([n, x]) => ({ name: n, ...x })) }];
  }
  if (!out.photos.length && og.image) out.photos = [og.image];
  if (!out.menu.length) {
    // no structured menu: let the AI read the page text (prices only as written there)
    const text = pageText(page.html).slice(0, 30000);
    if (text.length > 400) {
      try {
        const r = await aiText({ json: true, max: 6000, system: 'Extract the business menu or price list from this page text. Return ONLY JSON {"menu":[{"section":"","items":[{"name":"","desc":"","price":""}]}]}. Use only items and prices that appear in the text; never invent. Price as a number string without a currency sign. If there is no menu, return {"menu":[]}.', prompt: text });
        out.menu = (JSON.parse(r.text.slice(r.text.indexOf("{"), r.text.lastIndexOf("}") + 1)).menu ?? []).filter((s: any) => s.items?.length);
      } catch { /* leave empty */ }
    }
  }
  const imgs = [...new Set([...out.photos, ...out.menu.flatMap((s: any) => s.items.map((i: any) => i.image)).filter(Boolean)])] as string[];
  const moved = await rehost(imgs, folder);
  out.photos = out.photos.map((u: string) => moved[u]).filter(Boolean);
  for (const s of out.menu) for (const i of s.items) i.image = i.image ? moved[i.image] ?? "" : "";
  out.counts = { items: out.menu.reduce((n: number, s: any) => n + s.items.length, 0), photos: Object.keys(moved).length };
  if (!out.counts.items && !out.name) out.note = "Couldn't find business details on that page.";
  return out;
}
const LABEL2: Record<string, string> = { ubereats: "Uber Eats", doordash: "DoorDash", skip: "SkipTheDishes" };

// ---------- photos for posts: Pexels + Unsplash (free keys), copied into our own storage ----------
async function images(p: any) {
  if (p.op === "search") {
    const q = clean(p.query).slice(0, 120); if (!q) throw new Bad("Type what the photo should show.");
    const orientation = ["portrait", "landscape", "square"].includes(p.orientation) ? p.orientation : "portrait";
    const n = Math.min(Math.max(Number(p.n) || 12, 1), 30);
    const [pk, uk] = [await key("pexels"), await key("unsplash")];
    if (!pk && !uk) throw new Bad("Photos aren't connected yet. Add a free Pexels or Unsplash key in Settings.", 503);
    const out: any[] = [], errs: string[] = [];
    await Promise.all([
      pk && (async () => {
        const r = await fetch(`https://api.pexels.com/v1/search?${new URLSearchParams({ query: q, per_page: String(n), orientation })}`, { headers: { Authorization: pk }, signal: AbortSignal.timeout(15000) });
        if (!r.ok) { errs.push(`Pexels ${r.status === 401 ? "refused the key" : r.status}`); return; }
        for (const x of (await r.json()).photos ?? []) out.push({ id: `px-${x.id}`, source: "pexels", url: x.src?.large2x ?? x.src?.original, thumb: x.src?.medium, w: x.width, h: x.height, alt: clean(x.alt), by: clean(x.photographer), link: x.url, color: x.avg_color });
      })(),
      uk && (async () => {
        const r = await fetch(`https://api.unsplash.com/search/photos?${new URLSearchParams({ query: q, per_page: String(n), orientation: orientation === "square" ? "squarish" : orientation, content_filter: "high" })}`, { headers: { Authorization: `Client-ID ${uk}`, "Accept-Version": "v1" }, signal: AbortSignal.timeout(15000) });
        if (!r.ok) { errs.push(`Unsplash ${r.status === 401 ? "refused the key" : r.status}`); return; }
        for (const x of (await r.json()).results ?? []) out.push({ id: `un-${x.id}`, source: "unsplash", url: `${x.urls?.raw}&w=1600&q=82&fm=jpg&fit=max`, thumb: x.urls?.small, w: x.width, h: x.height, alt: clean(x.alt_description ?? x.description), by: clean(x.user?.name), link: x.links?.html, dl: x.links?.download_location, color: x.color });
      })(),
    ].filter(Boolean));
    // interleave the two sources so the best of each comes first
    const px = out.filter((x) => x.source === "pexels"), un = out.filter((x) => x.source === "unsplash"), mixed: any[] = [];
    for (let i = 0; i < Math.max(px.length, un.length); i++) { if (px[i]) mixed.push(px[i]); if (un[i]) mixed.push(un[i]); }
    if (!mixed.length && errs.length) throw new Bad(`No photos: ${errs.join(", ")}.`, 502);
    return { photos: mixed, errors: errs };
  }
  if (p.op === "rehost") {
    const items = (Array.isArray(p.items) ? p.items : []).filter((x: any) => x && isPublic(String(x.url))).slice(0, 12);
    const folder = String(p.folder ?? crypto.randomUUID()).replace(/[^a-z0-9/-]/gi, "").slice(0, 60);
    const uk = await key("unsplash");
    // Unsplash asks apps to report each photo they use
    await Promise.all(items.filter((x: any) => x.dl && uk && String(x.dl).startsWith("https://api.unsplash.com/")).map((x: any) => fetch(x.dl, { headers: { Authorization: `Client-ID ${uk}` } }).then((r) => r.body?.cancel()).catch(() => {})));
    const moved = await rehost(items.map((x: any) => String(x.url)), `photos/${folder}`);
    return { urls: items.map((x: any) => moved[String(x.url)] ?? null) };
  }
  throw new Bad("Unknown photo action.");
}

// ---------- Zernio (Brass Awning workspace) ----------
async function zernio(path: string, init: RequestInit = {}) {
  const k = await need("zernio", "Posting");
  const r = await fetch(ZERNIO + path, { ...init, headers: { Authorization: `Bearer ${k}`, "Content-Type": "application/json", ...(init.headers ?? {}) } });
  const t = await r.text(); let d: any = null; try { d = t ? JSON.parse(t) : null; } catch { d = { raw: t.slice(0, 300) }; }
  if (!r.ok) { const m = d?.error?.message ?? d?.error ?? d?.message ?? `HTTP ${r.status}`; throw new Bad(`Zernio: ${typeof m === "string" ? m : JSON.stringify(m)}`, r.status === 401 ? 502 : r.status); }
  return d;
}
const summary = (x: any) => ({ id: x?._id, status: x?.status, content: String(x?.content ?? "").slice(0, 220), scheduledFor: x?.scheduledFor, media: (x?.mediaItems ?? []).map((m: any) => ({ url: m.url, type: m.type })), platforms: (x?.platforms ?? []).map((q: any) => ({ platform: q.platform, username: q.accountId?.username ?? "", status: q.status, url: q.platformPostUrl ?? null, error: q.errorMessage ?? null })) });
async function social(p: any) {
  switch (p.op) {
    case "accounts": {
      const d = await zernio("/accounts");
      return { accounts: (d?.accounts ?? []).filter((a: any) => a.isActive !== false).map((a: any) => ({ id: a._id, platform: a.platform, username: a.username, name: a.displayName })) };
    }
    case "posts": {
      const status = ["scheduled", "published", "failed", "draft"].includes(p.status) ? p.status : "scheduled";
      const d = await zernio(`/posts?status=${status}&limit=50`);
      const list = (d?.posts ?? []).map(summary);
      list.sort((a: any, b: any) => String(a.scheduledFor ?? "").localeCompare(String(b.scheduledFor ?? "")) * (status === "scheduled" ? 1 : -1));
      return { posts: list };
    }
    case "create": {
      const targets = Array.isArray(p.targets) ? p.targets : [];
      const media = (Array.isArray(p.media) ? p.media : []).filter((m: any) => /^https:\/\//.test(m.url) && ["image", "video"].includes(m.type));
      if (!targets.length) throw new Bad("Pick at least one account.");
      if (!media.length) throw new Bad("Add a photo or video first.");
      const body: any = {
        content: String(p.caption ?? "").slice(0, 2200), mediaItems: media,
        platforms: targets.map((t: any) => {
          const e: any = { platform: t.platform, accountId: t.accountId };
          if (t.platform === "instagram" && p.cover) e.platformSpecificData = { instagramThumbnail: p.cover, shareToFeed: true };
          if (t.caption) e.customContent = String(t.caption).slice(0, 3000);
          return e;
        }),
      };
      if (p.when) { const t = Date.parse(p.when); if (Number.isNaN(t) || t < Date.now() + 60000) throw new Bad("Pick a time at least a minute from now."); body.scheduledFor = new Date(t).toISOString(); body.timezone = "America/Toronto"; }
      else body.publishNow = true;
      const d = await zernio("/posts", { method: "POST", body: JSON.stringify(body) });
      return summary(d?.post ?? d);
    }
    case "cancel": {
      if (!/^[a-f0-9]{24}$/.test(String(p.id))) throw new Bad("Bad post id.");
      await zernio(`/posts/${p.id}`, { method: "DELETE" }); return { ok: true };
    }
  }
  throw new Bad("Unknown posting action.");
}

// ---------- GitHub ----------
async function gh(path: string, init: RequestInit = {}) {
  const k = await need("github", "GitHub");
  const r = await fetch(GH + path, { ...init, headers: { Authorization: `Bearer ${k}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "brassawning-dashboard", ...(init.headers ?? {}) } });
  const t = await r.text(); let d: any = null; try { d = t ? JSON.parse(t) : null; } catch { d = { message: t }; }
  if (!r.ok) throw new Bad(`GitHub: ${d?.message ?? r.status}${r.status === 403 || r.status === 404 ? " (check the token's permissions in Settings)" : ""}`, 502);
  return d;
}
const b64 = (s: string) => {
  const bytes = new TextEncoder().encode(s); let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
};
async function github(p: any) {
  switch (p.op) {
    case "me": { const d = await gh("/user"); return { login: d.login }; }
    case "push": {
      // Create (or reuse) a repo and commit every file in one go, then switch on GitHub Pages.
      const name = String(p.repo ?? "").trim().replace(/[^A-Za-z0-9._-]+/g, "-").slice(0, 90);
      if (!name) throw new Bad("Name the repo.");
      const files: Record<string, string> = p.files ?? {};
      const paths = Object.keys(files).filter((f) => /^[A-Za-z0-9._/-]{1,200}$/.test(f) && !f.includes(".."));
      if (!paths.length) throw new Bad("Nothing to upload yet. Generate the site first.");
      const me = (await gh("/user")).login;
      let repo: any;
      try { repo = await gh(`/repos/${me}/${name}`); } catch { repo = await gh("/user/repos", { method: "POST", body: JSON.stringify({ name, private: !!p.private, auto_init: true, description: String(p.description ?? "Built with Brass Awning").slice(0, 300) }) }); await new Promise((r) => setTimeout(r, 1500)); }
      const branch = repo.default_branch || "main";
      const ref = await gh(`/repos/${me}/${name}/git/ref/heads/${branch}`);
      const base = await gh(`/repos/${me}/${name}/git/commits/${ref.object.sha}`);
      const tree = [];
      for (const f of paths) {
        const v = files[f];
        const isB64 = typeof v === "string" && v.startsWith("base64:");
        const blob = await gh(`/repos/${me}/${name}/git/blobs`, { method: "POST", body: JSON.stringify({ content: isB64 ? v.slice(7) : b64(String(v)), encoding: "base64" }) });
        tree.push({ path: f, mode: "100644", type: "blob", sha: blob.sha });
      }
      const t = await gh(`/repos/${me}/${name}/git/trees`, { method: "POST", body: JSON.stringify({ base_tree: base.tree.sha, tree }) });
      const c = await gh(`/repos/${me}/${name}/git/commits`, { method: "POST", body: JSON.stringify({ message: String(p.message ?? "Site from the Brass Awning dashboard").slice(0, 200), tree: t.sha, parents: [ref.object.sha] }) });
      await gh(`/repos/${me}/${name}/git/refs/heads/${branch}`, { method: "PATCH", body: JSON.stringify({ sha: c.sha }) });
      let pages: string | null = null;
      if (p.pages !== false && !p.private) {
        try { const pg = await gh(`/repos/${me}/${name}/pages`, { method: "POST", body: JSON.stringify({ source: { branch, path: "/" } }) }); pages = pg.html_url ?? null; }
        catch { try { pages = (await gh(`/repos/${me}/${name}/pages`)).html_url ?? null; } catch { pages = null; } }
      }
      return { repo: `${me}/${name}`, url: `https://github.com/${me}/${name}`, commit: c.sha, pages };
    }
    case "render": {
      // Start a video render on GitHub Actions. The finished file is uploaded straight to the ba-media
      // bucket with a one-time upload link, so the workflow needs no stored secrets.
      const job = String(p.job ?? "").replace(/[^a-z0-9-]/g, "").slice(0, 40);
      if (!job) throw new Bad("Missing job id.");
      const spec = JSON.stringify(p.spec ?? {});
      if (spec.length > 60000) throw new Bad("That video spec is too long.");
      const path = `reels/${job}.mp4`;
      const up = await fetch(`${SB}/storage/v1/object/upload/sign/ba-media/${path}`, { method: "POST", headers: { apikey: SERVICE, Authorization: `Bearer ${SERVICE}`, "Content-Type": "application/json", "x-upsert": "true" }, body: "{}" });
      if (!up.ok) throw new Bad(`Couldn't make an upload link (${up.status}).`, 502);
      const signed = (await up.json()).url as string;
      const cover = `reels/${job}-cover.jpg`;
      const up2 = await fetch(`${SB}/storage/v1/object/upload/sign/ba-media/${cover}`, { method: "POST", headers: { apikey: SERVICE, Authorization: `Bearer ${SERVICE}`, "Content-Type": "application/json", "x-upsert": "true" }, body: "{}" });
      const signedCover = up2.ok ? (await up2.json()).url as string : "";
      const engine = p.engine ?? {};
      await gh(`/repos/${RENDER_REPO}/actions/workflows/render.yml/dispatches`, { method: "POST", body: JSON.stringify({ ref: "main", inputs: {
        job, spec, upload: `${SB}/storage/v1${signed}`, upload_cover: signedCover ? `${SB}/storage/v1${signedCover}` : "",
        engine_repo: String(engine.repo ?? "builtin").slice(0, 200), engine_cmd: String(engine.command ?? "builtin").slice(0, 500),
        voice: String(p.voice ?? "en-CA-LiamNeural").replace(/[^A-Za-z-]/g, "").slice(0, 40),
      } }) });
      return { job, url: `${SB}/storage/v1/object/public/ba-media/${path}`, cover: `${SB}/storage/v1/object/public/ba-media/${cover}` };
    }
    case "runs": {
      const d = await gh(`/repos/${RENDER_REPO}/actions/workflows/render.yml/runs?per_page=20`);
      return { runs: (d?.workflow_runs ?? []).map((r: any) => ({ id: r.id, name: r.display_title, status: r.status, conclusion: r.conclusion, url: r.html_url, created: r.created_at })) };
    }
    case "repo": {
      const m = String(p.repo ?? "").trim().replace(/^https?:\/\/github\.com\//i, "").replace(/\.git$|\/$/g, "").match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)/);
      if (!m) throw new Bad("Use owner/name, like remotion-dev/template-helloworld.");
      return await inspectRepo(m[1], m[2]);
    }
  }
  throw new Bad("Unknown GitHub action.");
}

// ---------- read an engine repo and work out how to render with it ----------
async function ghRaw(path: string): Promise<string> {
  const k = await need("github", "GitHub");
  const r = await fetch(GH + path, { headers: { Authorization: `Bearer ${k}`, Accept: "application/vnd.github.raw+json", "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "brassawning-dashboard" }, signal: AbortSignal.timeout(15000) });
  return r.ok ? (await r.text()).slice(0, 200000) : "";
}
const enc = (p: string) => p.split("/").map(encodeURIComponent).join("/");
const prettyName = (s: string) => s.replace(/[-_.]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()).trim();
const RUNNER = "The render runs on a fresh Ubuntu GitHub Actions machine with Node 22, Python 3.12, ffmpeg and Chromium already installed. The repo is cloned into the current folder; if it has a package.json or requirements.txt at its ROOT those are installed first, anything in a subfolder must be installed by the command itself (cd into it and run npm install). Two variables exist: $SPEC_FILE (path to a JSON file the dashboard's AI wrote describing the Reel: title, scenes with text, captions, colours, voiceover lines) and $OUT_DIR (folder where the finished .mp4 must be saved). The command runs non-interactively with bash, no keyboard input, no API keys, no paid services. It must end with an .mp4 in $OUT_DIR.";

async function inspectRepo(owner: string, name: string) {
  const d = await gh(`/repos/${owner}/${name}`);
  const full = d.full_name as string, branch = d.default_branch || "main";
  const info: any = { name: full, description: d.description, stars: d.stargazers_count, language: d.language, url: d.html_url };
  let paths: string[] = [];
  try { const t = await gh(`/repos/${full}/git/trees/${encodeURIComponent(branch)}?recursive=1`); paths = (t?.tree ?? []).filter((x: any) => x.type === "blob").map((x: any) => x.path as string); } catch { /* empty tree */ }
  paths = paths.filter((x) => !/(^|\/)(node_modules|\.git|dist|build|\.next)\//.test(x));
  const depth = (x: string) => x.split("/").length;
  const pkgs = paths.filter((x) => /(^|\/)package\.json$/.test(x)).sort((a, b) => depth(a) - depth(b)).slice(0, 6);
  const readme = paths.find((x) => /^readme(\.md)?$/i.test(x));
  const [readmeText, ...pkgTexts] = await Promise.all([readme ? ghRaw(`/repos/${full}/contents/${enc(readme)}`) : Promise.resolve(""), ...pkgs.map((x) => ghRaw(`/repos/${full}/contents/${enc(x)}`))]);
  const pkgJson = pkgTexts.map((t, i) => { try { return { path: pkgs[i], dir: pkgs[i].replace(/\/?package\.json$/, ""), j: JSON.parse(t) }; } catch { return null; } }).filter(Boolean) as { path: string; dir: string; j: any }[];
  const deps = (j: any) => ({ ...(j.dependencies ?? {}), ...(j.devDependencies ?? {}) });
  const cdIn = (dir: string) => dir ? `cd ${JSON.stringify(dir)} && (npm ci || npm install) && ` : "";
  const out: any = { name: prettyName(name), notes: String(d.description ?? "").slice(0, 280), command: "", how: "", sure: false };

  // 1. Remotion: find the composition ids in the project's .tsx/.jsx files.
  const rem = pkgJson.find((x) => deps(x.j).remotion || deps(x.j)["@remotion/cli"]);
  if (rem) {
    const pre = rem.dir ? rem.dir + "/" : "";
    const cands = paths.filter((x) => x.startsWith(pre) && /\.(tsx|jsx)$/.test(x) && /(root|video|index|compositions?)\.(tsx|jsx)$/i.test(x)).sort((a, b) => depth(a) - depth(b)).slice(0, 6);
    // Collect every composition: literal <Composition id="..."> tags, plus ids registered from a map
    // (e.g. Object.entries(FILMS).map(... id={id})), read from the file that map is imported from.
    const comps: { id: string; frames: number | null; w: number | null; h: number | null }[] = [];
    const num = (blk: string, k: string) => { const x = blk.match(new RegExp(`\\b${k}\\s*=\\s*\\{\\s*(\\d+)\\s*\\}`)); return x ? +x[1] : null; };
    for (const c of cands) {
      const t = await ghRaw(`/repos/${full}/contents/${enc(c)}`);
      for (const mm of t.matchAll(/<Composition\b([\s\S]{0,900}?)\/>/g)) {
        const blk = mm[1], idm = blk.match(/\bid\s*=\s*\{?\s*["'`]([A-Za-z0-9_-]+)["'`]/);
        if (idm && !comps.some((x) => x.id === idm[1])) comps.push({ id: idm[1], frames: num(blk, "durationInFrames"), w: num(blk, "width"), h: num(blk, "height") });
      }
      for (const em of t.matchAll(/Object\.(?:entries|keys)\(\s*([A-Za-z_]\w*)\s*\)/g)) {
        const imp = t.match(new RegExp(`import\\s*\\{[^}]*\\b${em[1]}\\b[^}]*\\}\\s*from\\s*["'](\\.[^"']+)["']`)); if (!imp) continue;
        const base = c.replace(/[^/]+$/, "") + imp[1].replace(/^\.\//, "");
        const file = [base, base + ".ts", base + ".tsx", base + "/index.ts", base + "/index.tsx"].find((x) => paths.includes(x)); if (!file) continue;
        const src = await ghRaw(`/repos/${full}/contents/${enc(file)}`);
        const body = src.slice(src.indexOf(em[1]));
        for (const km of body.matchAll(/^\s{1,6}["']?([A-Za-z0-9_-]+)["']?\s*:\s*\{\s*component\b/gm)) if (!comps.some((x) => x.id === km[1])) comps.push({ id: km[1], frames: null, w: null, h: null });
      }
      if (comps.length) break;
    }
    const score = (x: typeof comps[number]) => (/^(main|video|film|reel|launch|promo|ad|helloworld|myvideo|composition)$/i.test(x.id) ? 5 : 0) + (/(main|video|film|reel|launch|promo)/i.test(x.id) ? 1 : 0)
      - (/(sheet|still|thumb|logo|title|joins?|test|preview|element|frame|poster|og)/i.test(x.id) ? 4 : 0) - (x.frames !== null && x.frames <= 1 ? 10 : 0) + (x.h && x.w && x.h > x.w ? 1 : 0);
    const ranked = [...comps].sort((p1, p2) => score(p2) - score(p1));
    const best = ranked[0];
    const id = best?.id ?? "Main";
    out.command = `${cdIn(rem.dir)}npx remotion render ${id} "$OUT_DIR/video.mp4" --props="$SPEC_FILE"`;
    out.options = ranked.filter((x) => x.frames === null || x.frames > 1).map((x) => x.id).slice(0, 20);
    out.how = best ? `Remotion project${rem.dir ? " in " + rem.dir : ""}. Found ${comps.length} video${comps.length > 1 ? "s" : ""}; using ${id}. Your Reel script is passed in as props, and the video only uses it if ${id} reads those props.` : `Remotion project${rem.dir ? " in " + rem.dir : ""}, but no video id was found, so this guesses "Main".`;
    out.sure = !!best && score(best) >= 0;
    out.remotionIds = comps.map((x) => x.id);
  }
  // 2. Editly.
  const edi = !out.command && (full.toLowerCase() === "mifi/editly" ? { dir: "" } : pkgJson.find((x) => deps(x.j).editly));
  if (edi) { out.command = `npx -y editly "$SPEC_FILE" --out "$OUT_DIR/video.mp4"`; out.how = "Editly reads a JSON spec and writes an .mp4."; out.sure = true; }

  // 3. Anything else (or to double-check a guess): let the free AI read the README, the file list and the scripts.
  if (!out.sure) {
    const scripts = pkgJson.map((x) => `${x.path}: ${JSON.stringify({ name: x.j.name, scripts: x.j.scripts ?? {}, deps: Object.keys(deps(x.j)).slice(0, 40) })}`).join("\n");
    const shells = paths.filter((x) => /(render|build|deliver|make)[^/]*\.(sh|py|mjs|js|ts)$/i.test(x)).slice(0, 12);
    const shellText = (await Promise.all(shells.slice(0, 4).map(async (x) => `--- ${x}\n${(await ghRaw(`/repos/${full}/contents/${enc(x)}`)).slice(0, 2500)}`))).join("\n");
    try {
      const r = await aiText({ json: true, max: 1500, system: `You set up video-rendering repos as render engines. ${RUNNER} Answer with JSON only: {"name": short friendly name, "command": one bash command line (use && between steps, relative paths from the repo root), "notes": one or two plain sentences on what it makes and anything the owner must change, "how": one sentence on how you worked out the command, "confidence": "high"|"medium"|"low"}. Base everything on the files shown; never invent scripts or composition ids that are not shown. If the repo is a toolkit or skill rather than a ready project, use its starter or render script if one is shown, and say so in notes.`, prompt: `${out.remotionIds?.length ? `Remotion compositions found: ${out.remotionIds.join(", ")}. Current guess: ${out.command}\n` : ""}Repo: ${full}\nDescription: ${d.description ?? ""}\nLanguage: ${d.language ?? ""}\n\nFiles (${paths.length}):\n${paths.slice(0, 350).join("\n")}\n\npackage.json files:\n${scripts || "none"}\n\nScripts:\n${shellText || "none"}\n\nREADME:\n${readmeText.slice(0, 9000)}` });
      const j = JSON.parse(String(r.text).replace(/^```(json)?|```$/g, "").trim());
      if (j.command && (!out.command || !out.sure) && (!out.remotionIds?.length || out.remotionIds.some((x: string) => String(j.command).includes(` ${x} `)))) out.command = String(j.command).slice(0, 500);
      if (j.name) out.name = String(j.name).slice(0, 60);
      if (j.notes) out.notes = String(j.notes).slice(0, 400);
      out.how = (out.how ? out.how + " " : "") + String(j.how ?? "").slice(0, 300) + (j.confidence ? ` (AI guess, ${j.confidence} confidence)` : " (AI guess)");
      out.sure = out.sure || j.confidence === "high";
    } catch (e) {
      if (!out.command) out.how = `Couldn't work out a command automatically (${e instanceof Error ? e.message : e}). Check the repo's README for its render command.`.slice(0, 300);
    }
  }
  delete out.remotionIds;
  return { ...info, suggested: out };
}

// ---------- key store ----------
async function keys(p: any) {
  if (p.op === "status") {
    const r = await rest("ba_keys?select=name,value,updated_at"); const rows = r.ok ? await r.json() : [];
    const out: Record<string, any> = {};
    for (const n of KEY_NAMES) {
      const row = rows.find((x: any) => x.name === n);
      const env = (ENV[n] ?? []).some((e) => !!Deno.env.get(e));
      out[n] = row ? { set: true, source: "settings", hint: "…" + String(row.value).slice(-4), updated: row.updated_at } : env ? { set: true, source: "project" } : { set: false };
    }
    return { keys: out };
  }
  const name = String(p.name ?? "");
  if (!KEY_NAMES.includes(name)) throw new Bad("Unknown key.");
  if (p.op === "set") {
    const value = String(p.value ?? "").trim();
    if (value.length < 8 || value.length > 400 || /\s/.test(value)) throw new Bad("That doesn't look like a key.");
    const r = await rest("ba_keys", { method: "POST", headers: { Prefer: "resolution=merge-duplicates" }, body: JSON.stringify({ name, value, updated_at: new Date().toISOString() }) });
    if (!r.ok) throw new Bad("Couldn't save the key.", 500);
    return { ok: true };
  }
  if (p.op === "delete") { await rest(`ba_keys?name=eq.${name}`, { method: "DELETE" }); return { ok: true }; }
  throw new Bad("Unknown key action.");
}

Deno.serve(async (req) => {
  const h = cors(req);
  keyCache = null; // re-read saved keys each request so a key saved in Settings works right away
  if (req.method === "OPTIONS") return new Response("ok", { headers: h });
  if (req.method !== "POST") return json({ error: "Use POST." }, 405, h);
  const check = await fetch(`${SB}/rest/v1/rpc/is_admin`, { method: "POST", headers: { apikey: ANON, Authorization: req.headers.get("authorization") ?? "", "Content-Type": "application/json" }, body: "{}" });
  if (!check.ok || (await check.json()) !== true) return json({ error: "Not allowed. Sign in first." }, 403, h);
  let p: any; try { p = await req.json(); } catch { return json({ error: "Bad request." }, 400, h); }
  try {
    switch (p.area) {
      case "mail": return json(await mail(p), 200, h);
      case "ai": return p.op === "stream" ? await aiStream(p, h) : json(await aiText(p), 200, h);
      case "social": return json(await social(p), 200, h);
      case "github": return json(await github(p), 200, h);
      case "keys": return json(await keys(p), 200, h);
      case "import": return json(await importLink(p), 200, h);
      case "images": return json(await images(p), 200, h);
    }
    throw new Bad("Unknown area.");
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : "Something went wrong." }, e instanceof Bad ? e.status : 500, h);
  }
});
