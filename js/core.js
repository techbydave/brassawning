// Brass Awning dashboard: app shell, sign-in, routing and shared helpers.
export const SB_URL = 'https://cumnaymqcdhfsnklcsbx.supabase.co';
const SB_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN1bW5heW1xY2RoZnNua2xjc2J4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQzMzg1NDIsImV4cCI6MjEwOTkxNDU0Mn0.J9w7p_eR1St-9MlvX5KJs5OvoW8l5853dlfDmYQ6s0Q';
export const sb = window.supabase.createClient(SB_URL, SB_ANON, { auth: { persistSession: true, storageKey: 'ba-dash' } });

// ---------- tiny helpers ----------
export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export function toast(msg, bad = false) {
  const t = document.createElement('div'); t.className = 'toast' + (bad ? ' bad' : ''); t.textContent = msg; t.setAttribute('role', 'status');
  document.body.appendChild(t); setTimeout(() => t.remove(), bad ? 6000 : 3200);
}
export const fmtDate = (d, opt = { month: 'short', day: 'numeric' }) => d ? new Date(d).toLocaleDateString('en-CA', opt) : '';
export const fmtTime = (d) => d ? new Date(d).toLocaleString('en-CA', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '';
export const ago = (d) => {
  const s = (Date.now() - new Date(d).getTime()) / 1000;
  if (s < 60) return 'just now'; if (s < 3600) return Math.round(s / 60) + 'm ago'; if (s < 86400) return Math.round(s / 3600) + 'h ago';
  if (s < 604800) return Math.round(s / 86400) + 'd ago'; return fmtDate(d);
};
export const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
export const uid = () => (crypto.randomUUID?.() ?? String(Math.random()).slice(2)).replace(/-/g, '').slice(0, 16);

// Calls the "ba" server function. Throws with a readable message.
export async function api(area, op, body = {}) {
  const { data: { session } } = await sb.auth.getSession();
  const r = await fetch(`${SB_URL}/functions/v1/ba`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SB_ANON, Authorization: `Bearer ${session?.access_token ?? ''}` },
    body: JSON.stringify({ area, op, ...body }),
  });
  let d = null; try { d = await r.json(); } catch { /* empty */ }
  if (!r.ok) { const e = new Error(d?.error || `Server error ${r.status}`); e.status = r.status; throw e; }
  return d;
}
// Streams AI text; onText gets the whole text so far.
export async function aiStream(body, onText) {
  const { data: { session } } = await sb.auth.getSession();
  const r = await fetch(`${SB_URL}/functions/v1/ba`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SB_ANON, Authorization: `Bearer ${session?.access_token ?? ''}` },
    body: JSON.stringify({ area: 'ai', op: 'stream', engine: aiEngine(), ...body }),
  });
  if (!r.ok) { let d = null; try { d = await r.json(); } catch { /* */ } throw new Error(d?.error || `AI error ${r.status}`); }
  const reader = r.body.getReader(), dec = new TextDecoder(); let text = '';
  for (;;) { const { value, done } = await reader.read(); if (done) break; text += dec.decode(value, { stream: true }); onText?.(text); }
  return text;
}
// Which AI writes: 'auto' (Claude, then NVIDIA, then Gemini), 'claude' or 'nvidia'. Chosen in Settings.
export function aiEngine() { try { return localStorage.getItem('ba-engine') || 'auto'; } catch { return 'auto'; } }
export function setAiEngine(v) { try { localStorage.setItem('ba-engine', v); } catch { /* private mode */ } }
export async function ai(system, prompt, opts = {}) { return (await api('ai', 'text', { system, prompt, engine: aiEngine(), ...opts })).text; }
export function parseJSON(text) {
  const m = String(text).replace(/```json|```/g, '').match(/[\[{][\s\S]*[\]}]/);
  if (!m) throw new Error("The AI didn't return usable data. Try again.");
  return JSON.parse(m[0]);
}

// Uploads a Blob to the public ba-media bucket and returns its public URL.
export async function upload(path, blob, type) {
  const { error } = await sb.storage.from('ba-media').upload(path, blob, { contentType: type || blob.type, upsert: true });
  if (error) throw new Error('Upload failed: ' + error.message);
  return sb.storage.from('ba-media').getPublicUrl(path).data.publicUrl;
}

export function drawer(html, onMount) {
  const bg = document.createElement('div'); bg.className = 'drawer-bg';
  bg.innerHTML = `<div class="drawer" role="dialog" aria-modal="true"><button class="x" aria-label="Close">×</button>${html}</div>`;
  const close = () => { bg.remove(); document.removeEventListener('keydown', k); };
  const k = (e) => { if (e.key === 'Escape') close(); };
  bg.addEventListener('click', (e) => { if (e.target === bg) close(); });
  $('.x', bg).onclick = close; document.addEventListener('keydown', k);
  document.body.appendChild(bg); onMount?.($('.drawer', bg), close);
  return close;
}
export const busy = (btn, on, label) => { if (!btn) return; if (on) { btn.dataset.l = btn.innerHTML; btn.disabled = true; btn.innerHTML = `<span class="spin"></span>${label ? ' ' + esc(label) : ''}`; } else { btn.disabled = false; if (btn.dataset.l) btn.innerHTML = btn.dataset.l; } };
export const ARROW = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';
export function setupNote(e) {
  return e?.status === 503 ? `<div class="note warn">${esc(e.message)} <a href="#/settings">Open Settings</a></div>` : `<div class="note bad">${esc(e?.message ?? e)}</div>`;
}

// ---------- navigation ----------
const I = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const NAV = [
  ['', 'Today'],
  ['overview', 'Overview', I('<rect x="3" y="3" width="7" height="9" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="16" width="7" height="5" rx="2"/>')],
  ['mail', 'Mail', I('<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M3 7l9 6 9-6"/>')],
  ['leads', 'Calls & leads', I('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>')],
  ['visits', 'Website visits', I('<path d="M3 20V10M9 20V4M15 20v-7M21 20v-11"/>')],
  ['', 'Create'],
  ['build', 'Site builder', I('<rect x="2.5" y="4" width="19" height="16" rx="3"/><path d="M2.5 9h19M8 14l-2 2 2 2M16 14l2 2-2 2"/>')],
  ['studio', 'Studio', I('<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M10 8.5v7l6-3.5z"/>')],
  ['schedule', 'Schedule', I('<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>')],
  ['engines', 'Engines', I('<path d="M12 2l2.4 4.8L20 8l-4 3.9.9 5.6L12 15l-4.9 2.5.9-5.6L4 8l5.6-1.2z"/>')],
  ['', 'Setup'],
  ['settings', 'Settings', I('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 15h-.1a2 2 0 1 1 0-4H3a1.7 1.7 0 0 0 1.2-2.9l-.1-.1A2 2 0 1 1 7 5.2l.1.1A1.7 1.7 0 0 0 9 4.6V4.5a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.1a2 2 0 1 1 0 4z"/>')],
];

let USER = null;
function shell() {
  const app = $('#app');
  app.innerHTML = `<div class="shell">
    <nav class="rail" aria-label="Dashboard">
      <div class="brand"><img src="assets/mark.svg" alt="">Brass Awning</div>
      ${NAV.map(([r, label, icon]) => icon ? `<a href="#/${r}" data-r="${r}">${icon}<span>${label}</span><span class="badge" data-badge="${r}" hidden></span></a>` : `<div class="sec">${label}</div>`).join('')}
      <div class="me"><img src="assets/dave.jpg" alt=""><div><div style="color:#fff;font-weight:600">Dave</div><div style="color:var(--s500)">${esc(USER?.email ?? '')}</div></div><button id="out">Sign out</button></div>
    </nav>
    <main class="main" id="view" tabindex="-1"></main>
  </div>`;
  $('#out').onclick = async () => { await sb.auth.signOut(); location.hash = ''; location.reload(); };
}
export function header(title, sub = '', actions = '') {
  return `<div class="top"><div><div class="row"><button class="menu-btn" aria-label="Menu" onclick="document.querySelector('.rail').classList.toggle('open')">☰</button><h1>${title}</h1></div>${sub ? `<p class="sub">${sub}</p>` : ''}</div><div class="row">${actions}</div></div>`;
}
export function badge(route, n) { const b = document.querySelector(`[data-badge="${route}"]`); if (!b) return; b.hidden = !n; b.textContent = n > 99 ? '99+' : n; }

let current = null;
async function route() {
  const r = (location.hash.replace(/^#\/?/, '').split('/')[0]) || 'overview';
  const known = NAV.some(([x, , i]) => i && x === r) ? r : 'overview';
  $$('.rail a').forEach((a) => a.classList.toggle('on', a.dataset.r === known));
  $('.rail')?.classList.remove('open');
  const view = $('#view'); view.innerHTML = '<div class="empty"><span class="spin"></span></div>';
  current?.leave?.();
  try {
    const mod = await import(`./pages/${known}.js?v=2`);
    current = mod; await mod.render(view, location.hash.split('/').slice(2));
  } catch (e) { console.error(e); view.innerHTML = header('Something went wrong') + setupNote(e); }
  view.focus({ preventScroll: true });
}

function login(msg = '') {
  $('#app').innerHTML = `<div class="login"><form>
    <img src="assets/mark.svg" alt="" width="48" height="48">
    <h1>Brass Awning<br><em>dashboard.</em></h1>
    <p>Sign in with your dashboard account.</p>
    <div class="field"><label for="em">Email</label><input id="em" type="email" autocomplete="username" placeholder="info@brassawning.com" value="info@brassawning.com" required></div>
    <div class="field"><label for="pw">Password</label><input id="pw" type="password" autocomplete="current-password" required></div>
    <div class="err" role="alert">${esc(msg)}</div>
    <button class="btn lunar" style="height:52px">Sign in ${ARROW}</button></form></div>`;
  $('form').onsubmit = async (e) => {
    e.preventDefault(); const b = $('form button'); busy(b, true, 'Signing in');
    const { error } = await sb.auth.signInWithPassword({ email: $('#em').value.trim(), password: $('#pw').value });
    if (error) { busy(b, false); $('.err').textContent = error.message === 'Invalid login credentials' ? "That email and password don't match." : error.message; return; }
    start();
  };
}

async function start() {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return login();
  const { data: ok } = await sb.rpc('is_admin');
  if (ok !== true) { await sb.auth.signOut(); return login('This account is not allowed here.'); }
  USER = session.user; shell(); route();
}
window.addEventListener('hashchange', () => USER && route());
start();
