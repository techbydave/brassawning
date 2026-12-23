// Carousels: a batch of carousels in the 7 formats from Dave's reference video (problem + fix, list with opinion,
// never again, debunk, big shift, double benefit, relatable callout). Real photos come from Pexels / Unsplash,
// are copied into our storage, then each slide is drawn at 1080x1350 and the carousel is scheduled on Instagram.
import { sb, api, esc, header, toast, busy, upload, fmtTime, setupNote, $, $$ } from '../core.js?v=22';

const W = 1080, H = 1350;
const FONTS = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;600&display=swap';
const HANDLE = '@brassawning';
let rows = [], accounts = null;

const qOf = (s) => String(s ?? '').trim().toLowerCase();
const photo = (row, q) => row.photos?.[qOf(q)] ?? null;
const bg = (row, q, extra = '') => { const p = photo(row, q); return p ? `background:#1b1f2a url('${p.url}') center/cover no-repeat;${extra}` : `background:linear-gradient(135deg,#2b3242,#11151f);${extra}`; };
// one span per word: the image exporter paints a span that wraps onto two lines as one wrong box
const words = (t, style) => { const w = t.split(/\s+/); return w.map((x, i) => `<span style="${style}">${x}${i < w.length - 1 ? ' ' : ''}</span>`).join(''); };
const hl = (s) => esc(s).replace(/\*(.+?)\*/g, (_, t) => words(t, 'background:linear-gradient(transparent 52%,#ffe14d 52%);padding:0 3px;margin:0 -3px'));
const ul = (s) => esc(s).replace(/\*(.+?)\*/g, (_, t) => words(t, 'border-bottom:5px solid currentColor;padding-bottom:2px'));
const handle = (dark) => `<div style="position:absolute;right:44px;top:40px;display:flex;align-items:center;gap:10px;font:600 24px Inter;letter-spacing:-.2px;color:${dark ? 'rgba(255,255,255,.92)' : 'rgba(10,14,25,.62)'};${dark ? 'text-shadow:0 1px 8px rgba(0,0,0,.55)' : ''}"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="1" fill="currentColor"/></svg>${HANDLE}</div>`;
const TINTS = { lilac: 'linear-gradient(160deg,#cdb8f2,#8f74c9 55%,#6f58a8)', mint: 'linear-gradient(160deg,#d6f2e3,#8fd1b0 55%,#5aa889)', peach: 'linear-gradient(160deg,#ffe1cf,#f5ae8a 55%,#d9825e)', sky: 'linear-gradient(160deg,#d7e8ff,#93b7f0 55%,#5f86c9)', night: 'linear-gradient(160deg,#2a3555,#121a33 60%,#0a1124)' };

// ---------- one slide → HTML (1080x1350, inline styles only so the exporter draws it exactly) ----------
function slideHTML(row, s, i, total) {
  const box = (inner, style) => `<div class="cz" style="position:relative;width:${W}px;height:${H}px;overflow:hidden;font-family:Inter,sans-serif;${style}">${inner}</div>`;
  switch (s.t) {
    case 'photo': { // problem + fix / callout: full photo, label chip, caption or neon box
      const pos = s.pos === 'top' ? 'top:250px' : s.pos === 'low' ? 'bottom:170px' : 'top:50%;transform:translateY(-50%)';
      const text = s.neon
        ? `<div style="display:inline-block;max-width:860px;padding:34px 44px;border:7px solid #ffe14d;border-radius:18px;box-shadow:0 0 26px #ffd60a,0 0 70px rgba(255,214,10,.55),inset 0 0 26px rgba(255,214,10,.35);background:rgba(10,10,10,.28);color:#fff;font:800 ${s.size ?? 66}px/1.12 Inter;letter-spacing:-1.5px;text-shadow:0 2px 10px rgba(0,0,0,.6)">${esc(s.text)}</div>`
        : `<div style="display:inline-block;max-width:880px;color:#fff;font:700 ${s.size ?? 50}px/1.24 Inter;letter-spacing:-.6px;text-shadow:0 2px 3px rgba(0,0,0,.9),0 0 22px rgba(0,0,0,.65)">${esc(s.text)}</div>`;
      return box(`<div style="position:absolute;inset:0;${bg(row, s.img)}"></div>
        <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.25),rgba(0,0,0,${s.dim ?? .22}) 45%,rgba(0,0,0,.5))"></div>
        ${handle(true)}
        <div style="position:absolute;left:0;right:0;${pos};text-align:center;padding:0 90px">
          ${s.chip ? `<div style="display:inline-block;margin-bottom:26px;padding:12px 26px;border-radius:14px;background:#e5484d;color:#fff;font:700 36px Inter;letter-spacing:-.4px">${esc(s.chip)}</div><br>` : ''}${text}</div>`);
    }
    case 'rank': { // list with opinion: 1-2 photo cards with a score and a short honest opinion
      const it = s.items ?? [];
      const card = (x) => `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:22px">
        <div style="display:flex;align-items:center;gap:12px;font:800 54px Inter;color:#fff;letter-spacing:-1px;text-shadow:0 2px 12px rgba(0,0,0,.25)">${esc(x.score)}<span style="width:34px;height:34px;border-radius:50%;background:${x.good === false ? '#e5484d' : x.good === 'meh' ? '#f5a623' : '#22c55e'};border:5px solid rgba(255,255,255,.85)"></span></div>
        <div style="width:100%;height:${it.length > 1 ? 600 : 700}px;border-radius:30px;${bg(row, x.img)}border:6px solid #fff;box-sizing:border-box"></div>
        <div style="background:#fff;color:#0a0e19;border-radius:22px;padding:22px 26px;font:600 ${it.length > 1 ? 30 : 36}px/1.3 Inter;letter-spacing:-.4px;text-align:center">${esc(x.text)}</div></div>`;
      return box(`${handle(true)}${s.head ? `<div style="position:absolute;left:70px;right:70px;top:110px;text-align:center;color:#fff;font:800 50px/1.15 Inter;letter-spacing:-1px;text-shadow:0 2px 14px rgba(0,0,0,.25)">${esc(s.head)}</div>` : ''}
        <div style="position:absolute;left:70px;right:70px;top:${s.head ? 290 : 170}px;display:flex;gap:40px">${it.map(card).join('')}</div>`, `background:${TINTS[s.tint ?? row._tint] ?? TINTS.lilac}`);
    }
    case 'split': { // never again cover: before / after photos with a white caption box
      return box(`<div style="position:absolute;left:0;top:0;width:540px;height:100%;${bg(row, s.imgs?.[0])}"></div><div style="position:absolute;left:540px;top:0;width:540px;height:100%;${bg(row, s.imgs?.[1])}"></div>
        <div style="position:absolute;left:538px;top:0;width:4px;height:100%;background:#fff"></div>${handle(true)}
        ${s.labels ? `<div style="position:absolute;left:0;width:540px;top:90px;text-align:center"><span style="padding:10px 22px;border-radius:12px;background:rgba(0,0,0,.55);color:#fff;font:700 32px Inter">${esc(s.labels[0])}</span></div><div style="position:absolute;left:540px;width:540px;top:90px;text-align:center"><span style="padding:10px 22px;border-radius:12px;background:rgba(0,0,0,.55);color:#fff;font:700 32px Inter">${esc(s.labels[1])}</span></div>` : ''}
        <div style="position:absolute;left:90px;right:90px;bottom:150px;background:#fff;border-radius:24px;padding:30px 36px;color:#0a0e19;font:700 46px/1.22 Inter;letter-spacing:-.8px;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,.3)">${esc(s.text)}</div>`);
    }
    case 'claim': { // debunk: cream editorial page, the claim and the truth, with a photo
      return box(`<div style="position:absolute;left:70px;top:64px;font:700 26px Inter;color:#0a0e19;letter-spacing:-.3px">Brass Awning</div>${handle(false)}
        <div style="position:absolute;right:0;top:0;width:430px;height:100%;${bg(row, s.img)}"></div>
        <div style="position:absolute;left:70px;width:520px;top:${s.cover ? 330 : 260}px;color:#0a0e19">
          ${s.cover ? `<div style="font:800 76px/1.03 Inter;letter-spacing:-2.6px">${esc(s.title)}</div><div style="margin-top:34px;font:500 32px/1.45 Inter;color:#3c4250">${esc(s.body ?? '')}</div>`
          : `<div style="font:800 28px Inter;letter-spacing:2px">CLAIM</div><div style="margin-top:14px;font:700 54px/1.18 Inter;letter-spacing:-1.4px">${ul(s.claim)}</div>
             <div style="margin-top:70px;font:800 28px Inter;letter-spacing:2px">TRUTH</div><div style="margin-top:14px;font:500 40px/1.42 Inter;letter-spacing:-.3px;color:#23293a">${hl(s.truth)}</div>`}
        </div>`, 'background:#fbf3c4');
    }
    case 'paper': { // big shift: off-white page, serif title, yellow highlighted headings
      const p = photo(row, s.img);
      if (s.cover) return box(`${handle(false)}<div style="position:absolute;left:96px;right:96px;top:210px;font:400 108px/1.02 'Instrument Serif',serif;letter-spacing:-2px;color:#0a0e19">${esc(s.title)}</div>
        <div style="position:absolute;left:100px;top:${s.img ? 700 : 820}px;font:500 30px Inter;color:#4a5060">${esc(s.kicker ?? 'Swipe →')}</div>
        ${p ? `<div style="position:absolute;left:96px;right:96px;bottom:110px;height:430px;border-radius:24px;${bg(row, s.img)}"></div>` : ''}`, 'background:#f6f4ef');
      const big = !p; // no photo: let the words fill the page
      return box(`${handle(false)}<div style="position:absolute;left:96px;right:96px;top:${big ? 200 : 180}px;color:#0a0e19">
          <div style="display:inline;font:700 ${big ? 80 : 60}px/1.32 Inter;letter-spacing:-1.2px;background:linear-gradient(transparent 12%,#ffe14d 12%,#ffe14d 92%,transparent 92%);padding:0 8px;-webkit-box-decoration-break:clone;box-decoration-break:clone">${esc(s.head)}</div>
          <div style="margin-top:${big ? 64 : 50}px;font:400 ${big ? 52 : 42}px/1.45 Inter;letter-spacing:-.4px;color:#2a3040">${esc(s.body)}</div>
          ${s.try ? `<div style="margin-top:${big ? 70 : 50}px;font:700 ${big ? 48 : 38}px Inter">Try this:</div><div style="margin-top:18px;font:400 ${big ? 50 : 40}px/1.5 Inter;color:#2a3040">${s.try.map((x) => `· ${esc(x)}`).join('<br>')}</div>` : ''}
        </div>${p ? `<div style="position:absolute;left:96px;right:96px;bottom:100px;height:300px;border-radius:22px;${bg(row, s.img)}"></div>` : ''}
        <div style="position:absolute;left:96px;bottom:44px;font:500 24px Inter;color:#8a8f9c">${i + 1} / ${total}</div>`, 'background:#f6f4ef');
    }
    case 'doc': { // double benefit: a plain plan page people save
      const big = !s.img, cover = i === 0; // no photo: bigger words so the page doesn't look empty
      return box(`${handle(false)}<div style="position:absolute;left:96px;right:96px;top:${cover && big ? 260 : big ? 200 : 170}px;color:#14161c;font:400 ${big ? 44 : 37}px/1.55 'JetBrains Mono',monospace">
          <div style="font:600 ${cover && big ? 92 : big ? 62 : 48}px/1.12 'JetBrains Mono',monospace;letter-spacing:${cover && big ? -3 : -1}px">${esc(s.title)}</div>
          ${s.sub ? `<div style="margin-top:${cover && big ? 40 : 14}px;color:#6b7080">${esc(s.sub)}</div>` : ''}
          <div style="margin-top:${big ? 56 : 44}px">${(s.lines ?? []).map((l) => l.startsWith('# ') ? `<div style="margin-top:${big ? 40 : 26}px;font-weight:600">${esc(l.slice(2))}</div>` : `<div>${esc(l)}</div>`).join('')}</div>
          ${s.boxes ? `<div style="margin-top:50px;display:flex;gap:22px;flex-wrap:wrap">${s.boxes.map((b) => `<div style="border:3px solid #14161c;border-radius:6px;padding:18px 22px;font:600 ${big ? 38 : 32}px 'JetBrains Mono',monospace">${esc(b)}</div>`).join('<div style="align-self:center;font:600 36px Inter">→</div>')}</div>` : ''}
        </div>${s.img ? `<div style="position:absolute;left:96px;right:96px;bottom:110px;height:330px;${bg(row, s.img, 'filter:grayscale(1);')}border-radius:6px"></div>` : ''}
        <div style="position:absolute;left:96px;right:96px;bottom:44px;display:flex;justify-content:space-between;font:400 22px 'JetBrains Mono',monospace;color:#8a8f9c"><span>brassawning.com</span><span>${i + 1}/${total}</span></div>`, 'background:#ffffff');
    }
    case 'end': { // call to action that matches the carousel's look
      const dark = s.look === 'photo' || s.look === 'night';
      const look = { photo: bg(row, s.img), night: `background:${TINTS.night}`, cream: 'background:#fbf3c4', paper: 'background:#f6f4ef', doc: 'background:#fff', tint: `background:${{ lilac: '#ece4fb', mint: '#e3f6ec', peach: '#fdeadf', sky: '#e4eefc' }[row._tint] ?? '#ece4fb'}` }[s.look] ?? 'background:#f6f4ef';
      const ink = dark ? '#fff' : '#0a0e19';
      return box(`${s.look === 'photo' ? '<div style="position:absolute;inset:0;background:rgba(5,8,18,.62)"></div>' : ''}${handle(dark)}
        <div style="position:absolute;left:96px;right:96px;top:300px;color:${ink}">
          <div style="font:${s.look === 'paper' ? "400 96px/1.04 'Instrument Serif',serif" : '800 78px/1.05 Inter'};letter-spacing:-2px">${esc(s.title ?? 'Want me to check your website?')}</div>
          <div style="margin-top:60px;font:800 104px/1 Inter;letter-spacing:-4px">Comment <span style="${dark ? 'color:#ffe14d' : 'background:linear-gradient(transparent 55%,#ffe14d 55%);padding:0 6px'}">AUDIT</span></div>
          <div style="margin-top:44px;font:500 36px/1.45 Inter;opacity:.85">${esc(s.body ?? "I'll send you a free 60-second video review of your website, with the first 3 things I'd fix.")}</div>
          <div style="margin-top:56px;font:600 30px Inter;opacity:.75">Follow ${HANDLE} for a new one every day</div></div>`, look);
    }
  }
  return box(`<div style="padding:100px;font:600 40px Inter">Unknown slide</div>`, 'background:#fff');
}

// ---------- photos ----------
function queries(row) {
  const out = new Set();
  for (const s of row.slides) { if (s.img) out.add(qOf(s.img)); (s.imgs ?? []).forEach((q) => out.add(qOf(q))); (s.items ?? []).forEach((x) => x.img && out.add(qOf(x.img))); }
  return [...out];
}
async function findPhotos(row) {
  const photos = { ...(row.photos ?? {}) }, used = new Set(Object.values(photos).map((p) => p.id));
  for (const q of queries(row)) {
    if (photos[q]?.url) continue;
    const { photos: list } = await api('images', 'search', { query: q, orientation: 'portrait', n: 10 });
    const fresh = list.filter((p) => !used.has(p.id));
    const pick = fresh[0] ?? list[0];
    if (!pick) continue;
    used.add(pick.id);
    photos[q] = { ...pick, alts: list.slice(0, 8).map(({ id, url, thumb, by, source, link, dl }) => ({ id, url, thumb, by, source, link, dl })), pick: list.indexOf(pick) };
  }
  row.photos = photos;
  await sb.from('ba_carousels').update({ photos, status: row.status === 'scheduled' ? 'scheduled' : 'photos' }).eq('id', row.id);
  if (row.status !== 'scheduled') row.status = 'photos';
}
async function nextPhoto(row, q) {
  const p = row.photos?.[q]; if (!p?.alts?.length) return;
  const k = ((p.pick ?? 0) + 1) % p.alts.length;
  row.photos[q] = { ...p, ...p.alts[k], alts: p.alts, pick: k, hosted: null };
  await sb.from('ba_carousels').update({ photos: row.photos }).eq('id', row.id);
}

// ---------- draw + upload + schedule ----------
async function lib() {
  if (!document.querySelector('link[data-cz-fonts]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = FONTS; l.dataset.czFonts = '1'; document.head.appendChild(l); }
  if (!window.html2canvas) await new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js'; s.onload = res; s.onerror = () => rej(new Error("Couldn't load the image exporter.")); document.head.appendChild(s); });
  await Promise.all(["800 80px Inter", "400 80px 'Instrument Serif'", "400 30px 'JetBrains Mono'", "600 30px 'JetBrains Mono'"].map((f) => document.fonts.load(f).catch(() => {})));
}
async function hostPhotos(row) {
  const todo = Object.entries(row.photos ?? {}).filter(([, p]) => p.url && !p.hosted);
  if (!todo.length) return;
  const { urls } = await api('images', 'rehost', { items: todo.map(([, p]) => ({ url: p.url, dl: p.dl })), folder: `c/${row.id.slice(0, 8)}-${Date.now().toString(36)}` });
  todo.forEach(([q, p], i) => { if (urls[i]) row.photos[q] = { ...p, url: urls[i], hosted: true }; });
  await sb.from('ba_carousels').update({ photos: row.photos }).eq('id', row.id);
}
async function draw(row) {
  await lib(); await hostPhotos(row);
  const holder = document.createElement('div');
  holder.style.cssText = `position:fixed;left:-${W + 200}px;top:0;width:${W}px;height:${H}px;pointer-events:none`;
  document.body.appendChild(holder);
  const urls = [];
  try {
    for (const [i, s] of row.slides.entries()) {
      holder.innerHTML = slideHTML(row, s, i, row.slides.length);
      await Promise.all([...holder.querySelectorAll('[style*="url("]')].map((el) => new Promise((res) => { const m = el.getAttribute('style').match(/url\('([^']+)'\)/); if (!m) return res(); const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = im.onerror = res; im.src = m[1]; })));
      const c = await html2canvas(holder.firstElementChild, { width: W, height: H, scale: 1, useCORS: true, backgroundColor: '#ffffff', logging: false });
      const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.92));
      urls.push(await upload(`carousels/${row.id}/${i + 1}-${Date.now().toString(36)}.jpg`, blob, 'image/jpeg'));
    }
  } finally { holder.remove(); }
  row.urls = urls;
  await sb.from('ba_carousels').update({ urls, status: row.status === 'scheduled' ? 'scheduled' : 'drawn', error: null }).eq('id', row.id);
  if (row.status !== 'scheduled') row.status = 'drawn';
}
function credits(row) {
  const by = [...new Map(Object.values(row.photos ?? {}).filter((p) => p.by).map((p) => [p.by + p.source, p])).values()];
  return by.length ? `\n\nPhotos: ${by.map((p) => `${p.by} on ${p.source === 'unsplash' ? 'Unsplash' : 'Pexels'}`).join(', ')}` : '';
}
async function schedule(row) {
  if (!accounts) accounts = (await api('social', 'accounts')).accounts;
  const ig = accounts.find((a) => a.platform === 'instagram' && /brassawning/i.test(a.username)) ?? accounts.find((a) => a.platform === 'instagram');
  if (!ig) throw new Error('No Instagram account is connected in Zernio.');
  if (!row.urls?.length) await draw(row);
  const when = row.scheduled_for && Date.parse(row.scheduled_for) > Date.now() + 120000 ? row.scheduled_for : null;
  const post = await api('social', 'create', { targets: [{ platform: 'instagram', accountId: ig.id }], media: row.urls.map((url) => ({ url, type: 'image' })), caption: row.caption + credits(row), ...(when ? { when } : {}) });
  row.status = 'scheduled'; row.zernio_post_id = post.id;
  await sb.from('ba_carousels').update({ status: 'scheduled', zernio_post_id: post.id, error: null }).eq('id', row.id);
}

// ---------- page ----------
const TINT_ORDER = ['lilac', 'mint', 'peach', 'sky'];
const LABEL = { problem: 'Problem + fix', ranked: 'List with opinion', never: 'Never again', debunk: 'Debunk', shift: 'Big shift', plan: 'Double benefit', callout: 'Relatable callout' };
function card(row) {
  const k = 0.22;
  return `<div class="card cz-card" data-id="${row.id}" style="margin-bottom:16px">
    <div class="row" style="margin-bottom:10px;gap:10px"><b>#${row.n}</b><span>${esc(row.title)}</span><span class="chip">${esc(LABEL[row.format] ?? row.format)}</span><span class="spacer"></span>
      <span class="small muted">${row.scheduled_for ? fmtTime(row.scheduled_for) : ''}</span><span class="chip ${row.status === 'scheduled' ? 'ok' : row.status === 'failed' ? 'bad' : ''}">${esc(row.status)}</span></div>
    <div style="display:flex;gap:10px;overflow-x:auto;padding-bottom:6px">${row.slides.map((s, i) => `<div class="cz-wrap" style="flex:none;width:${W * k}px;height:${H * k}px;border-radius:10px;overflow:hidden;box-shadow:0 2px 10px rgba(0,0,0,.12)"><div style="transform:scale(${k});transform-origin:0 0">${slideHTML(row, s, i, row.slides.length)}</div></div>`).join('')}</div>
    ${row.error ? `<p class="small" style="color:#e5484d">${esc(row.error)}</p>` : ''}
    <div class="row" style="margin-top:10px;gap:8px">${queries(row).map((q) => `<button class="btn ghost sm" data-swap="${esc(q)}" title="Show the next photo for this">⟳ ${esc(q)}</button>`).join('')}</div></div>`;
}
async function load() {
  const { data, error } = await sb.from('ba_carousels').select('*').order('n');
  if (error) throw error;
  rows = (data ?? []).map((r, i) => ({ ...r, _tint: TINT_ORDER[i % 4] }));
}
function paint() {
  const counts = rows.reduce((m, r) => (m[r.status] = (m[r.status] ?? 0) + 1, m), {});
  $('#cz-sum').textContent = `${rows.length} carousels · ${Object.entries(counts).map(([k, v]) => `${v} ${k}`).join(' · ')}`;
  $('#cz-list').innerHTML = rows.length ? rows.map(card).join('') : '<div class="empty">No carousels yet. <button class="btn lunar sm" id="cz-load">Load the 50 planned carousels</button></div>';
  const ld = $('#cz-load');
  if (ld) ld.onclick = async (e) => {
    busy(e.target.closest('button'), true);
    try {
      const list = await (await fetch('data/carousels-batch1.json?v=1', { cache: 'no-store' })).json();
      const { error } = await sb.from('ba_carousels').insert(list);
      if (error) throw error;
      await load(); paint(); toast(`${list.length} carousels loaded.`);
    } catch (err) { toast(err.message, true); busy(e.target.closest('button'), false); }
  };
}
async function runAll(btn, fn, label) {
  busy(btn, true); let done = 0, failed = 0;
  for (const row of rows) {
    try { const r = await fn(row); if (r !== false) done++; }
    catch (e) { failed++; row.error = e.message; row.status = row.status === 'scheduled' ? row.status : 'failed'; await sb.from('ba_carousels').update({ error: e.message, status: row.status }).eq('id', row.id); }
    $('#cz-prog').textContent = `${label}: ${done} done${failed ? `, ${failed} failed` : ''} of ${rows.length}`;
  }
  busy(btn, false); paint(); toast(`${label}: ${done} done${failed ? `, ${failed} failed` : ''}.`, !!failed);
}
export async function render(v) {
  v.innerHTML = header('<em>Carousels.</em>', 'A batch of carousels in 7 proven formats, with real photos, scheduled one a day.', `<button class="btn ghost" id="cz-find">Find photos</button><button class="btn ghost" id="cz-draw">Draw slides</button><button class="btn lunar" id="cz-go">Schedule all</button>`)
    + `<p class="small muted" id="cz-sum"></p><p class="small" id="cz-prog"></p><div id="cz-list"><div class="empty"><span class="spin"></span></div></div>`;
  try { await lib(); await load(); paint(); } catch (e) { $('#cz-list').innerHTML = setupNote(e); return; }
  $('#cz-find').onclick = (e) => runAll(e.target.closest('button'), async (r) => { if (queries(r).every((q) => r.photos?.[q]?.url)) return false; await findPhotos(r); }, 'Photos');
  $('#cz-draw').onclick = (e) => runAll(e.target.closest('button'), async (r) => { if (r.status === 'scheduled') return false; await draw(r); }, 'Drawn');
  $('#cz-go').onclick = (e) => runAll(e.target.closest('button'), async (r) => { if (r.status === 'scheduled') return false; if (!queries(r).every((q) => r.photos?.[q]?.url)) await findPhotos(r); await schedule(r); }, 'Scheduled');
  $('#cz-list').onclick = async (e) => {
    const b = e.target.closest('[data-swap]'); if (!b) return;
    const row = rows.find((r) => r.id === b.closest('.cz-card').dataset.id); if (!row || row.status === 'scheduled') return toast(row ? 'Already scheduled.' : 'Not found.', !!row);
    busy(b, true); try { await nextPhoto(row, b.dataset.swap); row.urls = []; b.closest('.cz-card').outerHTML = card(row); } catch (err) { toast(err.message, true); busy(b, false); }
  };
}
// exposed for automation from the browser console
window.__cz = { rows: () => rows, findPhotos, draw, schedule, slideHTML, reload: async () => { await load(); paint(); } };
