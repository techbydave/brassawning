// Brass Awning site kit: the shared parts every industry template uses (data clean-up, header, forms, hours,
// map, footer, structured data and the small runtime). Each industry has its own file in ./themes with its own
// layout, type, motion and signature moment, so a salon never looks like a restaurant.
//
// Design rules followed (from the repos Dave picked): UI/UX Pro Max industry rules (restaurant: photos, hours
// and menu up front; beauty: booking + before/after; mental health: calm, privacy-first, crisis resources;
// home services: contact, trust, clear prices; construction: project portfolio), unslop + impeccable (no
// gradient text, glows, eyebrow labels, emoji icons, pill badges, fake stats; one bright element per page,
// quiet chrome), Emil Kowalski's motion rules (one authored moment, ease-out, nothing on repeat actions,
// reduced motion respected). Libraries: GSAP (+ScrollTrigger, SplitText), css-doodle, three.js.

export const LIB = {
  gsap: 'https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js',
  st: 'https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/ScrollTrigger.min.js',
  split: 'https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/SplitText.min.js',
  doodle: 'https://cdn.jsdelivr.net/npm/css-doodle@0.76.0/css-doodle.min.js',
  three: 'https://cdn.jsdelivr.net/npm/three@0.188.0/build/three.module.min.js',
};

export const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const e = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const money = (p) => { const n = String(p ?? '').replace(/[^0-9.]/g, ''); if (!n) return ''; const v = Number(n); return Number.isFinite(v) && v > 0 ? '$' + (Number.isInteger(v) ? v : v.toFixed(2)) : ''; };
export const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section';
export const tel = (p) => String(p ?? '').replace(/[^0-9+]/g, '');
export const fmtT = (t) => { const [h, m] = String(t ?? '').split(':').map(Number); if (Number.isNaN(h)) return ''; return `${h % 12 || 12}${m ? ':' + String(m).padStart(2, '0') : ''}${h >= 12 ? 'pm' : 'am'}`; };
export const paras = (t) => String(t ?? '').split(/\n+/).map((x) => x.trim()).filter(Boolean).map((x) => `<p>${e(x)}</p>`).join('');
export const list = (a, n = 12) => (Array.isArray(a) ? a : []).map((x) => (typeof x === 'string' ? x : x?.name ?? x?.title ?? '')).map((x) => String(x).trim()).filter(Boolean).slice(0, n);
const strip = (s) => String(s ?? '').replace(/\*/g, '').trim();
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', '#39': "'", '#x27': "'" };
export const decode = (s) => String(s ?? '').replace(/&(amp|lt|gt|quot|apos|nbsp|#39|#x27);/g, (m, k) => ENT[k]).replace(/&amp;/g, '&');
function tidy(raw) {
  let t = decode(raw).replace(/\s*\*\s*/g, ', ').replace(/^[,\s]+|[,\s]+$/g, '').replace(/\s{2,}/g, ' ');
  if (/[A-Z]{3}/.test(t) && !/[a-z]/.test(t)) t = t.toLowerCase().replace(/(^|[\s(,-])([a-z])/g, (m, p, c) => p + c.toUpperCase()).replace(/\b(\w\/\w*)\b/gi, (m) => m.toUpperCase());
  return t.replace(/(\w)-(?=[A-Z][a-z])/g, '$1 – ');
}

// One consistent line icon set (1.6 stroke, 24 box).
const I = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const ICON = {
  pin: I('<path d="M12 21s7-6.1 7-11.5A7 7 0 0 0 5 9.5C5 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  phone: I('<path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>'),
  clock: I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  mail: I('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>'),
  check: I('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>',
  arrow: I('<path d="M5 12h13M13 6l6 6-6 6"/>'),
  close: I('<path d="M6 6l12 12M18 6 6 18"/>'),
  shield: I('<path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6z"/><path d="m9 12 2 2 4-4"/>'),
  leaf: I('<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19 13 11"/>'),
};

export const INDUSTRY_IDS = ['restaurant', 'salon', 'counsellor', 'cleaning', 'contractor'];

// Cleans what the AI wrote plus the facts we hold into the object every template reads.
export function normalise(d, looks) {
  const x = { ...d };
  x.industry = INDUSTRY_IDS.includes(x.industry) ? x.industry : (x.kind === 'service' ? 'salon' : 'restaurant');
  const ids = Object.keys(looks?.[x.industry] ?? {});
  x.look = ids.includes(x.look) ? x.look : ids[0];
  // Tidy imported menus: decode &amp; and friends, turn "A * B * C" into "A, B, C", calm ALL-CAPS names,
  // and keep an add-on that delivery apps repeat in every section (like a sauce) only the first time.
  const seen = new Set();
  x.menu = (x.menu ?? []).map((s) => ({ section: tidy(s.section) || 'Services', note: s.note || '', items: (s.items ?? []).filter((i) => i?.name).map((i) => ({ ...i, name: tidy(i.name), desc: decode(i.desc) }))
    .filter((i) => { const k = (i.name + '|' + String(i.price ?? '')).toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; }) })).filter((s) => s.items.length)
    .reduce((acc, s) => { const same = acc.find((t) => t.section.toLowerCase() === s.section.toLowerCase()); if (same) same.items.push(...s.items); else acc.push(s); return acc; }, []);
  x.photos = [...new Set((x.photos ?? []).filter(Boolean))];
  x.hours = Array.isArray(x.hours) && x.hours.length === 7 ? x.hours : null;
  x.links = x.links ?? {};
  x.faq = (x.faq ?? []).filter((f) => f?.q && f?.a).slice(0, 6);
  x.offers = (x.offers ?? []).filter((o) => o?.title).slice(0, 3);
  x.hero = { ...(x.hero ?? {}) }; x.hero.title = strip(x.hero.title);
  x.about = x.about ?? {};
  x.team = (x.team ?? []).filter((t) => t?.name).slice(0, 8);
  x.process = (x.process ?? []).filter((p) => p?.title).slice(0, 5);
  for (const k of ['helpWith', 'credentials', 'included', 'areas', 'formats']) x[k] = list(x[k], k === 'helpWith' ? 14 : 12);
  return x;
}
export const allItems = (d) => d.menu.flatMap((s) => s.items.map((i) => ({ ...i, section: s.section })));
export function photosOf(d) {
  // the owner's photos first, then any dish/service photos from their own listing
  return [...new Set([...d.photos, ...allItems(d).map((i) => i.image).filter(Boolean)])];
}
export function todayIndex() { return (new Date().getDay() + 6) % 7; }
export function todayText(d) {
  if (!d.hours) return d.hoursText || '';
  const h = d.hours[todayIndex()];
  return h.closed ? 'Closed today' : `${fmtT(h.open)} – ${fmtT(h.close)}`;
}
export function hoursTable(d, cls = 'hrs') {
  if (!d.hours) return d.hoursText ? `<p class="hrs-text">${e(d.hoursText)}</p>` : '';
  const t = todayIndex();
  return `<table class="${cls}"><caption class="sr">Opening hours</caption>${d.hours.map((h, i) => `<tr${i === t ? ' class="today"' : ''}><th scope="row">${DAY_NAMES[i]}</th><td>${h.closed ? 'Closed' : `${fmtT(h.open)} – ${fmtT(h.close)}`}</td></tr>`).join('')}</table>`;
}
export const mapsUrl = (d) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([d.name, d.address].filter(Boolean).join(' '))}`;
export function mapEmbed(d, cls = 'map') {
  if (!d.address) return '';
  return `<div class="${cls}"><iframe title="Map to ${e(d.name)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${encodeURIComponent(d.name + ', ' + d.address)}&output=embed"></iframe></div>`;
}
export function ratingLine(d) {
  if (!d.rating) return '';
  const n = Number(d.reviews || 0), count = n >= 1000 ? (Math.floor(n / 100) * 100).toLocaleString('en-CA') + '+' : n || '';
  return `${ICON.star}<span>${e(d.rating)} from ${e(count)} ratings${d.ratingSource ? ' on ' + e(d.ratingSource) : ''}</span>`;
}
export const ORDER = { ubereats: 'Uber Eats', doordash: 'DoorDash', skip: 'SkipTheDishes' };
export const orderLinks = (d) => Object.entries(ORDER).filter(([k]) => d.links[k]).map(([k, label]) => ({ href: d.links[k], label }));
export function socialLinks(d) {
  return Object.entries({ Instagram: d.links.instagram, Facebook: d.links.facebook, TikTok: d.links.tiktok, 'Google reviews': d.links.maps }).filter(([, v]) => v);
}
const ext = (h) => /^https?:/.test(h) ? ' target="_blank" rel="noopener"' : '';
export const a = (href, label, cls = '') => `<a class="${cls}" href="${e(href)}"${ext(href)}>${label}</a>`;

// ---------- page frame ----------
export function head({ d, title, desc, image, theme, fonts, css, ld, preload = [] }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(title)}</title>
<meta name="description" content="${e(desc)}">
<meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(desc)}"><meta property="og:type" content="website">${image ? `<meta property="og:image" content="${e(image)}">` : ''}
${d.domain ? `<link rel="canonical" href="https://${e(d.domain.replace(/^https?:\/\//, '').replace(/\/$/, ''))}/">` : ''}
<meta name="theme-color" content="${theme}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link href="https://fonts.googleapis.com/css2?${fonts}&display=swap" rel="stylesheet">
${preload.map((u) => `<link rel="preload" as="image" href="${e(u)}">`).join('')}
<script>document.documentElement.classList.add('js');if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('m')</script>
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
<style>${BASE_CSS}${css}</style>
</head>`;
}

// Reset, accessibility and the parts every theme shares. Themes style everything visible.
const BASE_CSS = `*{box-sizing:border-box;margin:0;padding:0}html{-webkit-text-size-adjust:100%;scroll-behavior:smooth;scroll-padding-top:90px}
body{-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;overflow-x:clip}
img,svg,video{display:block;max-width:100%}a{color:inherit}button,input,select,textarea{font:inherit;color:inherit}button{cursor:pointer}
.sr{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.skip{position:absolute;left:12px;top:-60px;z-index:100;padding:10px 16px;border-radius:10px;background:#000;color:#fff;text-decoration:none}.skip:focus{top:12px}
h1,h2,h3{text-wrap:balance}p{text-wrap:pretty}
.sheet{position:fixed;inset:0;z-index:90;display:none;flex-direction:column;padding:20px 22px 28px;overflow:auto}.sheet.open{display:flex}
.sheet .sh-top{display:flex;justify-content:space-between;align-items:center;margin-bottom:26px}
.sheet .x{width:46px;height:46px;border-radius:50%;border:0;display:grid;place-items:center}.sheet .x svg{width:22px;height:22px}
.sheet nav{display:grid}.sheet nav a{text-decoration:none;padding:12px 0}
.burger{display:none;align-items:center;gap:8px;border:0;background:none;padding:10px 4px;font-weight:600}
.burger i{display:grid;gap:5px}.burger i::before,.burger i::after{content:"";display:block;width:22px;height:2px;background:currentColor;border-radius:2px}
form.req .row2{display:grid;grid-template-columns:1fr 1fr;gap:14px}form.req label{display:grid;gap:7px}
form.req input,form.req select,form.req textarea{width:100%;min-height:50px}form.req textarea{min-height:120px;resize:vertical}
form.req .note{min-height:1.4em}
.mapwrap iframe,.map iframe{width:100%;height:100%;min-height:320px;border:0;display:block}
.hrs{width:100%;border-collapse:collapse}.hrs th,.hrs td{padding:10px 0;text-align:left;font-weight:inherit}.hrs td{text-align:right;font-variant-numeric:tabular-nums}.hrs tr.today{font-weight:600}
@media(max-width:600px){form.req .row2{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.001ms!important;animation-iteration-count:1!important;transition-duration:.001ms!important;scroll-behavior:auto!important}}
`;

export function header(d, nav, primary, cls = 'top') {
  return `<a class="skip" href="#main">Skip to content</a>
<header class="${cls}" id="top"><div class="w hdr">
  <a class="brand" href="#top">${e(d.name)}</a>
  <nav class="nav" aria-label="Main">${nav.map(([l, h]) => `<a href="${h}">${e(l)}</a>`).join('')}</nav>
  ${primary ? `<a class="cta-top" href="${e(primary.href)}"${ext(primary.href)}>${e(primary.label)}</a>` : ''}
  <button class="burger" id="menuT" aria-expanded="false" aria-controls="sheet"><i></i>Menu</button>
</div></header>
<div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-label="Site menu"><div class="sh-top"><span class="brand">${e(d.name)}</span><button class="x" aria-label="Close menu">${ICON.close}</button></div>
  <nav>${nav.map(([l, h]) => `<a href="${h}">${e(l)}</a>`).join('')}</nav>
  ${primary ? `<a class="cta-top sheet-cta" href="${e(primary.href)}"${ext(primary.href)}>${e(primary.label)}</a>` : ''}
</div>`;
}

// A request form that opens the visitor's email app with everything filled in (no server needed).
// fields: [{name,label,type,options,required,full,placeholder,value}]
export function requestForm(d, { id = 'req', subject = 'Request from the website', fields, button = 'Send request', privacy = '' }) {
  const f = (x) => {
    const req = x.required ? ' required' : '';
    const ctl = x.type === 'select' ? `<select name="${x.name}"${req}>${(x.options ?? []).map((o) => `<option>${e(o)}</option>`).join('')}</select>`
      : x.type === 'textarea' ? `<textarea name="${x.name}"${req}${x.placeholder ? ` placeholder="${e(x.placeholder)}"` : ''}></textarea>`
      : `<input name="${x.name}" type="${x.type || 'text'}"${x.auto ? ` autocomplete="${x.auto}"` : ''}${x.min ? ` min="${x.min}"` : ''}${x.value ? ` value="${e(x.value)}"` : ''}${x.placeholder ? ` placeholder="${e(x.placeholder)}"` : ''}${req}>`;
    return `<label${x.full ? ' class="full"' : ''}><span>${e(x.label)}${x.required ? '' : ' <small>(optional)</small>'}</span>${ctl}</label>`;
  };
  const rows = []; let pair = [];
  for (const x of fields) { if (x.full) { if (pair.length) { rows.push(pair); pair = []; } rows.push([x]); } else { pair.push(x); if (pair.length === 2) { rows.push(pair); pair = []; } } }
  if (pair.length) rows.push(pair);
  return `<form class="req" id="${id}" data-req data-subject="${e(subject)}" novalidate>
  ${rows.map((r) => r.length === 2 ? `<div class="row2">${r.map(f).join('')}</div>` : f(r[0])).join('\n  ')}
  ${privacy ? `<p class="privacy">${e(privacy)}</p>` : ''}
  <div class="send"><button class="btn-main" type="submit">${e(button)}</button><p class="note" role="status">${d.email ? 'Opens your email app with your details filled in.' : d.phone ? `We'll confirm by phone.` : ''}</p></div>
</form>`;
}

export function footer(d, { tagline, cols = [] }) {
  return `<footer class="ft"><div class="w ft-grid">
  <div class="ft-id"><p class="brand">${e(d.name)}</p>${tagline ? `<p class="ft-line">${e(tagline)}</p>` : ''}</div>
  ${cols.filter((c) => c.items.length).map((c) => `<div><p class="ft-h">${e(c.title)}</p>${c.items.map((x) => `<p>${x}</p>`).join('')}</div>`).join('')}
  <div class="ft-base"><span>© <span id="yr">${new Date().getFullYear()}</span> ${e(d.name)}</span><a href="https://brassawning.com" target="_blank" rel="noopener">Site by Brass Awning</a></div>
</div></footer>`;
}
export function contactCol(d) {
  return { title: 'Contact', items: [d.address ? a(mapsUrl(d), e(d.address)) : (d.city ? e(d.city) : ''), d.phone ? a(`tel:${tel(d.phone)}`, e(d.phone)) : '', d.email ? a(`mailto:${d.email}`, e(d.email)) : ''].filter(Boolean) };
}

export function jsonLd(d, type, extra = {}) {
  return { '@context': 'https://schema.org', '@type': type, name: d.name, telephone: d.phone || undefined, email: d.email || undefined, image: photosOf(d).slice(0, 3),
    address: d.address ? { '@type': 'PostalAddress', streetAddress: d.address } : undefined, areaServed: d.areas?.length ? d.areas : (d.city || undefined),
    url: d.domain ? `https://${d.domain.replace(/^https?:\/\//, '').replace(/\/$/, '')}/` : undefined,
    aggregateRating: d.rating && d.reviews ? { '@type': 'AggregateRating', ratingValue: String(d.rating), reviewCount: String(d.reviews) } : undefined,
    openingHoursSpecification: d.hours ? d.hours.map((h, i) => h.closed ? null : { '@type': 'OpeningHoursSpecification', dayOfWeek: DAY_NAMES[i], opens: h.open, closes: h.close }).filter(Boolean) : undefined,
    sameAs: socialLinks(d).map(([, v]) => v).filter((u) => /^https?:/.test(u)), ...extra };
}

// ---------- runtime ----------
// Shared behaviour: open-now status, mobile menu, request forms, "book this" buttons, section tabs and
// GSAP reveals. `motion` is the theme's own one authored moment (runs only when GSAP loaded and motion is allowed).
export function runtime(d, { motion = '', extra = '', libs = ['gsap', 'st'] } = {}) {
  const tags = libs.filter((k) => k !== 'three').map((k) => `<script src="${LIB[k]}" defer></script>`).join('');
  return `${tags}<script>
(function(){var H=${JSON.stringify(d.hours)},doc=document,root=doc.documentElement;
function mins(t){var a=String(t||'').split(':');return (+a[0])*60+(+a[1]||0)}
function f12(t){var a=String(t).split(':'),x=+a[0],y=+a[1]||0;return (x%12||12)+(y?':'+(y<10?'0':'')+y:'')+(x>=12?'pm':'am')}
[].forEach.call(doc.querySelectorAll('[data-open]'),function(el){if(!H)return;var n=new Date(),i=(n.getDay()+6)%7,h=H[i],c=n.getHours()*60+n.getMinutes();
var o=h&&!h.closed&&(mins(h.close)>mins(h.open)?(c>=mins(h.open)&&c<mins(h.close)):(c>=mins(h.open)||c<mins(h.close)));
var msg;if(o){msg='Open now, until '+f12(h.close)}else{msg='Closed now';for(var k=0,j=i;k<7;k++){var x=H[j];if(x&&!x.closed&&(k>0||c<mins(x.open))){msg='Closed now, opens '+(k===0?'at ':k===1?'tomorrow at ':['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'][j]+' at ')+f12(x.open);break}j=(j+1)%7}}
el.textContent=msg;el.setAttribute('data-state',o?'open':'closed')});
var sh=doc.getElementById('sheet'),tg=doc.getElementById('menuT');
function cl(){sh.classList.remove('open');tg.setAttribute('aria-expanded','false');doc.body.style.overflow='';tg.focus()}
if(tg&&sh){tg.onclick=function(){sh.classList.add('open');tg.setAttribute('aria-expanded','true');doc.body.style.overflow='hidden';sh.querySelector('nav a').focus()};sh.querySelector('.x').onclick=cl;[].forEach.call(sh.querySelectorAll('a'),function(a){a.addEventListener('click',function(){sh.classList.remove('open');tg.setAttribute('aria-expanded','false');doc.body.style.overflow=''})});addEventListener('keydown',function(e){if(e.key==='Escape'&&sh.classList.contains('open'))cl()})}
[].forEach.call(doc.querySelectorAll('[data-pick]'),function(b){b.addEventListener('click',function(){var fm=doc.getElementById(b.getAttribute('data-form')||'req');if(!fm)return;var s=fm.querySelector('select[name="'+(b.getAttribute('data-field')||'service')+'"]');if(s){[].forEach.call(s.options,function(o){if(o.text===b.getAttribute('data-pick'))s.value=o.text})}})});
[].forEach.call(doc.querySelectorAll('form[data-req]'),function(fm){fm.addEventListener('submit',function(ev){ev.preventDefault();var note=fm.querySelector('.note'),bad=[].filter.call(fm.elements,function(x){return x.required&&!String(x.value).trim()});
[].forEach.call(fm.elements,function(x){if(x.setAttribute)x.setAttribute('aria-invalid',bad.indexOf(x)>-1?'true':'false')});
if(bad.length){note.textContent='Please fill in: '+bad.map(function(x){return x.closest('label').querySelector('span').childNodes[0].textContent.trim()}).join(', ')+'.';bad[0].focus();return}
var body=[].filter.call(fm.elements,function(x){return x.name&&x.value&&(x.type!=='checkbox'&&x.type!=='radio'||x.checked)}).map(function(x){var l=x.closest('label');return (l?l.querySelector('span').childNodes[0].textContent.trim():x.name)+': '+x.value}).join('\\n');
${d.email ? `location.href='mailto:${e(d.email)}?subject='+encodeURIComponent(fm.getAttribute('data-subject'))+'&body='+encodeURIComponent(body);note.textContent='Your email app should open now. If it does not, email ${e(d.email)}.'` : `note.textContent=${JSON.stringify(d.phone ? 'Thank you. Please call ' + d.phone + ' to confirm.' : 'Thank you.')}`}})});
var tabs=[].slice.call(doc.querySelectorAll('[data-tabs] a'));if(tabs.length&&'IntersectionObserver' in window){var so=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){tabs.forEach(function(a){var on=a.getAttribute('href')==='#'+x.target.id;a.classList.toggle('on',on);if(on)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')})}})},{rootMargin:'-25% 0px -65% 0px'});tabs.forEach(function(a){var t=doc.getElementById(a.getAttribute('href').slice(1));if(t)so.observe(t)})}
${extra}
function go(){var g=window.gsap;if(!g||!root.classList.contains('m')){root.classList.remove('m');return}
if(window.ScrollTrigger)g.registerPlugin(ScrollTrigger);if(window.SplitText)g.registerPlugin(SplitText);
var ctx=g.context(function(){try{${motion}}catch(err){}
var items=g.utils.toArray('[data-rv]');if(window.ScrollTrigger&&items.length){g.set(items,{autoAlpha:0,y:18});ScrollTrigger.batch(items,{start:'top 90%',once:true,onEnter:function(b){g.to(b,{autoAlpha:1,y:0,duration:.8,ease:'expo.out',stagger:.07,overwrite:true})}})}});
root.classList.remove('m');
// safety net: if the page is not drawing frames (opened in a background tab, a frozen preview), undo every entrance so nothing stays hidden
var t0=g.ticker.time;setTimeout(function(){if(g.ticker.time-t0<.5){ctx.revert();root.classList.add('still')}},2600)}
if(doc.readyState==='complete')go();else addEventListener('load',go);
setTimeout(function(){if(root.classList.contains('m')){root.classList.remove('m')}},3500);
})();
</script>`;
}

// Owner dashboard: a working preview that saves in the owner's browser. Words change per industry.
export function renderDash(d, look) {
  const word = { restaurant: ['Menu', 'dish', 'Sold out', 'Flip a dish off when it runs out, and back on tomorrow.'], salon: ['Services', 'service', 'Not offered', 'Pause a service you are not taking right now.'], counsellor: ['Sessions', 'session type', 'Paused', 'Pause a session type when your schedule is full.'], cleaning: ['Services', 'service', 'Paused', 'Pause a service you are not taking right now.'], contractor: ['Services', 'service', 'Paused', 'Pause a service while you are fully booked.'] }[d.industry];
  const data = { name: d.name, menu: d.menu.map((s) => ({ section: s.section, items: s.items.map((i) => ({ name: i.name, price: String(i.price ?? '').replace(/[^0-9.]/g, ''), desc: i.desc || '', off: false })) })), hours: d.hours, announcement: d.announcement || '' };
  const p = look;
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>${e(d.name)} dashboard</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?${p.fonts}&display=swap" rel="stylesheet">
<style>:root{--bg:${p.bg};--sf:${p.surface};--ink:${p.ink};--mu:${p.muted};--ln:${p.line};--ac:${p.accent};--on:${p.onAccent};--dp:${p.deep};--di:${p.deepInk};--fd:${p.display};--fb:${p.body}}
*{box-sizing:border-box;margin:0;padding:0}body{background:var(--bg);color:var(--ink);font:15px/1.5 var(--fb)}button,input,textarea,select{font:inherit;color:inherit}
:focus-visible{outline:2px solid var(--ac);outline-offset:2px;border-radius:6px}
.top{background:var(--dp);color:var(--di);padding:16px 24px;display:flex;align-items:center;gap:16px;flex-wrap:wrap}.top h1{font-family:var(--fd);font-size:1.4rem;font-weight:500;margin-right:auto}
.tabs{display:flex;gap:4px;flex-wrap:wrap}.tabs button{border:0;background:none;color:var(--di);padding:8px 14px;border-radius:10px;cursor:pointer;opacity:.75}.tabs button.on{background:color-mix(in srgb,var(--di) 14%,transparent);opacity:1}
.note{background:var(--sf);border-bottom:1px solid var(--ln);padding:10px 24px;font-size:.85rem;color:var(--mu)}
main{max-width:980px;margin:0 auto;padding:28px 20px 80px}.card{background:var(--sf);border-radius:14px;border:1px solid var(--ln);padding:22px;margin-bottom:16px}
h2{font-family:var(--fd);font-size:1.3rem;font-weight:500;margin-bottom:12px}.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}.stat b{display:block;font-size:1.8rem;font-weight:500;font-variant-numeric:tabular-nums}.stat small{color:var(--mu)}
.row{display:grid;grid-template-columns:1fr 110px 130px;gap:12px;align-items:center;padding:12px 0;border-bottom:1px solid var(--ln)}.row:last-child{border-bottom:0}.row .n b{display:block;font-weight:500}.row .n small{color:var(--mu)}
input.price,input.t,textarea{width:100%;padding:10px 12px;border-radius:10px;border:1px solid var(--ln);background:var(--bg)}textarea{min-height:90px}
.sw{display:inline-flex;align-items:center;gap:8px;cursor:pointer;font-size:.85rem;user-select:none}.sw input{appearance:none;width:40px;height:24px;border-radius:12px;background:var(--ln);position:relative;cursor:pointer;transition:background .2s}.sw input::after{content:"";position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;transition:transform .2s}.sw input:checked{background:var(--ac)}.sw input:checked::after{transform:translateX(16px)}
.btn{border:0;border-radius:10px;padding:11px 18px;background:var(--ac);color:var(--on);font-weight:500;cursor:pointer}.btn.g{background:transparent;color:var(--ink);border:1px solid var(--ln)}.btn:active{transform:scale(.98)}
.hr{display:grid;grid-template-columns:120px 1fr 1fr 110px;gap:10px;align-items:center;padding:8px 0}.toast{position:fixed;left:50%;bottom:24px;translate:-50% 0;background:var(--dp);color:var(--di);padding:12px 18px;border-radius:12px;opacity:0;transition:opacity .25s}.toast.on{opacity:1}
[hidden]{display:none!important}@media(max-width:640px){.row{grid-template-columns:1fr 90px}.row .sw{grid-column:1/-1}.stats{grid-template-columns:1fr}.hr{grid-template-columns:1fr 1fr}}</style></head>
<body>
<div class="top"><h1>${e(d.name)}</h1><div class="tabs" role="tablist"><button class="on" data-t="today">Today</button><button data-t="menu">${word[0]}</button><button data-t="hours">Hours</button><button data-t="news">Announcement</button></div></div>
<div class="note">Preview dashboard: changes are saved in this browser. To make them update the live website, connect it to a database (Brass Awning sets this up on the Business Online plan).</div>
<main>
<section data-p="today"><div class="card"><div class="stats"><div class="stat"><small>${word[0]} listed</small><b id="sN">0</b></div><div class="stat"><small>${word[2]}</small><b id="sS">0</b></div><div class="stat"><small>Today</small><b id="sT" style="font-size:1.1rem;margin-top:10px">–</b></div></div></div>
<div class="card"><h2>Quick switches</h2><p style="color:var(--mu);margin-bottom:8px">${word[3]}</p><div id="quick"></div></div></section>
<section data-p="menu" hidden><div class="card"><h2>Prices and descriptions</h2><div id="ed"></div><div style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap"><button class="btn" id="save">Save changes</button><button class="btn g" id="exp">Download file</button></div></div></section>
<section data-p="hours" hidden><div class="card"><h2>Opening hours</h2><div id="hrs"></div><button class="btn" id="saveH" style="margin-top:12px">Save hours</button></div></section>
<section data-p="news" hidden><div class="card"><h2>Announcement</h2><p style="color:var(--mu);margin-bottom:10px">Holiday hours, a new service, a closure. Shown at the top of the website.</p><textarea id="ann" aria-label="Announcement"></textarea><div style="margin-top:12px"><button class="btn" id="saveA">Save announcement</button></div></div></section>
</main><div class="toast" id="toast" role="status"></div>
<script>(function(){var KEY='ba-dash-'+${JSON.stringify(slug(d.name))},D0=${JSON.stringify(data).replace(/</g, '\\u003c')},D,OFF=${JSON.stringify(word[2])};
try{D=JSON.parse(localStorage.getItem(KEY))||D0}catch(e){D=D0}
function save(m){try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}var t=document.getElementById('toast');t.textContent=m||'Saved.';t.classList.add('on');setTimeout(function(){t.classList.remove('on')},1800);paint()}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
function items(){var a=[];D.menu.forEach(function(s,si){s.items.forEach(function(it,ii){a.push({s:s.section,si:si,ii:ii,it:it})})});return a}
function f(t){var a=String(t||'').split(':'),x=+a[0],y=+a[1]||0;if(isNaN(x))return '';return (x%12||12)+(y?':'+(y<10?'0':'')+y:'')+(x>=12?'pm':'am')}
function paint(){var a=items();document.getElementById('sN').textContent=a.length;document.getElementById('sS').textContent=a.filter(function(x){return x.it.off||x.it.soldOut}).length;
var i=(new Date().getDay()+6)%7,h=D.hours&&D.hours[i];document.getElementById('sT').textContent=h?(h.closed?'Closed':f(h.open)+' – '+f(h.close)):'Hours not set';
document.getElementById('quick').innerHTML=a.map(function(x){return '<div class="row"><div class="n"><b>'+esc(x.it.name)+'</b><small>'+esc(x.s)+'</small></div><span>'+(x.it.price?'$'+esc(x.it.price):'')+'</span><label class="sw"><input type="checkbox" data-so="'+x.si+'.'+x.ii+'"'+(x.it.off||x.it.soldOut?' checked':'')+'> '+OFF+'</label></div>'}).join('');
document.getElementById('ed').innerHTML=D.menu.map(function(s,si){return '<h3 style="margin:18px 0 6px;font-weight:500">'+esc(s.section)+'</h3>'+s.items.map(function(it,ii){return '<div class="row"><div class="n"><b>'+esc(it.name)+'</b><input class="t" data-d="'+si+'.'+ii+'" value="'+esc(it.desc)+'" placeholder="Short description" aria-label="Description of '+esc(it.name)+'"></div><input class="price" inputmode="decimal" data-p="'+si+'.'+ii+'" value="'+esc(it.price)+'" aria-label="Price of '+esc(it.name)+'"><span></span></div>'}).join('')}).join('');
document.getElementById('hrs').innerHTML=DAYS.map(function(n,i){var h=(D.hours||[])[i]||{open:'09:00',close:'17:00'};return '<div class="hr"><b style="font-weight:500">'+n+'</b><input class="t" type="time" data-o="'+i+'" value="'+esc(h.open||'')+'" aria-label="'+n+' opens"><input class="t" type="time" data-c="'+i+'" value="'+esc(h.close||'')+'" aria-label="'+n+' closes"><label class="sw"><input type="checkbox" data-x="'+i+'"'+(h.closed?' checked':'')+'> Closed</label></div>'}).join('');
document.getElementById('ann').value=D.announcement||''}
function at(k){var p=k.split('.');return D.menu[+p[0]].items[+p[1]]}
document.addEventListener('change',function(e){var t=e.target;if(t.dataset.so){var it=at(t.dataset.so);it.off=t.checked;it.soldOut=t.checked;save(t.checked?'Switched off.':'Back on.')}});
document.getElementById('save').onclick=function(){[].forEach.call(document.querySelectorAll('input[data-p]'),function(i){at(i.dataset.p).price=i.value.replace(/[^0-9.]/g,'')});[].forEach.call(document.querySelectorAll('[data-d]'),function(i){at(i.dataset.d).desc=i.value});save()};
document.getElementById('saveH').onclick=function(){D.hours=DAYS.map(function(n,i){return{open:document.querySelector('[data-o="'+i+'"]').value,close:document.querySelector('[data-c="'+i+'"]').value,closed:document.querySelector('[data-x="'+i+'"]').checked}});save('Hours saved.')};
document.getElementById('saveA').onclick=function(){D.announcement=document.getElementById('ann').value.trim();save('Announcement saved.')};
document.getElementById('exp').onclick=function(){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(D,null,2)],{type:'application/json'}));a.download='site-data.json';a.click()};
[].forEach.call(document.querySelectorAll('.tabs button'),function(b){b.onclick=function(){[].forEach.call(document.querySelectorAll('.tabs button'),function(x){x.classList.toggle('on',x===b)});[].forEach.call(document.querySelectorAll('main section'),function(s){s.hidden=s.dataset.p!==b.dataset.t})}});
paint()})();</script>
</body></html>`;
}
