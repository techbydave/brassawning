// Supabase Edge Function: ba  (powers dashboard.brassawning.com)
// One door for everything the dashboard does on the server: mail (Resend), AI (Claude or NVIDIA Nemotron, Gemini as backup),
// posting (Zernio, Brass Awning workspace), GitHub (new site repos, video renders) and the key store.
// Only signed-in dashboard admins (public.is_admin()) get in. Keys stay here; the browser never sees them.

const ORIGINS = (Deno.env.get("BA_ORIGINS") ??
  "https://dashboard.brassawning.com,https://techbydave.github.io,http://localhost:8765").split(",").map((s) => s.trim());
const SB = Deno.env.get("SUPABASE_URL")!, ANON = Deno.env.get("SUPABASE_ANON_KEY")!, SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ZERNIO = "https://zernio.com/api/v1", RESEND = "https://api.resend.com", GH = "https://api.github.com";
const RENDER_REPO = "techbydave/brassawning";
const KEY_NAMES = ["anthropic", "nvidia", "gemini", "zernio", "github", "resend", "elevenlabs"];

class Bad extends Error { constructor(msg: string, public status = 400) { super(msg); } }
const cors = (req: Request) => {
  const o = req.headers.get("origin") ?? "";
  return { "Access-Control-Allow-Origin": ORIGINS.includes(o) ? o : ORIGINS[0], "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS", Vary: "Origin" };
};
const json = (b: unknown, s: number, h: Record<string, string>) => new Response(JSON.stringify(b), { status: s, headers: { ...h, "Content-Type": "application/json" } });
const rest = (path: string, init: RequestInit = {}) => fetch(`${SB}/rest/v1/${path}`, { ...init, headers: { apikey: SERVICE, Authorization: `Bearer ${SERVICE}`, "Content-Type": "application/json", ...(init.headers ?? {}) } });

// ---------- keys: Settings first, then project secrets ----------
const ENV: Record<string, string[]> = { anthropic: ["ANTHROPIC_API_KEY", "CLAUDE_API_KEY"], nvidia: ["NVIDIA_API_KEY"], gemini: ["GEMINI_API_KEY"], zernio: ["BA_ZERNIO_API_KEY"], github: ["BA_GITHUB_TOKEN"], resend: ["RESEND_API_KEY"], elevenlabs: ["ELEVENLABS_API_KEY"] };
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

// ---------- AI ----------
const MODELS: Record<string, string> = { fast: "claude-sonnet-5-5", best: "claude-opus-5-5" };
async function claude(system: string, prompt: string, max: number, model: string, stream: boolean, images: string[] = []) {
  const k = await key("anthropic");
  if (!k) return null;
  const content: any[] = images.slice(0, 6).map((u) => ({ type: "image", source: { type: "url", url: u } }));
  content.push({ type: "text", text: prompt });
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": k, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model: MODELS[model] ?? MODELS.fast, max_tokens: max, system, stream, messages: [{ role: "user", content }] }),
  });
  if (!r.ok) {
    const t = await r.text();
    throw new Bad(r.status === 401 ? "Claude refused the API key. Check it in Settings." : r.status === 429 ? "Claude is rate-limited right now. Try again in a minute." : `Claude error ${r.status}: ${t.slice(0, 200)}`, 502);
  }
  return r;
}
async function gemini(system: string, prompt: string, max: number) {
  const k = await need("gemini", "AI");
  const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent", {
    method: "POST", headers: { "x-goog-api-key": k, "Content-Type": "application/json" },
    body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { maxOutputTokens: max } }),
  });
  if (!r.ok) throw new Bad(r.status === 429 ? "Gemini's free limit is used up for now." : `Gemini error ${r.status}`, 502);
  const d = await r.json();
  return (d.candidates?.[0]?.content?.parts ?? []).filter((x: any) => !x.thought).map((x: any) => x.text ?? "").join("");
}
// NVIDIA Nemotron (OpenAI-compatible endpoint). Text only.
const NV_MODEL = "nvidia/nemotron-3-ultra-550b-a55b";
async function nvidia(system: string, prompt: string, max: number, stream: boolean) {
  const k = await key("nvidia");
  if (!k) return null;
  const messages = [...(system ? [{ role: "system", content: system }] : []), { role: "user", content: prompt }];
  const r = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${k}`, "Content-Type": "application/json", Accept: stream ? "text/event-stream" : "application/json" },
    body: JSON.stringify({ model: NV_MODEL, messages, max_tokens: Math.min(max, 16384), temperature: 0.6, top_p: 0.95, stream, chat_template_kwargs: { enable_thinking: false } }),
  });
  if (!r.ok) {
    const t = await r.text();
    throw new Bad(r.status === 401 || r.status === 403 ? "NVIDIA refused the API key. Check it in Settings." : r.status === 429 ? "NVIDIA's free limit is busy right now. Try again in a minute." : `NVIDIA error ${r.status}: ${t.slice(0, 200)}`, 502);
  }
  return r;
}
const noThink = (t: string) => t.replace(/<think>[\s\S]*?<\/think>\s*/g, "");
// Which AI writes: "claude", "nvidia", or "auto" (Claude, then NVIDIA, then Gemini).
async function pick(p: any, max: number, stream: boolean) {
  const system = String(p.system ?? "").slice(0, 40000), prompt = String(p.prompt ?? "").slice(0, 60000);
  if (!prompt.trim()) throw new Bad("Write a prompt first.");
  const images = Array.isArray(p.images) ? p.images : [];
  const want = p.engine === "nvidia" || p.engine === "claude" ? p.engine : "auto";
  if (want !== "nvidia") { const r = await claude(system, prompt, max, p.model, stream, images); if (r) return { kind: "claude", r, system, prompt }; if (want === "claude") throw new Bad("No Claude key yet. Add one in Settings, or switch the AI to NVIDIA.", 503); }
  const r = await nvidia(system, prompt, max, stream); if (r) return { kind: "nvidia", r, system, prompt };
  if (want === "nvidia") throw new Bad("No NVIDIA key yet. Add one in Settings.", 503);
  return { kind: "gemini", r: null, system, prompt };
}
async function aiText(p: any) {
  const max = Math.min(Math.max(Number(p.max) || 4000, 200), 32000);
  const g = await pick(p, max, false);
  if (g.kind === "claude") { const d = await g.r!.json(); return { text: (d.content ?? []).map((c: any) => c.text ?? "").join(""), engine: "claude" }; }
  if (g.kind === "nvidia") { const d = await g.r!.json(); return { text: noThink(d.choices?.[0]?.message?.content ?? ""), engine: "nvidia" }; }
  return { text: await gemini(g.system, g.prompt, Math.min(max, 8000)), engine: "gemini" };
}
// Streams plain text back to the browser as the AI writes it (long outputs like whole websites).
async function aiStream(p: any, h: Record<string, string>) {
  const max = Math.min(Math.max(Number(p.max) || 16000, 200), 32000);
  const g = await pick(p, max, true);
  const head = { ...h, "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-AI-Engine": g.kind, "Access-Control-Expose-Headers": "X-AI-Engine" };
  if (g.kind === "gemini") return new Response(await gemini(g.system, g.prompt, 8000), { headers: head });
  const dec = new TextDecoder(), enc = new TextEncoder(), r = g.r!;
  const out = new ReadableStream({
    async start(ctrl) {
      const reader = r.body!.getReader(); let buf = "", inThink = false;
      const push = (t: string) => {
        // drop any <think>…</think> the model streams before its answer
        let x = t;
        if (inThink) { const e = x.indexOf("</think>"); if (e < 0) return; x = x.slice(e + 8); inThink = false; }
        const s = x.indexOf("<think>"); if (s >= 0) { const e = x.indexOf("</think>", s); if (e < 0) { inThink = true; x = x.slice(0, s); } else x = x.slice(0, s) + x.slice(e + 8); }
        if (x) ctrl.enqueue(enc.encode(x));
      };
      try {
        for (;;) {
          const { value, done } = await reader.read(); if (done) break;
          buf += dec.decode(value, { stream: true });
          let i; while ((i = buf.indexOf("\n")) >= 0) {
            const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
            if (!line.startsWith("data:")) continue;
            const data = line.slice(5).trim(); if (data === "[DONE]") continue;
            try {
              const ev = JSON.parse(data);
              if (g.kind === "claude") { if (ev.type === "content_block_delta" && ev.delta?.text) ctrl.enqueue(enc.encode(ev.delta.text)); if (ev.type === "error") ctrl.enqueue(enc.encode(`\n<!-- AI error: ${ev.error?.message ?? "unknown"} -->`)); }
              else { const t = ev.choices?.[0]?.delta?.content; if (t) push(t); }
            } catch { /* keep going */ }
          }
        }
      } finally { ctrl.close(); }
    },
  });
  return new Response(out, { headers: head });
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
      const m = String(p.repo ?? "").match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/); if (!m) throw new Bad("Use owner/name, like remotion-dev/template-helloworld.");
      const d = await gh(`/repos/${m[1]}/${m[2]}`); return { name: d.full_name, description: d.description, stars: d.stargazers_count, language: d.language, url: d.html_url };
    }
  }
  throw new Bad("Unknown GitHub action.");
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
    }
    throw new Bad("Unknown area.");
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : "Something went wrong." }, e instanceof Bad ? e.status : 500, h);
  }
});
