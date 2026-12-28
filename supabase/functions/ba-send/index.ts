// Supabase Edge Function: ba-send  (dashboard.brassawning.com mail with attachments)
// Sends a new email, or a reply, from one of the studio's Resend inboxes with files attached.
// Same rules as the main "ba" function: only public.is_admin() users, and the Resend key never reaches the browser.
// Files come either as base64 from the computer (content + content_type) or as an https link Resend downloads (path).

const ORIGINS = (Deno.env.get("BA_ORIGINS") ??
  "https://dashboard.brassawning.com,https://techbydave.github.io,http://localhost:8765").split(",").map((s) => s.trim());
const SB = Deno.env.get("SUPABASE_URL")!, ANON = Deno.env.get("SUPABASE_ANON_KEY")!, SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const RESEND = "https://api.resend.com";
const ID = /^[A-Za-z0-9._%@-]{4,254}$/;
const MAX_FILES = 10, MAX_BYTES = 15 * 1024 * 1024; // what can come up from the computer in one send
const BLOCKED = /\.(exe|bat|cmd|com|scr|msi|vbs|js|jar|ps1|sh|dll|cpl|hta|lnk)$/i;

class Bad extends Error { constructor(msg: string, public status = 400) { super(msg); } }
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

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const textToHtml = (t: string) => `<div style="font-family:Inter,Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#0a1124">${t.replace(/\r\n/g, "\n").split(/\n{2,}/).map((p) => `<p style="margin:0 0 14px">${esc(p).replace(/\n/g, "<br>").replace(/https?:\/\/[^\s<]+/g, (u) => `<a href="${u}">${u}</a>`)}</p>`).join("")}</div>`;
const sid = (v: unknown, n: string) => { if (typeof v !== "string" || !ID.test(v)) throw new Bad(`Missing ${n}.`); return encodeURIComponent(v); };
const emails = (v: unknown, req: boolean) => {
  const l = (Array.isArray(v) ? v : String(v ?? "").split(/[,;\n]/)).map((s) => String(s).trim()).filter(Boolean);
  if (req && !l.length) throw new Bad("Add at least one address.");
  if (l.some((a) => !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(a))) throw new Bad("One of the addresses doesn't look right.");
  if (l.length > 20) throw new Bad("Too many addresses (20 at most).");
  return l;
};

// Checks the files and puts them in the shape Resend's inbox API takes.
function attachments(v: unknown) {
  const list = Array.isArray(v) ? v : [];
  if (list.length > MAX_FILES) throw new Bad(`Attach ${MAX_FILES} files at most.`);
  let bytes = 0;
  return list.map((a: any) => {
    const filename = String(a?.filename ?? "").replace(/[\\/\r\n\t"]/g, "_").trim().slice(0, 180);
    if (!filename) throw new Bad("One of the files has no name.");
    if (BLOCKED.test(filename)) throw new Bad(`"${filename}" can't be emailed: that kind of file is blocked by mail services.`);
    if (typeof a.path === "string") {
      let u: URL; try { u = new URL(a.path); } catch { throw new Bad(`The link for "${filename}" isn't valid.`); }
      if (u.protocol !== "https:" || /^(localhost|127\.|10\.|192\.168\.)/.test(u.hostname)) throw new Bad(`The link for "${filename}" must be a public https link.`);
      return { filename, path: u.toString() };
    }
    const content = String(a.content ?? "").replace(/^data:[^,]*,/, "");
    if (!content || !/^[A-Za-z0-9+/=\s]+$/.test(content)) throw new Bad(`"${filename}" couldn't be read.`);
    bytes += Math.floor(content.replace(/\s/g, "").length * 3 / 4);
    if (bytes > MAX_BYTES) throw new Bad("The files are too big together (15 MB at most). Send a link for the big ones instead.");
    const type = String(a.content_type ?? "").slice(0, 120) || "application/octet-stream";
    return { filename, content, content_type: type };
  });
}

async function resend(k: string, method: string, path: string, payload?: unknown, idem?: string) {
  const headers: Record<string, string> = { Authorization: `Bearer ${k}`, "Content-Type": "application/json" };
  if (idem) headers["Idempotency-Key"] = idem;
  let r: Response;
  for (let i = 0; ; i++) {
    r = await fetch(RESEND + path, { method, headers, body: payload === undefined ? undefined : JSON.stringify(payload) });
    if (r.status !== 429 || i >= 3 || !idem) break;
    await r.body?.cancel(); await new Promise((res) => setTimeout(res, 800 + i * 400));
  }
  const t = await r.text(); let d: any = null; try { d = t ? JSON.parse(t) : null; } catch { d = { message: t }; }
  if (!r.ok) throw new Bad(r.status === 401 ? "Resend refused the key (it needs full access)." : (d?.message || `Resend error ${r.status}`), 502);
  return d;
}

Deno.serve(async (req) => {
  const h = cors(req);
  if (req.method === "OPTIONS") return new Response("ok", { headers: h });
  if (req.method !== "POST") return json({ error: "Use POST." }, 405, h);
  const check = await fetch(`${SB}/rest/v1/rpc/is_admin`, { method: "POST", headers: { apikey: ANON, Authorization: req.headers.get("authorization") ?? "", "Content-Type": "application/json" }, body: "{}" });
  if (!check.ok || (await check.json()) !== true) return json({ error: "Not allowed. Sign in first." }, 403, h);
  let p: any; try { p = await req.json(); } catch { return json({ error: "Bad request. If you attached big files, try smaller ones." }, 400, h); }
  try {
    const k = await resendKey();
    if (!k) throw new Bad("Mail isn't connected yet. Add your Resend key in Settings.", 503);
    const files = attachments(p.attachments);
    const idem = typeof p.idem === "string" && /^[A-Za-z0-9:/_-]{4,200}$/.test(p.idem) ? p.idem : undefined;
    const text = String(p.text ?? "").slice(0, 100000);
    if (!text.trim()) throw new Bad("Write a message first.");
    if (p.op === "send") {
      const to = emails(p.to, true), cc = emails(p.cc, false);
      const subject = String(p.subject ?? "").replace(/[\r\n]+/g, " ").trim().slice(0, 900);
      if (!subject) throw new Bad("Add a subject.");
      const inbox = sid(p.inbox, "inbox");
      const draft = await resend(k, "POST", `/inboxes/${inbox}/drafts`, { to, ...(cc.length ? { cc } : {}), subject, text, html: textToHtml(text), ...(files.length ? { attachments: files } : {}) }, idem ? `${idem}/d` : undefined);
      const sent = await resend(k, "POST", `/inboxes/${inbox}/drafts/${encodeURIComponent(draft.id)}/send`, {}, idem ? `${idem}/s` : undefined);
      return json({ ok: true, id: sent?.id, files: files.length }, 200, h);
    }
    if (p.op === "reply") {
      const r = await resend(k, "POST", `/inboxes/${sid(p.inbox, "inbox")}/threads/${sid(p.thread, "thread")}/emails/${sid(p.email, "email")}/reply`,
        { text, html: textToHtml(text), ...(files.length ? { attachments: files } : {}) }, idem);
      return json({ ok: true, id: r?.id, files: files.length }, 200, h);
    }
    throw new Bad("Unknown action.");
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : "Something went wrong." }, e instanceof Bad ? e.status : 500, h);
  }
});
