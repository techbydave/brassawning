// Carousels: a batch of carousels in the 7 formats from Dave's reference video (problem + fix, list with opinion,
// never again, debunk, big shift, double benefit, relatable callout). Real photos come from Pexels / Unsplash,
// are copied into our storage, then each slide is drawn at 1080x1350 and the carousel is scheduled on Instagram.
import { sb, api, esc, header, toast, busy, upload, fmtTime, setupNote, $, $$ } from '../core.js?v=40';

const W = 1080, H = 1350;
const FONTS = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Barlow+Condensed:wght@700;800&display=swap';
const HANDLE = '@brassawning';
let rows = [], accounts = null;

const qOf = (s) => String(s ?? '').trim().toLowerCase();
const photo = (row, q) => row.photos?.[qOf(q)] ?? null;
const bg = (row, q, extra = '') => { const p = photo(row, q); return p ? `background:#131d3b url('${p.url}') center/cover no-repeat;${extra}` : `background:linear-gradient(135deg,#1c2a52,#0a1124);${extra}`; };
// one span per word: the image exporter paints a span that wraps onto two lines as one wrong box
const words = (t, style) => { const w = t.split(/\s+/); return w.map((x, i) => `<span style="${style}">${x}${i < w.length - 1 ? ' ' : ''}</span>`).join(''); };

// ---------- Brass Awning look: midnight navy + lunar silver, the same palette as brassawning.com ----------
const C = { n950: '#060b19', n900: '#0a1124', n800: '#131d3b', n700: '#1c2a52', n600: '#2a3a68', s50: '#f6f7f9', s100: '#eceef2', s200: '#dfe2e8', s300: '#c6ccd6', s400: '#a8b0bd', s500: '#8a93a4', s600: '#6b7486', ink: '#0a1124', dim: '#4a5266' };
const LUNAR = 'linear-gradient(135deg,#ffffff 0%,#d9dee6 28%,#f4f6f9 46%,#b3bac7 72%,#eef1f5 100%)';
const NAVY = `linear-gradient(165deg,${C.n800} 0%,${C.n900} 52%,${C.n950} 100%)`;
const PAPER = `linear-gradient(180deg,#f8f9fb 0%,${C.s100} 100%)`;
const DISP = "'Barlow Condensed',Inter,sans-serif";
const hl = (s) => esc(s).replace(/\*(.+?)\*/g, (_, t) => words(t, `font-weight:700;color:#fff;border-bottom:4px solid ${C.s400}`));
const ul = (s) => esc(s).replace(/\*(.+?)\*/g, (_, t) => words(t, `border-bottom:5px solid ${C.n600};padding-bottom:1px`));
const mark = (size, dark) => `<svg width="${size}" height="${size}" viewBox="0 0 40 40"><path d="M6 30A24 24 0 0 1 30 6" fill="none" stroke="${dark ? '#dfe2e8' : C.n900}" stroke-width="7" stroke-linecap="round"/><circle cx="31" cy="29" r="4.4" fill="${dark ? '#ffffff' : C.n600}"/></svg>`;
const pad2 = (n) => String(n).padStart(2, '0');

// header (brand + page number) and footer (progress + swipe) on every slide
function chrome(i, total, dark, onPhoto = false) {
  const ink = dark ? 'rgba(255,255,255,.94)' : C.ink, soft = dark ? 'rgba(223,226,232,.7)' : C.s600;
  const shade = onPhoto ? 'text-shadow:0 1px 10px rgba(0,0,0,.55);' : '';
  const bar = Array.from({ length: total }, (_, k) => `<div style="width:${k === i ? 54 : 22}px;height:6px;border-radius:3px;background:${k === i ? (dark ? '#ffffff' : C.n900) : (dark ? 'rgba(255,255,255,.28)' : 'rgba(10,17,36,.16)')}"></div>`).join('');
  const last = i === total - 1;
  return `<div data-ch style="position:absolute;left:72px;right:72px;top:58px;display:flex;align-items:center;justify-content:space-between;${shade}">
      <div style="display:flex;align-items:center;gap:14px;font:700 27px Inter;letter-spacing:-.4px;color:${ink}">${mark(34, dark)}Brass Awning</div>
      <div style="font:600 25px Inter;letter-spacing:.5px;color:${soft}">${pad2(i + 1)} / ${pad2(total)}</div></div>
    <div data-ch style="position:absolute;left:72px;right:72px;bottom:62px;display:flex;align-items:center;justify-content:space-between">
      <div style="display:flex;gap:8px;align-items:center">${bar}</div>
      <div style="font:600 25px Inter;color:${soft};${shade}">${last ? HANDLE : i === 0 ? 'Swipe →' : 'Keep going →'}</div></div>`;
}
const pill = (text, dark) => `<div style="display:inline-block;padding:11px 24px;border-radius:999px;background:${dark ? LUNAR : C.n900};color:${dark ? C.n900 : '#fff'};font:700 28px Inter;letter-spacing:-.2px">${text}</div>`;
const shot = (row, q, h, extra = '') => `<div style="height:${h}px;border-radius:30px;${bg(row, q)}border:2px solid rgba(198,204,214,.28);box-sizing:border-box;${extra}"></div>`;
const KICK = { problem: 'Website fixes', ranked: 'Rated honestly', never: 'Never again', debunk: 'Myth vs truth', shift: 'Save this', plan: 'Save this plan', callout: 'Read this' };

function slideHTML(row, s, i, total) {
  const box = (inner, style) => `<div class="cz" style="position:relative;width:${W}px;height:${H}px;overflow:hidden;font-family:Inter,sans-serif;${style}">${inner}</div>`;
  const dark = (inner, onPhoto) => box(inner + chrome(i, total, true, onPhoto), `background:${NAVY}`);
  const light = (inner) => box(inner + chrome(i, total, false), `background:${PAPER}`);
  const body = 'position:absolute;left:72px;right:72px';
  switch (s.t) {
    case 'photo': {
      if (s.neon || i === 0) { // cover: full photo, navy fade, big condensed title
        return box(`<div style="position:absolute;inset:0;${bg(row, s.img)}"></div>
          <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(6,11,25,.55) 0%,rgba(6,11,25,0) 22%,rgba(6,11,25,.15) 42%,rgba(6,11,25,.88) 70%,${C.n950} 100%)"></div>
          <div style="${body};bottom:150px">${pill(KICK[row.format] ?? 'Brass Awning', true)}
            <div style="margin-top:28px;font:800 ${s.text.length > 48 ? 104 : 120}px/.9 ${DISP};text-transform:uppercase;letter-spacing:-.5px;color:#fff">${esc(s.text)}</div></div>
          ${chrome(i, total, true, true)}`, `background:${C.n950}`);
      }
      const fix = /^fix:\s*/i.test(s.text), text = s.text.replace(/^fix:\s*/i, '');
      return dark(`<div style="${body};top:150px">${shot(row, s.img, s.chip ? 710 : 800)}</div>
        <div style="${body};top:${s.chip ? 896 : 990}px">
          ${s.chip ? `<div style="display:flex;align-items:center;gap:16px"><div style="font:800 64px/1 ${DISP};color:${C.s400}">${pad2(i)}</div>${pill(esc(s.chip), true)}</div>` : ''}
          <div style="margin-top:${s.chip ? 30 : 0}px;font:${s.chip ? 600 : 700} ${s.chip ? 46 : 56}px/1.24 Inter;letter-spacing:-.8px;color:#fff">${fix ? `<span style="color:${C.s400}">Fix: </span>` : ''}${esc(text)}</div></div>`);
    }
    case 'rank': {
      const x = (s.items ?? [])[0] ?? {};
      const v = x.good === false ? ['Skip it', '#ff7a7a'] : x.good === 'meh' ? ['It depends', '#f5c451'] : ['Worth it', '#4ade80'];
      return dark(`<div style="${body};top:150px;display:flex;align-items:flex-end;justify-content:space-between">
          <div style="font:800 168px/.82 ${DISP};color:#fff;letter-spacing:-2px">${esc(String(x.score ?? '').replace(/\/10$/, ''))}<span style="font-size:70px;color:${C.s500}">/10</span></div>
          <div style="display:flex;align-items:center;gap:12px;padding:14px 26px;border-radius:999px;background:${C.n700};border:2px solid rgba(198,204,214,.25);font:700 30px Inter;color:${C.s100}"><span style="width:18px;height:18px;border-radius:50%;background:${v[1]}"></span>${v[0]}</div></div>
        <div style="${body};top:340px">${shot(row, x.img, 640)}</div>
        <div style="${body};top:1010px;padding:30px 36px;border-radius:26px;background:${C.n800};border:2px solid rgba(198,204,214,.18);font:600 40px/1.3 Inter;letter-spacing:-.5px;color:#fff">${esc(x.text)}</div>`);
    }
    case 'split': {
      const lab = (t, on) => `<div style="position:absolute;left:22px;bottom:22px;padding:10px 22px;border-radius:999px;background:${on ? LUNAR : 'rgba(6,11,25,.78)'};color:${on ? C.n900 : '#fff'};font:700 28px Inter">${esc(t)}</div>`;
      return dark(`<div style="${body};top:150px;display:flex;gap:20px">
          <div style="position:relative;flex:1">${shot(row, s.imgs?.[0], 680, 'filter:grayscale(.6);')}${s.labels ? lab(s.labels[0], false) : ''}</div>
          <div style="position:relative;flex:1">${shot(row, s.imgs?.[1], 680)}${s.labels ? lab(s.labels[1], true) : ''}</div></div>
        <div style="${body};top:874px">${pill(KICK.never, true)}<div style="margin-top:24px;font:800 92px/.92 ${DISP};text-transform:uppercase;color:#fff">${esc(s.text)}</div></div>`);
    }
    case 'claim': {
      if (s.cover) return light(`<div style="${body};top:150px">${shot(row, s.img, 560)}</div>
        <div style="${body};top:756px">${pill(KICK.debunk, false)}
          <div style="margin-top:24px;font:800 ${s.title.length > 44 ? 88 : 100}px/.92 ${DISP};text-transform:uppercase;color:${C.ink}">${esc(s.title)}</div>
          <div style="margin-top:22px;font:500 32px/1.4 Inter;color:${C.dim}">${esc(s.body ?? '')}</div></div>`);
      return light(`<div style="${body};top:150px">${shot(row, s.img, 420)}</div>
        <div style="${body};top:606px;padding:30px 36px;border-radius:26px;background:#fff;border:2px solid ${C.s200}">
          <div style="display:flex;align-items:center;gap:12px;font:700 26px Inter;color:#c2412d"><span style="width:30px;height:30px;border-radius:50%;background:#fde4df;color:#c2412d;font:800 22px/30px Inter;text-align:center">✕</span>Myth</div>
          <div style="margin-top:14px;font:700 46px/1.2 Inter;letter-spacing:-1px;color:${C.ink}">${ul(s.claim)}</div></div>
        <div style="${body};top:${s.claim.length > 34 ? 880 : 830}px;padding:32px 36px;border-radius:26px;background:${C.n900}">
          <div style="display:flex;align-items:center;gap:12px;font:700 26px Inter;color:${C.s200}"><span style="width:30px;height:30px;border-radius:50%;background:${C.s200};color:${C.n900};font:800 22px/30px Inter;text-align:center">✓</span>Truth</div>
          <div style="margin-top:14px;font:500 ${s.truth.length > 110 ? 36 : 39}px/1.42 Inter;letter-spacing:-.3px;color:#fff">${hl(s.truth)}</div></div>`);
    }
    case 'paper': {
      if (s.cover) return light(`<div style="${body};top:170px">${pill(KICK[row.format] ?? 'Save this', false)}
          <div style="margin-top:28px;font:800 ${s.title.length > 50 ? 112 : 124}px/.9 ${DISP};text-transform:uppercase;color:${C.ink}">${esc(s.title)}</div></div>
        ${photo(row, s.img) ? `<div style="${body};bottom:150px">${shot(row, s.img, 380)}</div>` : ''}`);
      return light(`<div style="${body};top:140px;bottom:140px;display:flex;flex-direction:column;justify-content:center">
          <div style="font:800 150px/.8 ${DISP};color:${C.s300}">${pad2(i)}</div>
          <div style="margin-top:26px;font:800 98px/.92 ${DISP};text-transform:uppercase;color:${C.ink}">${esc(s.head)}</div>
          <div style="margin-top:32px;font:400 45px/1.42 Inter;letter-spacing:-.3px;color:#2a3040">${esc(s.body)}</div>
          ${s.try ? `<div style="margin-top:56px;padding:34px 38px;border-radius:28px;background:${C.n900}">
            <div style="font:700 28px Inter;color:${C.s300}">Try this</div>
            ${s.try.map((t) => `<div style="margin-top:18px;display:flex;gap:18px;font:600 41px/1.3 Inter;color:#fff"><span style="flex:none;width:40px;height:40px;margin-top:4px;border-radius:12px;background:${C.s200};color:${C.n900};font:800 26px/40px Inter;text-align:center">✓</span><span>${esc(t)}</span></div>`).join('')}</div>` : ''}</div>`);
    }
    case 'doc': {
      if (i === 0) return light(`<div style="${body};top:170px">${pill(KICK.plan, false)}
          <div style="margin-top:28px;font:800 ${s.title.length > 34 ? 124 : 136}px/.9 ${DISP};text-transform:uppercase;color:${C.ink}">${esc(s.title.replace(/\.$/, ''))}</div>
          <div style="margin-top:36px;font:500 40px/1.45 Inter;letter-spacing:-.3px;color:${C.dim}">${esc((s.lines ?? []).join(' ').replace(/^./, (c) => c.toUpperCase()))}</div></div>
        ${s.boxes ? `<div style="${body};bottom:150px;display:flex;gap:16px">${s.boxes.map((b, k) => { const on = k === s.boxes.length - 1; return `<div style="flex:1;padding:26px 28px 30px;border-radius:26px;background:${on ? C.n900 : '#fff'};border:2px solid ${on ? C.n900 : C.s200}">
            <div style="font:800 64px/1 ${DISP};color:${on ? C.s400 : C.s300}">${pad2(k + 1)}</div><div style="margin-top:14px;font:700 38px Inter;letter-spacing:-.5px;color:${on ? '#fff' : C.ink}">${esc(b)}</div></div>`; }).join('')}</div>` : ''}`);
      const parts = []; let cur = null;
      for (const l of s.lines ?? []) { if (l.startsWith('# ')) { cur = { h: l.slice(2), items: [] }; parts.push(cur); } else { if (!cur) { cur = { h: '', items: [] }; parts.push(cur); } cur.items.push(l); } }
      const cnt = (s.lines ?? []).reduce((n, l) => n + (l.length > 34 ? 2 : 1), 0);
      const fs = cnt <= 3 ? 60 : cnt <= 5 ? 52 : cnt <= 7 ? 46 : 42, cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
      return light(`<div style="${body};top:140px;bottom:140px;display:flex;flex-direction:column;justify-content:center">
          <div style="font:800 ${cnt <= 7 ? 150 : 110}px/.8 ${DISP};color:${C.s300};margin-bottom:26px">${pad2(i)}</div>
          <div style="font:800 ${s.title.length > 26 ? 92 : 120}px/.92 ${DISP};text-transform:uppercase;color:${C.ink}">${esc(s.title.replace(/\.$/, ''))}</div>
          <div style="margin-top:44px;display:flex;flex-direction:column;gap:26px">${parts.map((p) => `<div style="padding:30px 36px 34px;border-radius:26px;background:#fff;border:2px solid ${C.s200}">
            ${p.h ? `<div style="font:700 ${Math.round(fs * .66)}px Inter;color:${C.n600};text-transform:capitalize;margin-bottom:4px">${esc(p.h)}</div>` : ''}
            ${p.items.map((t) => `<div style="margin-top:${Math.round(fs * .4)}px;display:flex;gap:${Math.round(fs * .45)}px;font:500 ${fs}px/1.28 Inter;letter-spacing:-.5px;color:${C.ink}"><span style="flex:none;width:${Math.round(fs * .8)}px;height:${Math.round(fs * .8)}px;margin-top:${Math.round(fs * .22)}px;border-radius:${Math.round(fs * .2)}px;border:3px solid ${C.n900};box-sizing:border-box"></span><span>${esc(cap(t.replace(/^\[\s?\]\s*/, '')))}</span></div>`).join('')}</div>`).join('')}</div></div>`);
    }
    case 'end': { // every carousel ends the same way: a follow card for more, plus the free audit
      return dark(`<div style="${body};top:170px">
          <div style="font:800 ${(s.title ?? '').length > 40 ? 96 : 108}px/.92 ${DISP};text-transform:uppercase;color:#fff">${esc(s.title ?? 'Want me to check your website?')}</div>
          <div style="margin-top:34px;display:flex;align-items:center;gap:18px;font:600 36px/1.35 Inter;color:${C.s200}">Comment <span style="padding:6px 18px;border-radius:12px;background:${LUNAR};color:${C.n900};font:800 38px Inter;letter-spacing:1px">AUDIT</span> for a free website review</div>
          <div style="margin-top:44px;display:flex;flex-direction:column;gap:18px">${["A 60-second video of your site", "The first 3 things I'd fix", "It's free"].map((t) => `<div style="display:flex;align-items:center;gap:18px;font:500 34px Inter;color:${C.s100}"><span style="flex:none;width:40px;height:40px;border-radius:12px;background:${C.n700};border:2px solid rgba(198,204,214,.3);color:${C.s200};font:800 24px/36px Inter;text-align:center;box-sizing:border-box">✓</span>${t}</div>`).join('')}</div></div>
        <div style="${body};bottom:150px;padding:40px 40px 44px;border-radius:34px;background:${C.n800};border:2px solid rgba(198,204,214,.22)">
          <div style="display:flex;align-items:center;gap:26px">
            <div style="width:124px;height:124px;border-radius:50%;background:${C.n950};border:3px solid ${C.s300};display:flex;align-items:center;justify-content:center">${mark(64, true)}</div>
            <div><div style="font:800 44px Inter;letter-spacing:-1px;color:#fff">${HANDLE}</div><div style="margin-top:6px;font:500 30px/1.35 Inter;color:${C.s300}">Website tips for small businesses.<br>A new one every day.</div></div></div>
          <div style="margin-top:34px;padding:26px 0;border-radius:20px;background:${LUNAR};text-align:center;font:800 42px Inter;letter-spacing:-.5px;color:${C.n900}">Follow for more</div></div>`);
    }
  }
  return light(`<div style="${body};top:200px;font:600 40px Inter">Unknown slide</div>`);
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
  await Promise.all(["800 80px Inter", "700 40px Inter", "600 40px Inter", "500 40px Inter", "400 40px Inter", "800 80px 'Barlow Condensed'"].map((f) => document.fonts.load(f).catch(() => {})));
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
