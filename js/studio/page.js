// Studio page engine: turns a page (plain JSON: theme + sections) into one HTML file.
// The AI and the editor only change the JSON; layout, type, light and motion live here. The base CSS is the finished,
// still page. The runtime adds motion on top by writing scroll progress into --p, so a page with no JavaScript,
// reduced motion or an old browser is always complete and readable.
import { LIB, ART_IDS, BASE, fileOf, isCut } from './library.js?v=5';
import { THEMES, FONTS } from './themes.js?v=5';
import { RUNTIME, EDITOR } from './runtime.js?v=5';
import { css } from './style.js?v=5';

export const TYPES = {
  hero: 'Hero', drift: 'Drifting photo wall', scene: 'Full-screen photo', statement: 'Big statement', panels: 'Opening panels', stack: 'Stacking cards', rail: 'Sideways gallery', feature: 'Picture and text',
  grid: 'Feature grid', steps: 'Steps', list: 'List with prices or times', plans: 'Plans', ticker: 'Moving line', faq: 'Questions', contact: 'Contact form',
  bento: 'Bento tiles', marquee: 'Giant moving words', arches: 'Arched windows', columns: 'Photo columns',
};
export const LAYOUTS = ['depth', 'float', 'cinema', 'mask', 'spotlight', 'slices', 'tunnel', 'orbit', 'liquid', 'particles', 'split', 'glow', 'arch', 'sky', 'marquee', 'paper', 'doors', 'bento'];
// Layouts that put one giant word behind or between the pictures (the word comes from `word`, else from the title).
const WORDY = ['glow', 'marquee', 'doors'];
export { ART_IDS, LIB };
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const str = (v, n = 400) => (typeof v === 'string' || typeof v === 'number' ? String(v) : '').replace(/\s+/g, ' ').trim().slice(0, n);
const HEX = /^#[0-9a-f]{6}$/i;
const lum = (h) => { const x = parseInt(h.slice(1), 16), c = [x >> 16, (x >> 8) & 255, x & 255].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
export const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const best = (bg, ...o) => o.find((c) => contrast(c, bg) >= 4.5) ?? o.slice().sort((a, b) => contrast(b, bg) - contrast(a, bg))[0];
const link = (h) => { const u = str(h, 500); return /^(https?:\/\/|mailto:|tel:|#[\w-]*$)/i.test(u) ? u : '#contact'; };
const pic = (u) => (/^https:\/\/[^\s"'<>\\]+$/i.test(String(u ?? '')) ? String(u) : '');
export const newId = () => Math.random().toString(36).slice(2, 8);

const mix = (a, b, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
// A page may carry its own palette. bg and ink are needed; the rest falls back to them.
function paint(c) {
  if (!c || !HEX.test(c.bg ?? '') || !HEX.test(c.ink ?? '')) return null; const o = { bg: c.bg, ink: c.ink };
  for (const k of ['ac', 'pn', 'g1', 'g2', 'g3']) if (HEX.test(c[k] ?? '')) o[k] = c[k];
  if (Number.isFinite(c.r)) o.r = Math.max(0, Math.min(40, c.r)); return o;
}
// Cleans anything (AI output, an old save) into a page the renderer can trust.
const LISTY = { ticker: 14, panels: 6, stack: 6, rail: 8, grid: 7, steps: 6, list: 24, plans: 4, faq: 10, bento: 7, marquee: 8, arches: 4, columns: 9 };
export const MAX_SECTIONS = 20;
export function clean(p) {
  const x = p && typeof p === 'object' ? p : {};
  const out = { v: 2, name: str(x.name, 60) || 'Untitled', theme: THEMES[x.theme] ? x.theme : 'slate', motion: ['full', 'calm', 'off'].includes(x.motion) ? x.motion : 'full',
    accent: HEX.test(x.accent ?? '') ? x.accent : '', font: Object.hasOwn(FONTS, x.font ?? '') ? x.font : '', colors: paint(x.colors), cta: str(x.cta, 28), tagline: str(x.tagline, 120), email: str(x.email, 120), phone: str(x.phone, 40), address: str(x.address, 160),
    seo: { title: str(x.seo?.title, 70), description: str(x.seo?.description, 170) }, sections: [] };
  const ids = new Set();
  for (const s of (Array.isArray(x.sections) ? x.sections : []).slice(0, MAX_SECTIONS)) {
    const c = cleanSection(s); if (!c) continue;
    if (ids.has(c.id)) c.id = newId(); ids.add(c.id); out.sections.push(c);
  }
  return out;
}
export function cleanSection(s) {
  if (!s || !Object.hasOwn(TYPES, s.type)) return null;
  const c = { id: /^[a-z0-9]{3,12}$/.test(s.id ?? '') ? s.id : newId(), type: s.type };
  if (s.type === 'hero') c.layout = LAYOUTS.includes(s.layout) ? s.layout : 'cinema';
  for (const [k, n] of [['title', 140], ['body', 600], ['text', 420], ['cta', 32], ['cta2', 32], ['note', 160]]) if (s[k] != null && str(s[k], n)) c[k] = str(s[k], n);
  if (s.href) c.href = link(s.href);
  if (s.type === 'hero' && WORDY.includes(c.layout) && str(s.word, 16)) c.word = str(s.word, 16);
  if (s.flip) c.flip = true;
  Object.assign(c, media(s));
  if (LISTY[s.type]) c.items = (Array.isArray(s.items) ? s.items : []).slice(0, LISTY[s.type]).map((i) => (typeof i === 'string' ? { title: str(i, 80) } : { ...media(i ?? {}), ...Object.fromEntries([['title', 90], ['body', 360], ['meta', 40], ['per', 24], ['cta', 32]].map(([k, n]) => [k, str(i?.[k], n)]).filter(([, v]) => v)), ...(Array.isArray(i?.points) ? { points: i.points.map((q) => str(q, 90)).filter(Boolean).slice(0, 7) } : {}) })).filter((i) => i.title);
  if (LISTY[s.type] && !c.items.length) return null;
  if (['hero', 'drift'].includes(s.type) && Array.isArray(s.arts)) { c.arts = s.arts.filter((a) => ART_IDS.includes(a) && isCut(a) === (c.layout === 'float')).slice(0, 10); if (!c.arts.length) delete c.arts; }
  if (c.layout === 'float' && !c.img && !c.arts) { if (isCut(c.art)) c.arts = [c.art]; else c.layout = 'cinema'; }
  if (c.layout === 'depth' && !c.img && !isCut(c.art)) c.layout = 'cinema'; // only a cut-out object can break through the type
  if (s.type === 'statement' && !c.text) c.text = c.title || c.body || 'Say one clear thing here.';
  if (!c.title && !['ticker', 'marquee', 'statement', 'hero', 'scene', 'drift'].includes(s.type)) c.title = TYPES[s.type];
  if (!c.title && (s.type === 'hero' || s.type === 'scene')) c.title = 'Your headline goes here';
  return c;
}
const media = (s) => ({ ...(ART_IDS.includes(s.art) ? { art: s.art } : {}), ...(pic(s.img) ? { img: pic(s.img) } : {}), ...(str(s.alt, 140) ? { alt: str(s.alt, 140) } : {}) });
// Library pictures still on the page (used by Publish to pack them, and to warn that they are samples).
// Wide objects would hide most of a two-word headline, so its longest word is drawn again in front of them.
const WIDE = ['burger', 'shades', 'armchair', 'camera', 'vinyl', 'clapper', 'disco', 'trophy', 'planet', 'phone3', 'roller'], DARK = ['camera', 'vinyl', 'clapper'];
const front = (s, t) => { const w = (s.title ?? '').split(' '); if (s.img || w.length !== 2 || !WIDE.includes(s.art) || (DARK.includes(s.art) && contrast(t.ink, '#000000') < 6)) return ''; const k = w[0].length > w[1].length ? 0 : 1; return `<div class="fwd" aria-hidden="true" style="--n:${Math.max(4, s.title.length)}">${w.map((x, i) => `<span${i === k ? '' : ' class="no"'}>${esc(x)}</span>`).join(' ')}</div>`; };
export function pictures(page) { const got = new Set(); for (const s of clean(page).sections) for (const o of [s, ...(s.items ?? [])]) { if (o.art && !o.img && !(o === s && ['liquid', 'particles', 'orbit', 'float', 'tunnel'].includes(s.layout))) got.add(o.art); if (o === s) wallOf(s).forEach((a) => got.add(a)); } return [...got]; }
// every library picture a multi-picture section really shows
const wallOf = (s) => (['orbit', 'tunnel'].includes(s.layout) || s.type === 'drift' ? ringOf(s) : s.layout === 'float' && !s.img ? s.arts ?? [] : s.layout === 'spotlight' && s.arts ? s.arts.slice(0, 1) : ['bento', 'paper'].includes(s.layout) && s.arts ? s.arts.slice(0, s.layout === 'bento' ? 3 : 1) : []);
const FLOAT = [[-3, 9, 23, 1.2, -12, 0], [79, 6, 25, 0.7, 10, 0], [78, 52, 20, 1.7, 22, 1], [7, 57, 18, 1.5, -24, 1], [43, 9, 11, 0.5, 30, 0], [57, 73, 14, 1, -14, 0], [34, 78, 8, 0.6, 12, 0]];
const FLY = [[-31, -17], [30, 14], [-25, 21], [33, -20], [-37, 3], [24, 25], [-19, -27], [37, -2], [-30, 17], [22, -25]];
const ringOf = (s) => (s.arts?.length >= 5 ? s.arts : ['sgold', 'court', 'still', 'florist', 'chrome', 'cup_a', 'house', 'speaker_a']);

export function themeOf(p) {
  const t = { ...THEMES[p.theme] }, c = p.colors;
  if (p.font && FONTS[p.font]) Object.assign(t, FONTS[p.font]);
  if (c) Object.assign(t, { bg: c.bg, ink: contrast(c.bg, c.ink) >= 4.5 ? c.ink : best(c.bg, '#ffffff', '#0b0b0b'), ac: c.ac ?? c.ink, pn: c.pn ?? c.ink, r: c.r ?? t.r, glow: [c.bg, c.g1 ?? c.ac ?? c.ink, c.g2 ?? c.ac ?? c.ink, c.g3 ?? c.pn ?? c.bg] });
  if (c) t.glow = t.glow.map((g) => { for (let k = 0; k < 10 && contrast(g, t.ink) < 4.5; k++) g = mix(g, t.bg, 0.2); return g; }); // text sits on the moving light, so it never gets close to the text colour
  if (p.accent) t.ac = p.accent;
  t.dark = lum(t.bg) < 0.2;
  t.on = best(t.ac, t.bg, t.ink, '#ffffff', '#000000'); t.pi = best(t.pn, t.bg, t.ink, '#ffffff', '#000000');
  t.link = contrast(t.ac, t.bg) >= 4.5 ? t.ac : t.ink; t.gi = !c && lum(t.glow[0]) < 0.3 ? '#ffffff' : t.ink;
  return t;
}

export function render(page, { edit = false, still = false, jump = '', base = BASE } = {}) {
  const p = clean(page), t = themeOf(p);
  const E = (path) => (edit ? ` data-e="${path}"` : ''), M = (path) => (edit ? ` data-m="${path}"` : '');
  const T = (tag, v, path, cls = '') => (v ? `<${tag}${cls ? ` class="${cls}"` : ''}${E(path)}>${esc(v)}</${tag}>` : '');
  const src = (id) => base + fileOf(id);
  const im = (o, eager) => (o.img || o.art ? `<img src="${esc(o.img || src(o.art))}" alt="${esc(o.alt || (o.img ? o.title : LIB[o.art][0]) || '')}"${!o.img && isCut(o.art) ? ' class="cut"' : ''}${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">` : '<span class="lit" aria-hidden="true"></span>');
  const fig = (o, path, { p: pr = 'through', cls = '', eager = false } = {}) => `<div class="fig${cls ? ' ' + cls : ''}"${pr ? ` data-p="${pr}"` : ''}${M(path)}>${im(o, eager)}</div>`;
  const words = (v) => (edit ? esc(v) : v.split(' ').map((w, i) => `<span class="ln" style="--i:${i}"><span>${esc(w)}</span></span>`).join(' '));
  const acts = (s, b) => (s.cta || s.cta2 ? `<div class="acts">${s.cta ? `<a class="b" href="${esc(link(s.href))}"${E(b + '.cta')}>${esc(s.cta)}</a>` : ''}${s.cta2 ? `<a class="b o" href="#${esc(p.sections[1]?.id ?? 'contact')}"${E(b + '.cta2')}>${esc(s.cta2)}</a>` : ''}</div>` : '');
  const IN = (d = 0) => (edit ? '' : ` data-in style="--d:${d}"`);
  // One unbroken line fits the screen: the longest word (or the whole short title) sets the size.
  const fit = (v, wide) => { const w = String(v).split(' '); return Math.max(4, wide ? v.length : Math.max(...w.map((x) => x.length))); };

  const lines = (v) => { let n = 1, c = 0; for (const w of String(v).split(' ')) { if (c && c + w.length + 1 > 13) { n++; c = 0; } c += w.length + 1; } return n; };

  // The heroes from the website Reels: product glow, arched window, sky, giant words, editorial, sliding doors, bento.
  const showHero = (s, b, id, h1, lead, foot) => {
    const word = s.word || (s.layout === 'marquee' ? s.title : String(s.title ?? '').split(' ').sort((x, y) => y.length - x.length)[0]) || '';
    const W = (cls) => `<p class="${cls}" style="--n:${Math.max(3, word.length)}"${edit ? E(b + '.word') : ' aria-hidden="true"'}>${esc(word)}</p>`;
    const pic = (a, i) => (a ? im({ art: a }) : '<span class="lit" aria-hidden="true"></span>');
    switch (s.layout) {
      case 'glow': return `<section class="hero glow" ${id} data-p="leave"><div class="halo" aria-hidden="true"></div>${W('gw')}<div class="w gin"><div class="gtx">${h1}${lead}${acts(s, b)}</div><div class="gfig"${M(b)}>${im(s, true)}</div></div></section>`;
      case 'arch': return `<section class="hero arch" ${id} data-p="leave"><div class="w ain"><div class="atx">${h1}${lead}${acts(s, b)}</div></div><div class="afig"${M(b)}>${im(s, true)}</div></section>`;
      case 'sky': return `<section class="hero sky" ${id} data-p="leave"><div class="sfig"${M(b)}>${im(s, true)}</div><i class="cl cl1" aria-hidden="true"></i><i class="cl cl2" aria-hidden="true"></i><div class="w stx">${h1}</div>${foot}</section>`;
      case 'marquee': { const r = (k) => Array.from({ length: 6 }, (_, j) => `<span${(j + k) % 2 ? ' class="ol"' : ''}>${esc(word)}</span><b></b>`).join(''); return `<section class="hero mq" ${id} data-p="leave"><div class="mrows" aria-hidden="true"><p class="r1">${r(0)}</p><p class="r2">${r(1)}</p></div>${edit ? W('mw') : ''}<div class="mfig"${M(b)}>${im(s, true)}</div><div class="w low mlow"><div>${h1}${lead}</div>${acts(s, b)}</div></section>`; }
      case 'paper': return `<section class="hero paper" ${id}><div class="w"><div class="ptop">${h1}<div>${lead}${acts(s, b)}</div></div><svg class="pline" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M2 30C180 4 340 36 520 18S860 6 998 22"/></svg><div class="pfig" data-p="enter"${M(b)}>${im(s, true)}${s.arts?.[0] ? `<div class="pcard">${pic(s.arts[0])}</div>` : ''}</div></div></section>`;
      case 'doors': return `<section class="hero doors" ${id} data-p="pin"><div class="pin">${W('dw')}<div class="dol"${M(b)}>${im(s, true)}</div><div class="dor" aria-hidden="true">${im(s, true)}</div><div class="tx"><div class="w">${h1}</div>${foot}</div></div></section>`;
      case 'bento': { const a = s.arts ?? []; return `<section class="hero bento" ${id} data-p="leave"><div class="w bgrid"><div class="bt bt-t" style="--d:0">${h1}</div><div class="bt bt-p" style="--d:1"${M(b)}>${im(s, true)}</div><div class="bt bt-q" style="--d:2">${pic(a[0])}</div><div class="bt bt-r" style="--d:3">${pic(a[1])}</div><div class="bt bt-u" style="--d:4">${lead || '<span></span>'}</div><div class="bt bt-a" style="--d:5">${acts(s, b) || `<span class="nm">${esc(p.name)}</span>`}</div><div class="bt bt-s" style="--d:6">${pic(a[2])}</div></div></section>`; }
    }
    return '';
  };
  const block = (s, si) => {
    const b = `sections.${si}`, id = `id="${s.type === 'contact' ? 'contact' : s.id}" data-s="${s.id}"`, h2 = T('h2', s.title, b + '.title'), lead = T('p', s.body, b + '.body', 'lead'), its = s.items ?? [];
    const h1 = `<h1${E(b + '.title')} style="--n:${fit(s.title ?? '', ['depth', 'mask'].includes(s.layout))};--l:${lines(s.title ?? '')}">${words(s.title ?? '')}</h1>`;
    const foot = `<div class="w low">${lead || '<span></span>'}${acts(s, b)}</div>`;
    switch (s.type) {
      case 'hero':
        if (s.layout === 'depth') return `<section class="hero depth" ${id} data-p="leave">${h1}<div class="obj"${M(b)}>${im(s, true)}</div>${edit ? '' : front(s, t)}${foot}</section>`;
        if (s.layout === 'float') { const a = s.img ? [0] : s.arts; return `<section class="hero float" ${id} data-p="leave"><div class="bits" data-fx="float"${M(b)}>${FLOAT.map(([x, y, w, d, r, z], i) => `<i style="left:${x}%;top:${y}%;--w:${w};--d:${d};--r:${r}deg;--i:${i};z-index:${z ? 1 : 0}"><img src="${esc(s.img || src(a[i % a.length]))}" alt=""></i>`).join('')}</div><div class="w tx">${h1}</div>${foot}</section>`; }
        if (s.layout === 'tunnel') { const a = s.img ? [null, ...ringOf(s)] : ringOf(s), n = 10; return `<section class="hero tunnel" ${id} data-p="pin"><div class="pin"><div class="fly" aria-hidden="true">${FLY.map(([x, y], i) => `<i style="--x:${x};--y:${y};--i:${i};--n:${n}"><img src="${esc(a[i % a.length] ? src(a[i % a.length]) : s.img)}" alt=""></i>`).join('')}</div><div class="w tx">${h1}</div>${foot}</div></section>`; }
        if (s.layout === 'mask') { const u = esc(s.img || (s.art ? src(s.art) : '')); return `<section class="hero mask" ${id} data-p="pin"><div class="pin">${fig(s, b, { p: '', eager: true })}<h1${E(b + '.title')} style="--n:${fit(s.title, true)}${u ? `;background-image:url(&quot;${u}&quot;)` : ''}">${esc(s.title)}</h1>${foot}</div></section>`; }
        if (s.layout === 'spotlight') { const two = s.arts?.[0]; return `<section class="hero spot over" ${id} data-p="leave" data-fx="spot">${fig(s, b, { p: '', eager: true })}<div class="fig two${two ? '' : ' same'}" aria-hidden="true">${im(two ? { art: two } : s, true)}</div><div class="tx"><div class="w">${h1}</div>${foot}</div></section>`; }
        if (s.layout === 'slices') return `<section class="hero slices over" ${id} data-p="leave"><div class="cuts"${M(b)}>${Array.from({ length: 7 }, (_, i) => `<i style="--i:${i};--s:${i % 2 ? 1 : -1}">${im(s, true)}</i>`).join('')}</div><div class="tx"><div class="w">${h1}</div>${foot}</div></section>`;
        if (s.layout === 'liquid') return `<section class="hero liquid over" ${id} data-p="leave"><div class="lit big" aria-hidden="true"></div><canvas data-fx="liquid" data-l="${t.dark ? 0 : 1}" data-c="${t.glow.join()}" aria-hidden="true"></canvas><div class="w tx">${h1}</div>${foot}</section>`;
        if (s.layout === 'particles') return `<section class="hero parts" ${id} data-p="leave"><canvas data-fx="particles" data-c="${t.ink},${t.glow[2]}" aria-hidden="true"></canvas><div class="w tx">${h1}</div>${foot}</section>`;
        if (s.layout === 'orbit') { const a = ringOf(s), n = 10; return `<section class="hero orbit" ${id} data-p="leave"><div class="w tx">${h1}</div><div class="ring" aria-hidden="true"><div data-fx="ring">${Array.from({ length: n }, (_, i) => `<i style="--i:${i}"><img src="${src(a[i % a.length])}" alt=""></i>`).join('')}</div></div>${foot}</section>`; }
        if (WORDY.includes(s.layout) || ['arch', 'sky', 'paper', 'bento'].includes(s.layout)) return showHero(s, b, id, h1, lead, foot);
        if (s.layout === 'split') return `<section class="hero split" ${id}><div class="w"><div>${h1}${lead}${acts(s, b)}</div>${fig(s, b, { eager: true })}</div></section>`;
        return `<section class="hero cinema over" ${id} data-p="pin"><div class="pin">${fig(s, b, { p: '', eager: true })}<div class="tx"><div class="w">${h1}</div>${foot}</div></div></section>`;
      case 'drift': { const a = ringOf(s), row = (o) => `<div class="dr">${[...a.slice(o), ...a.slice(0, o)].map((x) => `<i><img src="${src(x)}" alt="" loading="lazy"></i>`).join('')}</div>`; return `<section class="s drift" ${id} data-p="through">${row(0)}<div class="w">${s.title ? h2 : ''}</div>${row(Math.ceil(a.length / 2))}</section>`; }
      case 'scene': return `<section class="scene" ${id} data-p="pin"><div class="pin">${fig(s, b, { p: '' })}<div class="w tx">${T('h2', s.title, b + '.title')}${lead}${acts(s, b)}</div></div></section>`;
      case 'ticker': { const one = its.map((x) => `<li>${esc(x.title)}</li>`).join(''), rep = Math.max(1, Math.ceil(10 / its.length)), ul = (h) => `<ul${h ? ' aria-hidden="true"' : ''}>${one.repeat(rep)}</ul>`; return `<section class="tick" ${id} aria-label="Highlights"><div>${ul(0)}${ul(1)}</div></section>`; }
      case 'statement': { const w = s.text.split(' '); return `<section class="s state" ${id}><div class="w"><p data-p="read" style="--n:${w.length}"${E(b + '.text')}>${edit ? esc(s.text) : w.map((x, i) => `<span class="wd" style="--i:${i}">${esc(x)}</span>`).join(' ')}</p>${s.note ? `<small${E(b + '.note')}>${esc(s.note)}</small>` : ''}</div></section>`; }
      case 'panels': return `<section class="s panels" ${id}><div class="w">${h2}<div class="pans" data-fx="panels">${its.map((x, i) => `<article class="pan${i === 0 ? ' on' : ''}" tabindex="0">${fig(x, `${b}.items.${i}`, { p: '' })}<div class="tx">${T('h3', x.title, `${b}.items.${i}.title`)}<div>${T('p', x.body, `${b}.items.${i}.body`)}${T('span', x.meta, `${b}.items.${i}.meta`, 'mt')}</div></div></article>`).join('')}</div></div></section>`;
      case 'stack': return `<section class="s stack" ${id}><div class="w">${h2}<div>${its.map((x, i) => `<article class="card" data-p="cover">${fig(x, `${b}.items.${i}`, { p: '' })}<div class="tx">${T('h3', x.title, `${b}.items.${i}.title`)}<div>${T('p', x.body, `${b}.items.${i}.body`)}${T('span', x.meta, `${b}.items.${i}.meta`, 'mt')}</div></div></article>`).join('')}</div></div></section>`;
      case 'rail': return `<section class="s rail" ${id} data-p="pin"><div class="pin"><div class="w" style="width:100%">${h2}</div><div class="track" tabindex="0" role="group" aria-label="${esc(s.title)}">${its.map((x, i) => `<article>${fig(x, `${b}.items.${i}`, { p: '' })}<div class="hd2">${T('h3', x.title, `${b}.items.${i}.title`)}${T('span', x.meta, `${b}.items.${i}.meta`, 'mt')}</div>${T('p', x.body, `${b}.items.${i}.body`)}</article>`).join('')}</div></div></section>`;
      case 'feature': return `<section class="s feature${s.flip ? ' flip' : ''}" ${id}><div class="w">${fig(s, b, { p: 'enter' })}<div>${h2}${lead}${acts(s, b)}</div></div></section>`;
      case 'grid': return `<section class="s grid" ${id}><div class="w">${h2}<div class="cells n${its.length}">${its.map((x, i) => { const has = x.img || x.art, cut = !x.img && isCut(x.art); return `<article class="cell${cut ? ' ob' : has ? ' pic' : ''}"${IN(i % 3)}>${has ? fig(x, `${b}.items.${i}`) : ''}<div class="tx">${T('h3', x.title, `${b}.items.${i}.title`)}${T('p', x.body, `${b}.items.${i}.body`)}</div></article>`; }).join('')}</div></div></section>`;
      case 'steps': return `<section class="s steps" ${id}><div class="w">${h2}<ol data-p="line"><i aria-hidden="true"></i>${its.map((x, i) => `<li>${T('h3', x.title, `${b}.items.${i}.title`)}${T('p', x.body, `${b}.items.${i}.body`)}</li>`).join('')}</ol></div></section>`;
      case 'list': return `<section class="s lst" ${id}><div class="w">${h2}<ul class="rows" data-fx="peek">${its.map((x, i) => `<li>${x.img || x.art ? `<span class="pk" aria-hidden="true"${M(`${b}.items.${i}`)}>${im(x)}</span>` : ''}${T('h3', x.title, `${b}.items.${i}.title`)}${x.body ? T('p', x.body, `${b}.items.${i}.body`) : '<p></p>'}${T('span', x.meta, `${b}.items.${i}.meta`, 'mt')}</li>`).join('')}</ul>${s.note ? `<p class="nt"${E(b + '.note')}>${esc(s.note)}</p>` : ''}</div></section>`;
      case 'plans': return `<section class="s" ${id}><div class="w">${h2}<div class="pl">${its.map((x, i) => `<article${IN(i)}>${T('h3', x.title, `${b}.items.${i}.title`)}${x.meta ? `<p class="pr"><span${E(`${b}.items.${i}.meta`)}>${esc(x.meta)}</span>${x.per ? `<small${E(`${b}.items.${i}.per`)}>${esc(x.per)}</small>` : ''}</p>` : ''}${T('p', x.body, `${b}.items.${i}.body`)}${x.points?.length ? `<ul>${x.points.map((q, j) => `<li${E(`${b}.items.${i}.points.${j}`)}>${esc(q)}</li>`).join('')}</ul>` : ''}<a class="b${i === 1 ? '' : ' o'}" href="#contact"${E(`${b}.items.${i}.cta`)}>${esc(x.cta || 'Choose ' + x.title)}</a></article>`).join('')}</div></div></section>`;
      case 'faq': return `<section class="s faq" ${id}><div class="w">${h2}<div>${its.map((x, i) => `<details><summary><span${E(`${b}.items.${i}.title`)}>${esc(x.title)}</span></summary>${T('p', x.body, `${b}.items.${i}.body`)}</details>`).join('')}</div></div></section>`;
      case 'bento': return `<section class="s bnt" ${id}><div class="w"><div class="ah">${h2}${lead}</div><div class="bc n${its.length}">${its.map((x, i) => { const has = x.img || x.art; return `<article class="bx${has ? ' pic' : ''}"${IN(i % 4)}>${has ? `<div class="bf"${M(`${b}.items.${i}`)}>${im(x)}</div>` : ''}<div class="tx">${T('span', x.meta, `${b}.items.${i}.meta`, 'mt')}${T('h3', x.title, `${b}.items.${i}.title`)}${T('p', x.body, `${b}.items.${i}.body`)}</div></article>`; }).join('')}</div></div></section>`;
      case 'marquee': { const row = (list, k) => list.map((x, j) => `<span${(j + k) % 2 ? ' class="ol"' : ''}${edit && !k ? E(`${b}.items.${its.indexOf(x)}.title`) : ''}>${esc(x.title)}</span>${x.img || x.art ? `<i>${im(x)}</i>` : '<b></b>'}`).join(''), two = (h) => (edit ? h : h + h + h); return `<section class="mqs" ${id} data-p="through" aria-label="${esc(its.map((x) => x.title).join(', '))}"><p class="m1" aria-hidden="true">${two(row(its, 0))}</p><p class="m2" aria-hidden="true">${two(row([...its].reverse(), 1))}</p></section>`; }
      case 'arches': return `<section class="s arc" ${id}><div class="w"><div class="ah">${h2}${lead}</div><div class="ac n${its.length}">${its.map((x, i) => `<article data-p="through" style="--s:${[1, -0.6, 0.8, -0.4][i % 4]}"><div class="af"${M(`${b}.items.${i}`)}>${im(x)}</div>${T('h3', x.title, `${b}.items.${i}.title`)}${T('p', x.body, `${b}.items.${i}.body`)}${T('span', x.meta, `${b}.items.${i}.meta`, 'mt')}</article>`).join('')}</div></div></section>`;
      case 'columns': { const cols = [[], [], []]; its.forEach((x, i) => cols[i % 3].push([x, i])); return `<section class="s cols" ${id} data-p="through"><div class="w">${s.title || s.body ? `<div class="ah">${h2}${lead}</div>` : ''}<div class="cg">${cols.map((c, k) => `<div class="cc c${k}">${c.map(([x, i]) => `<figure><div class="cf"${M(`${b}.items.${i}`)}>${im(x)}</div>${x.title ? `<figcaption${E(`${b}.items.${i}.title`)}>${esc(x.title)}</figcaption>` : ''}</figure>`).join('')}</div>`).join('')}</div></div></section>`; }
      case 'contact': return `<section class="s contact" ${id}><div class="lit big" aria-hidden="true"></div>${edit ? '' : `<canvas data-fx="liquid" data-l="${t.dark ? 0 : 1}" data-c="${t.glow.join()}" aria-hidden="true"></canvas>`}<div class="w"><div>${h2}${lead}<dl>${p.email ? `<dd><a href="mailto:${esc(p.email)}">${esc(p.email)}</a></dd>` : ''}${p.phone ? `<dd><a href="tel:${esc(p.phone.replace(/[^0-9+]/g, ''))}">${esc(p.phone)}</a></dd>` : ''}${p.address ? `<dd>${esc(p.address)}</dd>` : ''}</dl></div><form novalidate data-to="${esc(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email) ? p.email : '')}"><label>Name<input name="name" autocomplete="name" required></label><label>Email<input name="email" type="email" autocomplete="email" required></label><label>Message<textarea name="message" required></textarea></label><button class="b" type="submit"${E(b + '.cta')}>${esc(s.cta || 'Send message')}</button><output></output></form></div></section>`;
    }
    return '';
  };
  const NAVN = { panels: 'What we do', stack: 'What we do', rail: 'Gallery', grid: 'Features', steps: 'How it works', list: 'Details', plans: 'Pricing', faq: 'Questions', bento: 'Highlights', arches: 'Featured', columns: 'Gallery' };
  const nav = p.sections.filter((s) => NAVN[s.type]).slice(0, 4).map((s) => [s.title && s.title.length <= 16 ? s.title : NAVN[s.type], s.id]).filter((x, i, a) => a.findIndex((y) => y[0] === x[0]) === i);
  const has = p.sections.some((s) => s.type === 'contact'), hero = p.sections.find((s) => s.type === 'hero'), first = p.sections[0];
  const title = p.seo.title || p.name, desc = p.seo.description || hero?.body || p.tagline, over = first?.type === 'hero' && ['cinema', 'liquid', 'spotlight', 'slices', 'doors'].includes(first.layout);
  const cls = edit || still || p.motion === 'off' ? '' : p.motion === 'calm' ? 'm' : 'm f';
  const big = hero && !hero.img && hero.art ? src(hero.art) : hero?.img;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="website"><meta name="theme-color" content="${t.bg}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${t.fonts}&display=swap">${big && ['cinema', 'depth', 'mask', 'spotlight', 'slices', 'glow', 'arch', 'sky', 'marquee', 'paper', 'doors', 'bento'].includes(hero.layout) && !big.startsWith('data:') ? `<link rel="preload" as="image" href="${esc(big)}">` : ''}
<style>${css(t)}${still ? ':root{--vh:800px!important}' : ''}</style>
${cls ? `<script>if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&'IntersectionObserver' in window)document.documentElement.className='${cls}'</script>` : ''}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="hd${over ? ' ov' : ''}${over && first.layout !== 'liquid' ? ' ph' : ''}"><div class="w"><a class="logo" href="#top" style="--c:${p.name.length}">${esc(p.name)}</a><nav aria-label="Main">${nav.map(([l, i]) => `<a href="#${i}">${esc(l)}</a>`).join('')}</nav>${has || p.cta ? `<a class="b" href="#contact">${esc(p.cta || 'Contact')}</a>` : ''}</div></header>
<main id="main"><span id="top"></span>
${p.sections.map(block).join('\n')}
</main>
<footer class="ft"><div class="w"><div class="top">${p.tagline ? `<p class="lead"${E('tagline')}>${esc(p.tagline)}</p>` : '<span></span>'}<nav aria-label="Footer">${nav.map(([l, i]) => `<a href="#${i}">${esc(l)}</a>`).join('')}</nav></div><p class="big" style="--n:${Math.max(4, p.name.length)}" data-p="end" aria-hidden="true">${esc(p.name)}</p><div class="end"><span>© ${new Date().getFullYear()} ${esc(p.name)}</span><a href="https://brassawning.com" target="_blank" rel="noopener">Site by Brass Awning</a></div></div></footer>
${still ? '' : `<script>${RUNTIME}</script>`}${edit ? `<script>${EDITOR}</script>` : ''}${jump && /^[a-z0-9]+$/.test(jump) ? `<script>document.querySelector('[data-s="${jump}"]')?.scrollIntoView({behavior:'instant',block:'start'})</script>` : ''}
</body>
</html>`;
}
