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
// Which free AI goes first: 'auto', 'gemini', 'nvidia' or 'openrouter'. Chosen in Settings; the others are backups.
export function aiEngine() { try { const v = localStorage.getItem('ba-engine'); return ['gemini', 'nvidia', 'openrouter'].includes(v) ? v : 'auto'; } catch { return 'auto'; } }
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

// ---------- trash: first tap arms ("Delete?"), second tap confirms ----------
export const TRASH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>';
export const trashBtn = (id, label) => `<button type="button" class="trash" data-del="${id}" aria-label="Delete ${esc(label)}">${TRASH}<span>Delete?</span></button>`;
export function armed(btn) {
  if (btn.classList.contains('armed')) return true;
  document.querySelectorAll('.trash.armed').forEach((b) => b.classList.remove('armed'));
  btn.classList.add('armed'); clearTimeout(btn._t); btn._t = setTimeout(() => btn.classList.remove('armed'), 3500);
  return false;
}
// Removes files from the ba-media bucket, given their public links (others are ignored).
export async function removeFiles(urls) {
  const paths = [...new Set((urls ?? []).flat().filter(Boolean).map((u) => String(u).split('/object/public/ba-media/')[1]).filter(Boolean).map((x) => decodeURIComponent(x.split('?')[0])))];
  if (paths.length) await sb.storage.from('ba-media').remove(paths);
  return paths.length;
}
export async function removeFolder(prefix) {
  const { data } = await sb.storage.from('ba-media').list(prefix, { limit: 100 });
  const paths = (data ?? []).filter((f) => f.id).map((f) => `${prefix}/${f.name}`);
  if (paths.length) await sb.storage.from('ba-media').remove(paths);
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
  ['carousels', 'Carousels', I('<rect x="6" y="4" width="12" height="16" rx="2"/><path d="M3 7v10M21 7v10"/>')],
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
      ${NAV.map(([r, label, icon]) => icon ? `<a href="#/${r}" data-r="${r}">${icon}<span>${label}</span>${r === 'leads' ? '<span class="badge hot" data-badge="quotes" title="New website requests" hidden></span>' : ''}<span class="badge" data-badge="${r}" hidden></span></a>` : `<div class="sec">${label}</div>`).join('')}
      <div class="me"><img src="assets/dave.jpg" alt=""><div><div style="color:#fff;font-weight:600">Dave</div><div style="color:var(--s500)">${esc(USER?.email ?? '')}</div></div><button id="signout">Sign out</button></div>
    </nav>
    <main class="main" id="view" tabindex="-1"></main>
  </div>`;
  $("#signout").onclick = async () => { await sb.auth.signOut(); location.hash = ''; location.reload(); };
}
export function header(title, sub = '', actions = '') {
  return `<div class="top"><div><div class="row"><button class="menu-btn" aria-label="Menu" aria-expanded="false" onclick="this.setAttribute('aria-expanded', document.querySelector('.rail').classList.toggle('open'))"><span class="mi-burger" aria-hidden="true"><i></i><i></i><i></i></span></button><h1>${title}</h1></div>${sub ? `<p class="sub">${sub}</p>` : ''}</div><div class="row">${actions}</div></div>`;
}
export function badge(route, n) { const b = document.querySelector(`[data-badge="${route}"]`); if (!b) return; n = Number(n) || 0; b.hidden = !n; b.textContent = n > 99 ? '99+' : n; }

let current = null, lastRoute = null;
const ORDER = () => NAV.filter(([x, , i]) => i).map(([x]) => x);
async function route() {
  const r = (location.hash.replace(/^#\/?/, '').split('/')[0]) || 'overview';
  const known = NAV.some(([x, , i]) => i && x === r) ? r : 'overview';
  const dir = lastRoute && lastRoute !== known ? (ORDER().indexOf(known) > ORDER().indexOf(lastRoute) ? 1 : -1) : 0;
  lastRoute = known;
  $$('.rail a').forEach((a) => a.classList.toggle('on', a.dataset.r === known));
  $('.rail')?.classList.remove('open');
  const view = $('#view'); view.innerHTML = '<div class="empty"><span class="spin"></span></div>';
  current?.leave?.();
  try {
    const mod = await import(`./pages/${known}.js?v=43`);
    current = mod; const done = mod.render(view, location.hash.split('/').slice(2));
    if (dir) window.MI?.slide(view, dir);
    await done;
  } catch (e) { console.error(e); view.innerHTML = header('Something went wrong') + setupNote(e); }
  view.focus({ preventScroll: true });
}

// ---------- sign in (frosted glass over navy-dipped plaster spheres) ----------
const ICON = {
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="13" rx="3.5"/><path d="m4.5 8 7.5 5 7.5-5"/></svg>',
  key: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8.5" cy="12" r="4"/><path d="M12.5 12h8M17.5 12v3M20.5 12v2"/></svg>',
  out: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 16 16 8M9 8h7v7"/></svg>',
  go: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>',
};
function sphere(id, cx, cy, r, dip, tilt) {
  // plaster top, dusty-navy "dipped" base with a soft wavy edge, then one shading pass for volume
  // a gentle two-wave edge, sampled densely so it reads as one smooth pour line
  const y0 = cy + r * dip, n = 48, pts = [];
  for (let i = 0; i <= n; i++) { const u = i / n, x = cx - r - 4 + (2 * r + 8) * u; pts.push([x, y0 + r * (0.045 * Math.sin(u * 5.2 + tilt * 4) + 0.02 * Math.sin(u * 11 + tilt * 7) + (u - 0.5) * tilt * 0.12)]); }
  let d = `M${cx - r - 4},${cy + r + 4} ` + pts.map(([x, y]) => `L${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  d += ` L${cx + r + 4},${cy + r + 4} Z`;
  const f = (v) => v.toFixed(1);
  return `<g><ellipse cx="${f(cx)}" cy="${f(cy + r * 0.97)}" rx="${f(r * 0.9)}" ry="${f(r * 0.1)}" fill="#0a1124" opacity=".2" filter="url(#soft)"/>
    <clipPath id="c${id}"><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}"/></clipPath>
    <circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="url(#plaster)"/>
    <g clip-path="url(#c${id})"><path d="${d}" fill="url(#dip)"/><path d="${d}" fill="url(#speck)" opacity=".45"/>
    <rect x="${f(cx - r)}" y="${f(cy - r)}" width="${f(2 * r)}" height="${f(2 * r)}" fill="url(#pits)" opacity=".45"/></g>
    <circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="url(#shade)"/></g>`;
}
const SCENE_DEFS = `<defs>
    <radialGradient id="plaster" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#eef0f3"/><stop offset=".8" stop-color="#cdd2da"/><stop offset="1" stop-color="#aab1be"/></radialGradient>
    <linearGradient id="dip" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a3acc0"/><stop offset=".3" stop-color="#7d88a3"/><stop offset="1" stop-color="#4b5778"/></linearGradient>
    <radialGradient id="shade" cx=".38" cy=".32" r=".72"><stop offset=".5" stop-color="#0a1124" stop-opacity="0"/><stop offset=".86" stop-color="#0a1124" stop-opacity=".2"/><stop offset="1" stop-color="#0a1124" stop-opacity=".42"/></radialGradient>
    <filter id="soft" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="14"/></filter>
    <filter id="sn"><feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .93 0 0 0 0 .94 0 0 0 0 .97 0 0 0 7 -4.6"/></filter>
    <pattern id="speck" width="220" height="220" patternUnits="userSpaceOnUse"><rect width="220" height="220" filter="url(#sn)"/></pattern>
    <filter id="pn"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" seed="9"/><feColorMatrix values="0 0 0 0 .42 0 0 0 0 .46 0 0 0 0 .54 0 0 0 9 -7.4"/></filter>
    <pattern id="pits" width="300" height="300" patternUnits="userSpaceOnUse"><rect width="300" height="300" filter="url(#pn)"/></pattern>
      </defs>`;
function scene() {
  const W = Math.max(320, innerWidth), H = Math.max(480, innerHeight);
  const rB = Math.min(W * 0.5, H * 0.46), rA = Math.min(W * 0.36, H * 0.27), rC = Math.min(W * 0.28, H * 0.2);
  return `<svg class="scene" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${SCENE_DEFS}
    ${sphere('a', W * 0.15, H * 0.34, rA, 0.3, 0.5)}
    ${sphere('b', W * 0.86, H * 0.84, rB, 0.26, -0.4)}
    ${sphere('c', W * 0.1, H * 0.96, rC, 0.22, 0.9)}</svg><div class="grain"></div>`;
}
let sceneTimer;
addEventListener('resize', () => { clearTimeout(sceneTimer); sceneTimer = setTimeout(() => { const el = document.querySelector('.login'); if (!el) return; el.querySelector('.scene')?.remove(); el.querySelector('.grain')?.remove(); el.insertAdjacentHTML('afterbegin', scene()); }, 150); });

function clockText() {
  const d = new Date();
  return { t: d.toLocaleTimeString('en-CA', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Toronto' }).replace('a.m.', 'AM').replace('p.m.', 'PM'),
    d: d.toLocaleDateString('en-CA', { weekday: 'long', month: 'short', day: 'numeric', timeZone: 'America/Toronto' }) };
}
let clockTimer;
function loginFrame(inner) {
  clearInterval(clockTimer);
  const c = clockText();
  $('#app').innerHTML = `<main class="login">${scene()}<div class="stack">
    <section class="glass" aria-labelledby="wl">
      <div class="brand"><img src="assets/mark-navy.svg" alt="">Brass Awning</div>
      ${inner}
    </section>
    <section class="dark" aria-label="Brass Awning">
      <div><div class="t">Studio dashboard</div><div class="s">Websites, posts and Reels</div></div>
      <div class="clock"><span id="clk">${c.t}</span><small id="cld">${esc(c.d)} · Toronto</small></div>
    </section></div></main>`;
  clockTimer = setInterval(() => { const n = clockText(); const t = $('#clk'), dd = $('#cld'); if (!t) return clearInterval(clockTimer); t.textContent = n.t; dd.textContent = `${n.d} · Toronto`; }, 15000);
}
const enterBtn = (label) => `<button class="enter" type="submit"><span class="lbl">${label}<span class="chev" aria-hidden="true"><i>&gt;</i><i>&gt;</i><i>&gt;</i></span></span><span class="blob" aria-hidden="true"><b>${ICON.go}</b></span></button>`;
const enterBusy = (b, on) => { b.disabled = on; b.querySelector('b').innerHTML = on ? '<span class="spin"></span>' : ICON.go; };

function login(msg = '', ok = false) {
  loginFrame(`<div class="top"><h1 id="wl">Welcome</h1><a class="site" href="https://brassawning.com" target="_blank" rel="noopener">brassawning.com ${ICON.out}</a></div>
    <form novalidate>
      <label class="pill-in"><span class="ic">${ICON.mail}</span><span class="sr">Email address</span><input id="em" type="email" autocomplete="username" placeholder="e-mail address" value="info@brassawning.com" required></label>
      <label class="pill-in"><span class="ic">${ICON.key}</span><span class="sr">Password</span><input id="pw" type="password" autocomplete="current-password" placeholder="password" required><button type="button" class="forgot" id="fg">forgot</button></label>
      <div class="err${ok ? ' okmsg' : ''}" role="alert">${esc(msg)}</div>
      ${enterBtn('Enter dashboard')}
    </form>`);
  const f = $('form'), err = $('.err'), say = (m, good) => { err.textContent = m; err.classList.toggle('okmsg', !!good); };
  setTimeout(() => ($('#em').value ? $('#pw') : $('#em')).focus({ preventScroll: true }), 50);
  f.onsubmit = async (e) => {
    e.preventDefault(); const b = f.querySelector('.enter'), email = $('#em').value.trim(), password = $('#pw').value;
    if (!email || !password) return say(!email ? 'Type your email first.' : 'Type your password first.');
    enterBusy(b, true); say('');
    const { error } = await sb.auth.signInWithPassword({ email, password });
    if (error) { enterBusy(b, false); say(error.message === 'Invalid login credentials' ? "That email and password don't match." : error.message); $('#pw').select(); return; }
    clearInterval(clockTimer); start();
  };
  $('#fg').onclick = async () => {
    const email = $('#em').value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { say('Type your email above, then press forgot.'); $('#em').focus(); return; }
    const b = $('#fg'); b.disabled = true; b.textContent = 'sending';
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + '/' });
    b.disabled = false; b.textContent = 'forgot';
    say(error ? (error.status === 429 ? 'Too many tries. Wait a minute and press forgot again.' : error.message) : `Reset link sent to ${email}. Open it on this device.`, !error);
  };
}

// Shown after opening a password-reset link.
function newPassword() {
  loginFrame(`<div class="top"><h1 id="wl">New password</h1></div>
    <form novalidate>
      <label class="pill-in"><span class="ic">${ICON.key}</span><span class="sr">New password</span><input id="np" type="password" autocomplete="new-password" placeholder="new password" minlength="8" required></label>
      <label class="pill-in"><span class="ic">${ICON.key}</span><span class="sr">Type it again</span><input id="np2" type="password" autocomplete="new-password" placeholder="type it again" required></label>
      <div class="err" role="alert"></div>
      ${enterBtn('Save and enter')}
    </form>`);
  const f = $('form'), err = $('.err');
  $('#np').focus();
  f.onsubmit = async (e) => {
    e.preventDefault(); const a = $('#np').value, c = $('#np2').value, b = f.querySelector('.enter');
    if (a.length < 8) { err.textContent = 'Use at least 8 characters.'; return; }
    if (a !== c) { err.textContent = "Those two don't match."; return; }
    enterBusy(b, true);
    const { error } = await sb.auth.updateUser({ password: a });
    if (error) { enterBusy(b, false); err.textContent = error.message; return; }
    RECOVERY = false; clearInterval(clockTimer); toast('Password saved.'); start();
  };
}
let RECOVERY = /type=recovery/.test(location.hash);
sb.auth.onAuthStateChange((ev) => { if (ev === 'PASSWORD_RECOVERY') { RECOVERY = true; history.replaceState(null, '', location.pathname); newPassword(); } });

async function start() {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return login();
  if (RECOVERY) { history.replaceState(null, '', location.pathname); return newPassword(); }
  const { data: ok } = await sb.rpc('is_admin');
  if (ok !== true) { await sb.auth.signOut(); return login('This account is not allowed here.'); }
  USER = session.user; shell(); route(); listenQuotes();
  // Motion: sliding tab pills, rolling numbers, a soft glow on cards, magnetic main buttons (js/micro.js)
  window.MI?.init({ tabs: '.tabs', count: '.stat .v', spot: '.card', magnet: '.btn.lunar' });
}

// ---------- website quote requests arrive live: a toast, a desktop alert, a sound and a count on Leads ----------
export async function quoteBadge() {
  const { count } = await sb.from('ba_quotes').select('id', { count: 'exact', head: true }).eq('status', 'new');
  badge('quotes', count ?? 0);
}
function chime() {
  try { const a = new (window.AudioContext || window.webkitAudioContext)(), t = a.currentTime;
    [880, 1320].forEach((f, i) => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = f; o.connect(g); g.connect(a.destination); g.gain.setValueAtTime(0.0001, t + i * .16); g.gain.exponentialRampToValueAtTime(0.18, t + i * .16 + .02); g.gain.exponentialRampToValueAtTime(0.0001, t + i * .16 + .35); o.start(t + i * .16); o.stop(t + i * .16 + .4); });
  } catch { /* no sound */ }
}
const BASE_TITLE = document.title;
function listenQuotes() {
  const seen = new Set();
  sb.channel('ba-quotes').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'ba_quotes' }, ({ new: r }) => {
    if (!r || seen.has(r.id)) return; seen.add(r.id);
    const who = r.business ? `${r.name}, ${r.business}` : r.name;
    toast(`New quote request from ${who}`); chime(); quoteBadge();
    if (document.hidden) document.title = `(New request) ${BASE_TITLE}`;
    try {
      if ('Notification' in window && Notification.permission === 'granted') {
        const n = new Notification('New quote request', { body: `${who}\n${r.phone ?? ''}  ${r.email ?? ''}`.trim(), icon: 'assets/mark.svg', tag: `quote-${r.id}` });
        n.onclick = () => { window.focus(); location.hash = '#/leads'; n.close(); };
      }
    } catch { /* alerts not available */ }
    window.dispatchEvent(new CustomEvent('ba:quote', { detail: r }));
  }).subscribe();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) document.title = BASE_TITLE; });
  quoteBadge();
}
window.addEventListener('hashchange', () => USER && route());
// ?signin-preview shows the sign-in screen without touching an existing session
if (new URLSearchParams(location.search).has('signin-preview')) login(); else start();
