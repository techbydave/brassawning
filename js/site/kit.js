// Brass Awning site kit: hand-built, tested templates. The AI only supplies words and choices (palette, type,
// which dishes to feature); layout, motion and accessibility live here, so every site starts from a good design.
// Photos are only ever the owner's own (uploaded or imported from their own listing). Nothing is invented.

export const PALETTES = {
  ember:   { label: 'Ember',   bg: '#f7f1e8', surface: '#fffaf3', ink: '#231a14', muted: '#6b5a4c', line: 'rgba(35,26,20,.12)', accent: '#a8241c', accent2: '#d99a1f', onAccent: '#fff', deep: '#2a1912', deepInk: '#f7efe4', deepMuted: '#c9b6a4' },
  clay:    { label: 'Clay',    bg: '#f4ece3', surface: '#fbf6f0', ink: '#2a1d16', muted: '#6c584b', line: 'rgba(42,29,22,.12)', accent: '#a6492a', accent2: '#6b7a3a', onAccent: '#fff', deep: '#33221a', deepInk: '#f6ece2', deepMuted: '#c8b3a3' },
  garden:  { label: 'Garden',  bg: '#eef0e7', surface: '#f8f9f3', ink: '#17231a', muted: '#52604f', line: 'rgba(23,35,26,.12)', accent: '#2d6a3e', accent2: '#cf8a3a', onAccent: '#fff', deep: '#142619', deepInk: '#eef3ea', deepMuted: '#a9bca9' },
  harbour: { label: 'Harbour', bg: '#edf1f3', surface: '#f9fbfc', ink: '#0e1b24', muted: '#4f606c', line: 'rgba(14,27,36,.12)', accent: '#1d5d88', accent2: '#e0ad3f', onAccent: '#fff', deep: '#0c1e2b', deepInk: '#edf3f7', deepMuted: '#9fb3c2' },
  noir:    { label: 'Noir',    bg: '#f2f1ed', surface: '#fbfaf7', ink: '#141414', muted: '#5c5b56', line: 'rgba(20,20,20,.12)', accent: '#141414', accent2: '#b8913f', onAccent: '#fff', deep: '#151515', deepInk: '#f2f0ea', deepMuted: '#a8a59b' },
  blush:   { label: 'Blush',   bg: '#f8efec', surface: '#fdf8f6', ink: '#2a1c21', muted: '#715d63', line: 'rgba(42,28,33,.12)', accent: '#94354f', accent2: '#e2a58f', onAccent: '#fff', deep: '#2a1820', deepInk: '#f8ecee', deepMuted: '#c7aab3' },
};
export const FONTS = {
  warm:    { label: 'Warm serif',   display: 'Fraunces', dw: '600', body: 'Work Sans', css: 'family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Work+Sans:wght@400;500;600' },
  modern:  { label: 'Modern',       display: 'Bricolage Grotesque', dw: '700', body: 'Inter', css: 'family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700&family=Inter:wght@400;500;600' },
  classic: { label: 'Classic',      display: 'DM Serif Display', dw: '400', body: 'DM Sans', css: 'family=DM+Serif+Display&family=DM+Sans:wght@400;500;600' },
  elegant: { label: 'Elegant',      display: 'Playfair Display', dw: '600', body: 'Manrope', css: 'family=Playfair+Display:wght@500;600&family=Manrope:wght@400;500;600' },
};
const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const e = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (p) => { const n = String(p ?? '').replace(/[^0-9.]/g, ''); if (!n) return ''; const v = Number(n); return Number.isFinite(v) ? '$' + (Number.isInteger(v) ? v : v.toFixed(2)) : ''; };
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section';
const tel = (p) => String(p ?? '').replace(/[^0-9+]/g, '');
const fmtT = (t) => { const [h, m] = String(t ?? '').split(':').map(Number); if (Number.isNaN(h)) return ''; return `${h % 12 || 12}${m ? ':' + String(m).padStart(2, '0') : ''}${h >= 12 ? 'pm' : 'am'}`; };
const ORDER = { ubereats: 'Uber Eats', doordash: 'DoorDash', skip: 'SkipTheDishes' };

// Normalises the content the AI returns plus the facts we hold into one object the templates read.
export function normalise(d) {
  const x = { ...d };
  x.palette = PALETTES[x.palette] ? x.palette : 'ember';
  x.fonts = FONTS[x.fonts] ? x.fonts : 'warm';
  x.kind = x.kind === 'service' ? 'service' : 'restaurant';
  x.menu = (x.menu ?? []).map((s) => ({ section: s.section || 'Menu', note: s.note || '', items: (s.items ?? []).filter((i) => i?.name) })).filter((s) => s.items.length);
  x.photos = [...new Set((x.photos ?? []).filter(Boolean))];
  x.hours = Array.isArray(x.hours) && x.hours.length === 7 ? x.hours : null;
  x.links = x.links ?? {};
  x.faq = (x.faq ?? []).filter((f) => f?.q && f?.a).slice(0, 6);
  x.offers = (x.offers ?? []).filter((o) => o?.title).slice(0, 3);
  x.hero = x.hero ?? {};
  return x;
}

function allItems(d) { return d.menu.flatMap((s) => s.items.map((i) => ({ ...i, section: s.section }))); }
function featured(d) {
  const items = allItems(d), want = new Set((d.featured ?? []).map((n) => String(n).toLowerCase()));
  let f = items.filter((i) => want.has(String(i.name).toLowerCase()) && i.image);
  if (f.length < 3) f = [...f, ...items.filter((i) => i.image && !f.includes(i))];
  return f.slice(0, 6);
}

const ICON = {
  arrow: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 10h11M11 5l5 5-5 5"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 21s7-6.1 7-11.5A7 7 0 0 0 5 9.5C5 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>',
};

function css(p, f) {
  return `:root{--bg:${p.bg};--sf:${p.surface};--ink:${p.ink};--mu:${p.muted};--ln:${p.line};--ac:${p.accent};--a2:${p.accent2};--on:${p.onAccent};--dp:${p.deep};--di:${p.deepInk};--dm:${p.deepMuted};
--fd:"${f.display}",Georgia,serif;--fb:"${f.body}",system-ui,-apple-system,"Segoe UI",sans-serif;--dw:${f.dw};--r:22px;--e:cubic-bezier(.16,1,.3,1)}
*{box-sizing:border-box;margin:0;padding:0}html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{background:var(--bg);color:var(--ink);font:16px/1.6 var(--fb);-webkit-font-smoothing:antialiased;overflow-x:clip}
img{display:block;max-width:100%}a{color:inherit}button,input,select,textarea{font:inherit;color:inherit}
:focus-visible{outline:2.5px solid var(--ac);outline-offset:3px;border-radius:6px}
.w{width:min(1180px,100% - 40px);margin:0 auto}
.disp{font-family:var(--fd);font-weight:var(--dw);letter-spacing:-.02em;line-height:1.02}
.k{font-size:.8rem;font-weight:600;color:var(--ac);letter-spacing:.02em}
.btn{display:inline-flex;align-items:center;gap:10px;min-height:50px;padding:0 22px;border-radius:999px;border:0;cursor:pointer;font-weight:600;font-size:.95rem;text-decoration:none;transition:transform .3s var(--e),background .3s,box-shadow .3s}
.btn svg{width:17px;height:17px;transition:transform .35s var(--e)}.btn:hover svg{transform:translateX(3px)}
.btn.p{background:var(--ac);color:var(--on);box-shadow:0 10px 26px color-mix(in srgb,var(--ac) 30%,transparent)}.btn.p:hover{transform:translateY(-2px)}
.btn.g{background:transparent;color:var(--ink);box-shadow:inset 0 0 0 1.5px var(--ln)}.btn.g:hover{box-shadow:inset 0 0 0 1.5px var(--ink)}
.bar{background:var(--dp);color:var(--di);font-size:.86rem;text-align:center;padding:9px 16px}
header.top{position:sticky;top:0;z-index:40;background:color-mix(in srgb,var(--bg) 88%,transparent);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-bottom:1px solid var(--ln)}
header.top .w{display:flex;align-items:center;gap:18px;height:70px}
.wm{font-family:var(--fd);font-weight:var(--dw);font-size:1.35rem;letter-spacing:-.02em;text-decoration:none;margin-right:auto;white-space:nowrap}
nav.main{display:flex;gap:4px}nav.main a{padding:9px 14px;border-radius:999px;text-decoration:none;font-weight:500;font-size:.93rem;color:var(--mu)}nav.main a:hover{color:var(--ink);background:color-mix(in srgb,var(--ink) 6%,transparent)}
header.top .btn{min-height:42px;padding:0 18px;font-size:.88rem}
.menu-t{display:none;min-height:42px;padding:0 16px;border-radius:999px;border:0;background:var(--ink);color:var(--bg);font-weight:600;cursor:pointer}
.sheet{position:fixed;inset:0;z-index:80;background:var(--bg);display:none;flex-direction:column;padding:20px}
.sheet.open{display:flex}.sheet .hd{display:flex;justify-content:space-between;align-items:center;margin-bottom:28px}
.sheet a.l{font-family:var(--fd);font-weight:var(--dw);font-size:2.2rem;text-decoration:none;padding:6px 0;border-bottom:1px solid var(--ln)}
.sheet .x{width:46px;height:46px;border-radius:50%;border:0;background:var(--ink);color:var(--bg);font-size:1.3rem;cursor:pointer}
.sheet .btn{margin-top:auto;justify-content:center}
.hero{padding:56px 0 70px}.hero .w{display:grid;grid-template-columns:1.05fr .95fr;gap:56px;align-items:center}
.hero h1{font-size:clamp(2.7rem,6.2vw,5.4rem);margin:14px 0 20px}.hero h1 em{font-style:normal;color:var(--ac)}
.hero p.s{font-size:1.1rem;color:var(--mu);max-width:520px}
.hero .cta{display:flex;gap:12px;flex-wrap:wrap;margin:30px 0 26px}
.chips{display:flex;flex-wrap:wrap;gap:8px}.chip{display:inline-flex;align-items:center;gap:7px;padding:7px 13px;border-radius:999px;background:var(--sf);box-shadow:inset 0 0 0 1px var(--ln);font-size:.84rem;font-weight:500;color:var(--ink);text-decoration:none}
.chip svg{width:15px;height:15px;color:var(--ac)}.chip .dot{width:8px;height:8px;border-radius:50%;background:#2e9d58;box-shadow:0 0 0 4px rgba(46,157,88,.16)}.chip .dot.off{background:#b9483a;box-shadow:0 0 0 4px rgba(185,72,58,.16)}
.mosaic{position:relative;min-height:520px}
.mosaic .a{position:absolute;right:0;top:0;width:82%;height:88%;border-radius:var(--r);overflow:hidden;box-shadow:0 30px 70px rgba(0,0,0,.16)}
.mosaic .b{position:absolute;left:0;bottom:0;width:44%;aspect-ratio:1;border-radius:var(--r);overflow:hidden;border:6px solid var(--bg);box-shadow:0 24px 50px rgba(0,0,0,.18)}
.mosaic img{width:100%;height:100%;object-fit:cover}
.mosaic .pick{position:absolute;right:18px;bottom:22px;max-width:62%;padding:14px 16px;border-radius:18px;background:var(--sf);box-shadow:0 18px 40px rgba(0,0,0,.16)}
.mosaic .pick small{display:block;font-size:.74rem;color:var(--mu);font-weight:500}.mosaic .pick b{font-size:.98rem}.mosaic .pick span{color:var(--ac);font-weight:600;margin-left:6px}
.plate{position:relative;min-height:460px;border-radius:var(--r);background:var(--dp);color:var(--di);overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;padding:34px}
.plate::before{content:"";position:absolute;inset:0;background:radial-gradient(circle at 85% 10%,color-mix(in srgb,var(--ac) 60%,transparent),transparent 60%),repeating-radial-gradient(circle at 85% 10%,transparent 0 18px,rgba(255,255,255,.045) 18px 19px)}
.plate .big{position:absolute;right:26px;top:10px;font-family:var(--fd);font-weight:var(--dw);font-size:9rem;line-height:1;color:color-mix(in srgb,var(--di) 10%,transparent)}
.plate ul{position:relative;list-style:none;display:grid;gap:10px}.plate li{display:flex;justify-content:space-between;gap:14px;padding:12px 0;border-bottom:1px solid rgba(255,255,255,.12);font-weight:500}.plate li span{color:var(--di);font-weight:600}
.plate h3{position:relative;font-family:var(--fd);font-weight:var(--dw);font-size:1.5rem;margin-bottom:12px}
.info{background:var(--dp);color:var(--di)}.info .w{display:grid;grid-template-columns:repeat(3,1fr)}
.info a,.info div.c{display:flex;gap:14px;align-items:center;padding:26px 22px;text-decoration:none;border-right:1px solid rgba(255,255,255,.1)}.info .w>:last-child{border-right:0}
.info svg{width:24px;height:24px;flex:none;color:var(--a2)}.info small{display:block;font-size:.78rem;color:var(--dm)}.info b{font-weight:600}
section.s{padding:96px 0}.sh{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;flex-wrap:wrap;margin-bottom:38px}
.sh h2{font-size:clamp(2.1rem,4.4vw,3.5rem);margin-top:10px}.sh p{color:var(--mu);max-width:460px}
.feat{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
.fc{border-radius:var(--r);background:var(--sf);overflow:hidden;box-shadow:inset 0 0 0 1px var(--ln);display:flex;flex-direction:column;transition:transform .5s var(--e),box-shadow .5s}
.fc:hover{transform:translateY(-4px);box-shadow:inset 0 0 0 1px var(--ln),0 24px 50px rgba(0,0,0,.1)}
.fc .ph{aspect-ratio:4/3;overflow:hidden}.fc .ph img{width:100%;height:100%;object-fit:cover;transition:transform 1s var(--e)}.fc:hover .ph img{transform:scale(1.04)}
.fc .tx{padding:18px 20px 22px}.fc .row{display:flex;justify-content:space-between;gap:12px;align-items:baseline}.fc h3{font-size:1.12rem;font-weight:600;letter-spacing:-.01em}.fc .pr{color:var(--ac);font-weight:700;white-space:nowrap}
.fc p{font-size:.9rem;color:var(--mu);margin-top:6px}
.menu{display:grid;grid-template-columns:220px 1fr;gap:48px;align-items:start}
.tabs{position:sticky;top:96px;display:flex;flex-direction:column;gap:4px}
.tabs a{padding:10px 14px;border-radius:12px;text-decoration:none;font-weight:500;color:var(--mu);font-size:.95rem}.tabs a:hover,.tabs a.on{background:var(--sf);color:var(--ink);box-shadow:inset 0 0 0 1px var(--ln)}
.msec+.msec{margin-top:54px}.msec h3{font-family:var(--fd);font-weight:var(--dw);font-size:1.9rem;letter-spacing:-.02em;margin-bottom:6px;scroll-margin-top:96px}.msec .note{color:var(--mu);font-size:.92rem;margin-bottom:14px}
.mi{display:grid;grid-template-columns:1fr auto;gap:6px 18px;padding:18px 0;border-bottom:1px solid var(--ln)}
.mi.hasimg{grid-template-columns:72px 1fr auto;align-items:start}.mi .th{width:72px;height:72px;border-radius:14px;overflow:hidden;grid-row:span 2}.mi .th img{width:100%;height:100%;object-fit:cover}
.mi b{font-weight:600;font-size:1.02rem}.mi .pr{font-weight:700;color:var(--ink);white-space:nowrap}.mi p{grid-column:1/2;color:var(--mu);font-size:.9rem}.mi.hasimg p{grid-column:2/3}
.mi .tg{display:inline-block;margin-left:8px;padding:1px 8px;border-radius:999px;font-size:.7rem;font-weight:600;background:color-mix(in srgb,var(--a2) 22%,transparent);vertical-align:2px}
.story{display:grid;grid-template-columns:.9fr 1.1fr;gap:56px;align-items:center}
.story .ph{border-radius:var(--r);overflow:hidden;aspect-ratio:4/5}.story .ph img{width:100%;height:100%;object-fit:cover}
.story h2{font-size:clamp(2rem,4vw,3.2rem);margin:10px 0 18px}.story p{color:var(--mu);font-size:1.05rem}.story p+p{margin-top:14px}
.offers{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:18px}
.oc{border-radius:var(--r);padding:30px;background:var(--dp);color:var(--di);display:flex;flex-direction:column;gap:12px;min-height:260px}
.oc:nth-child(2){background:var(--ac);color:var(--on)}.oc:nth-child(3){background:var(--sf);color:var(--ink);box-shadow:inset 0 0 0 1px var(--ln)}
.oc h3{font-family:var(--fd);font-weight:var(--dw);font-size:1.7rem;letter-spacing:-.02em}.oc p{opacity:.85}.oc a{margin-top:auto;font-weight:600;display:inline-flex;gap:8px;align-items:center;text-decoration:none}.oc a svg{width:16px;height:16px}
.gal{display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:220px;gap:12px}.gal .g{border-radius:16px;overflow:hidden}.gal .g:nth-child(5n+1){grid-column:span 2;grid-row:span 2}.gal img{width:100%;height:100%;object-fit:cover}
.visit{display:grid;grid-template-columns:1fr 1fr;gap:22px}
.card{border-radius:var(--r);background:var(--sf);box-shadow:inset 0 0 0 1px var(--ln);padding:30px}
table.hrs{width:100%;border-collapse:collapse;margin-top:10px}.hrs td{padding:11px 0;border-bottom:1px solid var(--ln)}.hrs td:last-child{text-align:right;color:var(--mu)}.hrs tr.today td{font-weight:700;color:var(--ink)}
.map{border-radius:var(--r);overflow:hidden;min-height:340px;background:var(--sf);box-shadow:inset 0 0 0 1px var(--ln)}.map iframe{width:100%;height:100%;min-height:340px;border:0;display:block}
.links{display:flex;flex-wrap:wrap;gap:10px;margin-top:20px}
form.req{display:grid;grid-template-columns:1fr 1fr;gap:14px}form.req .full{grid-column:1/-1}
form.req label{display:grid;gap:6px;font-size:.85rem;font-weight:600}
form.req input,form.req select,form.req textarea{width:100%;min-height:50px;padding:12px 14px;border-radius:14px;border:1.5px solid var(--ln);background:var(--bg)}form.req textarea{min-height:110px;resize:vertical}
form.req input:focus,form.req select:focus,form.req textarea:focus{outline:0;border-color:var(--ac)}
.fine{font-size:.8rem;color:var(--mu)}
.faq details{border-bottom:1px solid var(--ln)}.faq summary{cursor:pointer;list-style:none;display:flex;justify-content:space-between;gap:16px;padding:20px 0;font-weight:600;font-size:1.05rem}
.faq summary::after{content:"+";font-size:1.4rem;line-height:1;color:var(--ac);transition:transform .3s var(--e)}.faq details[open] summary::after{transform:rotate(45deg)}.faq p{padding:0 0 20px;color:var(--mu);max-width:720px}
footer.ft{background:var(--dp);color:var(--di);padding:70px 0 30px;margin-top:40px}
footer.ft .w{display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:30px}footer.ft .disp{font-size:2.4rem}footer.ft p,footer.ft a{color:var(--dm);font-size:.92rem;text-decoration:none}footer.ft a:hover{color:var(--di)}
footer.ft h4{font-size:.8rem;color:var(--di);margin-bottom:10px}footer.ft .base{grid-column:1/-1;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:40px;padding-top:20px;border-top:1px solid rgba(255,255,255,.12);font-size:.8rem}
.rv{transition:opacity .9s var(--e),transform .9s var(--e)}.js .rv.pre{opacity:0;transform:translateY(26px)}
.hero .in1,.hero .in2,.hero .in3,.hero .in4{animation:up 1.1s var(--e) both}.hero .in2{animation-delay:.08s}.hero .in3{animation-delay:.18s}.hero .in4{animation-delay:.3s}
@keyframes up{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}
@media(max-width:960px){nav.main{display:none}.menu-t{display:inline-flex;align-items:center}header.top .btn{display:none}
.hero .w{grid-template-columns:1fr;gap:34px}.mosaic{min-height:0;aspect-ratio:1/1.02}.plate{min-height:360px}
.info .w{grid-template-columns:1fr}.info a,.info div.c{border-right:0;border-bottom:1px solid rgba(255,255,255,.1)}
.feat{grid-template-columns:1fr 1fr}.menu{grid-template-columns:1fr}.tabs{position:sticky;top:70px;z-index:5;flex-direction:row;overflow-x:auto;background:var(--bg);padding:10px 0;margin:0 -20px;padding-left:20px;scrollbar-width:none}.tabs a{white-space:nowrap}
.story,.visit{grid-template-columns:1fr}.gal{grid-template-columns:1fr 1fr;grid-auto-rows:160px}footer.ft .w{grid-template-columns:1fr}}
@media(max-width:600px){section.s{padding:72px 0}.feat{grid-template-columns:1fr}form.req{grid-template-columns:1fr}.hero{padding-top:34px}.mosaic .pick{max-width:78%}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}.js .rv.pre{opacity:1;transform:none}}`;
}

export function renderSite(raw) {
  const d = normalise(raw), p = PALETTES[d.palette], f = FONTS[d.fonts];
  const isFood = d.kind === 'restaurant';
  const feats = featured(d), photos = d.photos;
  const heroA = photos[0] || feats[0]?.image || '', heroB = photos[1] || feats[1]?.image || '';
  const orderLinks = Object.entries(ORDER).filter(([k]) => d.links[k]).map(([k, label]) => ({ href: d.links[k], label }));
  const primary = isFood && orderLinks[0] ? { href: orderLinks[0].href, label: d.hero.cta || 'Order online', ext: true }
    : d.booking !== false ? { href: '#book', label: d.hero.cta || (isFood ? 'Book a table' : 'Book now') } : d.phone ? { href: `tel:${tel(d.phone)}`, label: 'Call us' } : { href: '#visit', label: 'Visit us' };
  const menuWord = isFood ? 'Menu' : 'Services';
  const nav = [[menuWord, '#menu'], ...(d.about?.body ? [['About', '#about']] : []), ...(d.offers.length ? [[d.offers[0].title, '#more']] : []), ['Visit', '#visit']];
  const today = (new Date().getDay() + 6) % 7;
  const ratingChip = d.rating ? `<span class="chip">${ICON.star}${e(d.rating)} · ${e(Number(d.reviews || 0) >= 1000 ? (Math.floor(d.reviews / 100) * 100).toLocaleString('en-CA') + '+' : d.reviews || '')} ratings${d.ratingSource ? ' on ' + e(d.ratingSource) : ''}</span>` : '';
  const hoursRows = d.hours ? d.hours.map((h, i) => `<tr${i === today ? ' class="today"' : ''}><td>${DAY_NAMES[i]}</td><td>${h.closed ? 'Closed' : `${fmtT(h.open)} – ${fmtT(h.close)}`}</td></tr>`).join('') : '';
  const title = d.seo?.title || `${d.name}${d.city ? ' | ' + d.city : ''}`;
  const desc = d.seo?.description || d.hero.sub || '';
  const ld = { '@context': 'https://schema.org', '@type': isFood ? 'Restaurant' : 'LocalBusiness', name: d.name, telephone: d.phone || undefined, email: d.email || undefined, image: photos.slice(0, 3),
    address: d.address ? { '@type': 'PostalAddress', streetAddress: d.address } : undefined, servesCuisine: isFood ? d.cuisine || undefined : undefined, url: d.domain ? `https://${d.domain}` : undefined,
    openingHoursSpecification: d.hours ? d.hours.map((h, i) => h.closed ? null : { '@type': 'OpeningHoursSpecification', dayOfWeek: DAY_NAMES[i], opens: h.open, closes: h.close }).filter(Boolean) : undefined,
    hasMenu: isFood ? { '@type': 'Menu', hasMenuSection: d.menu.map((s) => ({ '@type': 'MenuSection', name: s.section, hasMenuItem: s.items.map((i) => ({ '@type': 'MenuItem', name: i.name, description: i.desc || undefined, offers: money(i.price) ? { '@type': 'Offer', price: String(i.price).replace(/[^0-9.]/g, ''), priceCurrency: 'CAD' } : undefined })) })) } : undefined };

  const hero = `<section class="hero"><div class="w">
  <div>
    <span class="k in1">${e(d.hero.eyebrow || [d.cuisine, d.city].filter(Boolean).join(' · '))}</span>
    <h1 class="disp in2">${e(d.hero.title || d.name).replace(/\*(.+?)\*/g, '<em>$1</em>')}</h1>
    <p class="s in3">${e(d.hero.sub)}</p>
    <div class="cta in4"><a class="btn p" href="${e(primary.href)}"${primary.ext ? ' target="_blank" rel="noopener"' : ''}>${e(primary.label)}${ICON.arrow}</a><a class="btn g" href="#menu">${isFood ? 'See the menu' : 'See services'}</a></div>
    <div class="chips in4">${d.hours ? `<span class="chip" id="open"><i class="dot"></i><span>Hours below</span></span>` : ''}${ratingChip}${d.address ? `<a class="chip" href="#visit">${ICON.pin}${e(d.address.split(',')[0])}</a>` : ''}</div>
  </div>
  ${heroA ? `<div class="mosaic in3"><div class="a"><img src="${e(heroA)}" alt="${e(isFood ? 'Food at ' + d.name : d.name)}" fetchpriority="high"></div>${heroB ? `<div class="b"><img src="${e(heroB)}" alt="" loading="lazy"></div>` : ''}${feats[0] ? `<div class="pick"><small>${isFood ? 'Guest favourite' : 'Most booked'}</small><b>${e(feats[0].name)}</b>${money(feats[0].price) ? `<span>${money(feats[0].price)}</span>` : ''}</div>` : ''}</div>`
    : `<div class="plate in3" aria-hidden="true"><span class="big">${e((d.name || '?')[0])}</span><h3>${isFood ? 'From the kitchen' : 'Popular'}</h3><ul>${allItems(d).slice(0, 5).map((i) => `<li>${e(i.name)}<span>${money(i.price)}</span></li>`).join('')}</ul></div>`}
</div></section>`;

  const info = `<div class="info"><div class="w">
  <div class="c">${ICON.clock}<div><small>Today</small><b id="todayHrs">${d.hours ? (d.hours[today].closed ? 'Closed today' : `${fmtT(d.hours[today].open)} – ${fmtT(d.hours[today].close)}`) : e(d.hoursText || 'See hours below')}</b></div></div>
  ${d.address ? `<a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(d.name + ' ' + d.address)}" target="_blank" rel="noopener">${ICON.pin}<div><small>Find us</small><b>${e(d.address)}</b></div></a>` : `<div class="c">${ICON.pin}<div><small>Area</small><b>${e(d.city || '')}</b></div></div>`}
  ${d.phone ? `<a href="tel:${e(tel(d.phone))}">${ICON.phone}<div><small>${isFood ? 'Call for pickup' : 'Call us'}</small><b>${e(d.phone)}</b></div></a>` : d.email ? `<a href="mailto:${e(d.email)}">${ICON.phone}<div><small>Email</small><b>${e(d.email)}</b></div></a>` : ''}
</div></div>`;

  const featHtml = feats.length >= 3 ? `<section class="s"><div class="w">
  <div class="sh rv"><div><span class="k">${isFood ? 'Start here' : 'Most booked'}</span><h2 class="disp">${e(d.featuredTitle || (isFood ? 'Our guests keep ordering these.' : 'What clients book most.'))}</h2></div></div>
  <div class="feat">${feats.map((i) => `<article class="fc rv"><div class="ph"><img src="${e(i.image)}" alt="${e(i.name)}" loading="lazy" decoding="async"></div><div class="tx"><div class="row"><h3>${e(i.name)}</h3><span class="pr">${money(i.price)}</span></div>${i.desc ? `<p>${e(i.desc)}</p>` : ''}</div></article>`).join('')}</div>
</div></section>` : '';

  const menuHtml = `<section class="s" id="menu" style="padding-top:${featHtml ? '20px' : '96px'}"><div class="w">
  <div class="sh rv"><div><span class="k">${menuWord}</span><h2 class="disp">${e(d.menuTitle || (isFood ? 'The full menu.' : 'Services and prices.'))}</h2></div>${d.menuNote ? `<p>${e(d.menuNote)}</p>` : ''}</div>
  <div class="menu">${d.menu.length > 1 ? `<nav class="tabs" aria-label="${menuWord} sections">${d.menu.map((s, i) => `<a href="#m-${slug(s.section)}"${i === 0 ? ' class="on"' : ''}>${e(s.section)}</a>`).join('')}</nav>` : '<div></div>'}
  <div>${d.menu.map((s) => `<div class="msec"><h3 id="m-${slug(s.section)}">${e(s.section)}</h3>${s.note ? `<p class="note">${e(s.note)}</p>` : ''}${s.items.map((i) => `<div class="mi${i.image ? ' hasimg' : ''}">${i.image ? `<div class="th"><img src="${e(i.image)}" alt="${e(i.name)}" loading="lazy" decoding="async"></div>` : ''}<b>${e(i.name)}${(i.tags ?? []).map((t) => `<span class="tg">${e(t)}</span>`).join('')}</b><span class="pr">${money(i.price)}</span>${i.desc ? `<p>${e(i.desc)}</p>` : ''}</div>`).join('')}</div>`).join('')}</div></div>
</div></section>`;

  const storyPhoto = photos[2] || photos[0] || '';
  const about = d.about?.body ? `<section class="s" id="about"><div class="w story">
  ${storyPhoto ? `<div class="ph rv"><img src="${e(storyPhoto)}" alt="" loading="lazy"></div>` : ''}
  <div class="rv"${storyPhoto ? '' : ' style="grid-column:1/-1;max-width:760px"'}><span class="k">${e(d.about.kicker || 'Our story')}</span><h2 class="disp">${e(d.about.title || 'About us')}</h2>${String(d.about.body).split(/\n+/).filter(Boolean).map((t) => `<p>${e(t)}</p>`).join('')}</div>
</div></section>` : '';

  const offers = d.offers.length ? `<section class="s" id="more" style="padding-top:20px"><div class="w"><div class="offers">${d.offers.map((o) => `<article class="oc rv"><span class="k" style="color:inherit;opacity:.75">${e(o.kicker || '')}</span><h3>${e(o.title)}</h3><p>${e(o.body)}</p><a href="#book" data-kind="${e(o.title)}">${e(o.cta || 'Ask us')}${ICON.arrow}</a></article>`).join('')}</div></div></section>` : '';

  const gallery = photos.length >= 5 ? `<section class="s" style="padding-top:20px"><div class="w"><div class="gal">${photos.slice(0, 9).map((u) => `<div class="g rv"><img src="${e(u)}" alt="" loading="lazy" decoding="async"></div>`).join('')}</div></div></section>` : '';

  const visit = `<section class="s" id="visit"><div class="w">
  <div class="sh rv"><div><span class="k">Visit</span><h2 class="disp">${e(d.visitTitle || (isFood ? 'Come hungry.' : 'Find us.'))}</h2></div></div>
  <div class="visit">
    <div class="card rv"><h3 class="disp" style="font-size:1.5rem">Hours</h3>${d.hours ? `<table class="hrs">${hoursRows}</table>` : `<p style="margin-top:10px;color:var(--mu)">${e(d.hoursText || 'Call us for today\u2019s hours.')}</p>`}
      <div class="links">${d.phone ? `<a class="btn p" href="tel:${e(tel(d.phone))}">Call ${e(d.phone)}</a>` : ''}${orderLinks.map((o) => `<a class="btn g" href="${e(o.href)}" target="_blank" rel="noopener">${e(o.label)}</a>`).join('')}</div></div>
    <div class="map rv">${d.address ? `<iframe title="Map to ${e(d.name)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${encodeURIComponent(d.name + ', ' + d.address)}&output=embed"></iframe>` : ''}</div>
  </div>
</div></section>`;

  const bk = d.bookingForm ?? {};
  const book = d.booking !== false ? `<section class="s" id="book" style="padding-top:20px"><div class="w"><div class="card rv" style="display:grid;grid-template-columns:.8fr 1.2fr;gap:40px" id="bookcard">
  <div><span class="k">${e(bk.kicker || (isFood ? 'Groups & catering' : 'Book'))}</span><h2 class="disp" style="font-size:clamp(1.9rem,3.6vw,2.8rem);margin:10px 0 14px">${e(bk.title || (isFood ? 'Planning something bigger?' : 'Request a time.'))}</h2><p style="color:var(--mu)">${e(bk.body || (isFood ? 'Tell us the date, time and how many people. We\u2019ll confirm by phone or email.' : 'Pick a service and a time that suits you. We\u2019ll confirm by phone or email.'))}</p></div>
  <form class="req" id="req" novalidate>
    <label>Name<input name="name" autocomplete="name" required></label><label>Phone<input name="phone" type="tel" autocomplete="tel" required></label>
    <label>Date<input name="date" type="date" required></label><label>${isFood ? 'Guests' : 'Time'}${isFood ? '<input name="guests" type="number" min="1" value="2">' : '<input name="time" type="time">'}</label>
    <label class="full">${isFood ? 'What is it for?' : 'Service'}<select name="kind">${(isFood ? ['Table for a group', ...d.offers.map((o) => o.title), 'Catering', 'Something else'] : [...allItems(d).map((i) => i.name), 'Something else']).filter((v, i, a) => a.indexOf(v) === i).map((o) => `<option>${e(o)}</option>`).join('')}</select></label>
    <label class="full">Anything else<textarea name="msg"></textarea></label>
    <div class="full" style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><button class="btn p" type="submit">Send request${ICON.arrow}</button><span class="fine" id="reqnote">${d.email ? 'Opens your email app with the details filled in.' : 'We\u2019ll call you back to confirm.'}</span></div>
  </form></div></div></section>` : '';

  const faq = d.faq.length ? `<section class="s faq" style="padding-top:20px"><div class="w" style="max-width:860px"><div class="sh rv"><div><span class="k">Good to know</span><h2 class="disp">Questions</h2></div></div>${d.faq.map((q) => `<details class="rv"><summary>${e(q.q)}</summary><p>${e(q.a)}</p></details>`).join('')}</div></section>` : '';

  const social = Object.entries({ Instagram: d.links.instagram, Facebook: d.links.facebook, TikTok: d.links.tiktok, Google: d.links.maps }).filter(([, v]) => v);
  const foot = `<footer class="ft"><div class="w">
  <div><div class="disp">${e(d.name)}</div><p style="margin-top:12px;max-width:340px">${e(d.tagline || d.hero.sub || '')}</p></div>
  <div><h4>Visit</h4><p>${e(d.address || d.city || '')}</p>${d.phone ? `<p><a href="tel:${e(tel(d.phone))}">${e(d.phone)}</a></p>` : ''}${d.email ? `<p><a href="mailto:${e(d.email)}">${e(d.email)}</a></p>` : ''}</div>
  <div><h4>${orderLinks.length ? 'Order' : 'Follow'}</h4>${[...orderLinks.map((o) => [o.label, o.href]), ...social].map(([l, h]) => `<p><a href="${e(h)}" target="_blank" rel="noopener">${e(l)}</a></p>`).join('')}</div>
  <div class="base"><span>© <span id="yr">${new Date().getFullYear()}</span> ${e(d.name)}</span><a href="https://brassawning.com" target="_blank" rel="noopener">Site by Brass Awning</a></div>
</div></footer>`;

  const js = `(function(){var d=document.documentElement;d.classList.add('js');
var H=${JSON.stringify(d.hours)},el=document.getElementById('open');
function m(t){var a=String(t||'').split(':');return (+a[0])*60+(+a[1]||0)}
if(H&&el){var n=new Date(),i=(n.getDay()+6)%7,h=H[i],c=n.getHours()*60+n.getMinutes(),dot=el.querySelector('.dot'),tx=el.querySelector('span');
function f(t){var a=String(t).split(':'),x=+a[0],y=+a[1]||0;return (x%12||12)+(y?':'+(y<10?'0':'')+y:'')+(x>=12?'pm':'am')}
var o=h&&!h.closed&&(m(h.close)>m(h.open)?(c>=m(h.open)&&c<m(h.close)):(c>=m(h.open)||c<m(h.close)));
if(o){tx.textContent='Open now \u00b7 until '+f(h.close)}else{dot.classList.add('off');var k=0,j=i,msg='Closed';for(;k<7;k++){var x=H[j];if(x&&!x.closed&&(k>0||c<m(x.open))){msg='Closed \u00b7 opens '+(k===0?'at ':k===1?'tomorrow ':['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][j]+' ')+f(x.open);break}j=(j+1)%7}tx.textContent=msg}}
var rv=[].slice.call(document.querySelectorAll('.rv'));
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){rv.forEach(function(e){if(e.getBoundingClientRect().top>innerHeight*.9)e.classList.add('pre')});
var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.remove('pre');io.unobserve(x.target)}})},{rootMargin:'0px 0px -8% 0px'});rv.forEach(function(e){io.observe(e)});
setTimeout(function(){rv.forEach(function(e){e.classList.remove('pre')})},4000)}
var sh=document.getElementById('sheet'),tg=document.getElementById('menuT');
function cl(){sh.classList.remove('open');tg.setAttribute('aria-expanded','false');document.body.style.overflow=''}
if(tg){tg.onclick=function(){sh.classList.add('open');tg.setAttribute('aria-expanded','true');document.body.style.overflow='hidden';sh.querySelector('a').focus()};sh.querySelector('.x').onclick=cl;[].forEach.call(sh.querySelectorAll('a'),function(a){a.addEventListener('click',cl)});addEventListener('keydown',function(e){if(e.key==='Escape')cl()})}
var tabs=[].slice.call(document.querySelectorAll('.tabs a'));if(tabs.length&&'IntersectionObserver' in window){var so=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){tabs.forEach(function(a){a.classList.toggle('on',a.getAttribute('href')==='#'+x.target.id)})}})},{rootMargin:'-20% 0px -70% 0px'});tabs.forEach(function(a){var t=document.getElementById(a.getAttribute('href').slice(1));if(t)so.observe(t)})}
[].forEach.call(document.querySelectorAll('[data-kind]'),function(a){a.addEventListener('click',function(){var s=document.querySelector('#req select');if(s){[].forEach.call(s.options,function(o){if(o.text===a.dataset.kind)s.value=o.text})}})});
var fm=document.getElementById('req');if(fm)fm.onsubmit=function(ev){ev.preventDefault();var f=fm.elements;if(!f.name.value.trim()||!f.phone.value.trim()){document.getElementById('reqnote').textContent='Please add your name and phone number.';return}
var body=[].slice.call(f).filter(function(x){return x.name&&x.value}).map(function(x){return x.name+': '+x.value}).join('\\n');
${d.email ? `location.href='mailto:${e(d.email)}?subject='+encodeURIComponent('Request from the website: '+f.kind.value)+'&body='+encodeURIComponent(body)` : `document.getElementById('reqnote').textContent=${JSON.stringify(d.phone ? 'Thanks! Please call ' + d.phone + ' to confirm.' : 'Thanks!')}`}};
})();`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(title)}</title>
<meta name="description" content="${e(desc)}">
<meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(desc)}"><meta property="og:type" content="website">${heroA ? `<meta property="og:image" content="${e(heroA)}">` : ''}
<meta name="theme-color" content="${p.bg}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?${f.css}&display=swap" rel="stylesheet">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
<style>${css(p, f)}</style>
</head>
<body>
${d.announcement ? `<div class="bar">${e(d.announcement)}</div>` : ''}
<header class="top"><div class="w"><a class="wm" href="#">${e(d.name)}</a><nav class="main" aria-label="Main">${nav.map(([l, h]) => `<a href="${h}">${e(l)}</a>`).join('')}</nav><a class="btn p" href="${e(primary.href)}"${primary.ext ? ' target="_blank" rel="noopener"' : ''}>${e(primary.label)}</a><button class="menu-t" id="menuT" aria-expanded="false" aria-controls="sheet">Menu</button></div></header>
<div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-label="Menu"><div class="hd"><span class="wm">${e(d.name)}</span><button class="x" aria-label="Close">×</button></div>${nav.map(([l, h]) => `<a class="l" href="${h}">${e(l)}</a>`).join('')}<a class="btn p" href="${e(primary.href)}"${primary.ext ? ' target="_blank" rel="noopener"' : ''}>${e(primary.label)}${ICON.arrow}</a></div>
<main>
${hero}
${info}
${featHtml}
${menuHtml}
${about}
${offers}
${gallery}
${visit}
${book}
${faq}
</main>
${foot}
<script>${js}</script>
</body>
</html>`;
}

// Owner dashboard: a working preview that saves in the owner's browser. Connecting it to a database
// (so changes reach the live site) is a separate step, said plainly on the page.
export function renderDash(raw) {
  const d = normalise(raw), p = PALETTES[d.palette], f = FONTS[d.fonts];
  const data = { name: d.name, menu: d.menu.map((s) => ({ section: s.section, items: s.items.map((i) => ({ name: i.name, price: String(i.price ?? '').replace(/[^0-9.]/g, ''), desc: i.desc || '', soldOut: false })) })), hours: d.hours, announcement: d.announcement || '' };
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>${e(d.name)} · Dashboard</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?${f.css}&display=swap" rel="stylesheet">
<style>:root{--bg:${p.bg};--sf:${p.surface};--ink:${p.ink};--mu:${p.muted};--ln:${p.line};--ac:${p.accent};--dp:${p.deep};--di:${p.deepInk};--fd:"${f.display}",Georgia,serif;--fb:"${f.body}",system-ui,sans-serif}
*{box-sizing:border-box;margin:0;padding:0}body{background:var(--bg);color:var(--ink);font:15px/1.5 var(--fb)}button,input,textarea,select{font:inherit;color:inherit}
:focus-visible{outline:2.5px solid var(--ac);outline-offset:2px;border-radius:6px}
.top{background:var(--dp);color:var(--di);padding:18px 24px;display:flex;align-items:center;gap:16px;flex-wrap:wrap}.top h1{font-family:var(--fd);font-size:1.5rem;font-weight:600;margin-right:auto}
.tabs{display:flex;gap:4px;background:rgba(255,255,255,.08);padding:4px;border-radius:999px}.tabs button{border:0;background:none;color:var(--di);padding:8px 16px;border-radius:999px;cursor:pointer;font-weight:500;opacity:.75}.tabs button.on{background:var(--di);color:var(--dp);opacity:1}
.note{background:color-mix(in srgb,var(--ac) 10%,var(--sf));border-bottom:1px solid var(--ln);padding:10px 24px;font-size:.85rem;color:var(--mu)}
main{max-width:1000px;margin:0 auto;padding:28px 20px 80px}.card{background:var(--sf);border-radius:18px;box-shadow:inset 0 0 0 1px var(--ln);padding:22px;margin-bottom:18px}
h2{font-family:var(--fd);font-size:1.4rem;margin-bottom:12px}.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}.stat b{display:block;font-size:2rem;font-family:var(--fd)}.stat small{color:var(--mu)}
.row{display:grid;grid-template-columns:1fr 110px 120px;gap:12px;align-items:center;padding:12px 0;border-bottom:1px solid var(--ln)}.row:last-child{border-bottom:0}.row .n b{display:block}.row .n small{color:var(--mu)}
input.price,input.t,textarea{width:100%;padding:10px 12px;border-radius:12px;border:1.5px solid var(--ln);background:var(--bg)}textarea{min-height:90px}
.sw{display:inline-flex;align-items:center;gap:8px;cursor:pointer;font-size:.85rem;font-weight:500;user-select:none}.sw input{appearance:none;width:42px;height:24px;border-radius:999px;background:var(--ln);position:relative;cursor:pointer;transition:background .2s}.sw input::after{content:"";position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;transition:transform .2s}.sw input:checked{background:#b9483a}.sw input:checked::after{transform:translateX(18px)}
.btn{border:0;border-radius:999px;padding:11px 20px;background:var(--ac);color:#fff;font-weight:600;cursor:pointer}.btn.g{background:transparent;color:var(--ink);box-shadow:inset 0 0 0 1.5px var(--ln)}
.hr{display:grid;grid-template-columns:120px 1fr 1fr 110px;gap:10px;align-items:center;padding:8px 0}.toast{position:fixed;left:50%;bottom:24px;translate:-50% 0;background:var(--dp);color:var(--di);padding:12px 18px;border-radius:999px;opacity:0;transition:opacity .3s}.toast.on{opacity:1}
[hidden]{display:none!important}@media(max-width:640px){.row{grid-template-columns:1fr 90px}.row .sw{grid-column:1/-1}.stats{grid-template-columns:1fr}.hr{grid-template-columns:1fr 1fr}}</style></head>
<body>
<div class="top"><h1>${e(d.name)}</h1><div class="tabs" role="tablist"><button class="on" data-t="today">Today</button><button data-t="menu">${d.kind === 'restaurant' ? 'Menu' : 'Services'}</button><button data-t="hours">Hours</button><button data-t="news">Announcement</button></div></div>
<div class="note">Preview dashboard: your changes are saved in this browser. To make them update the live website, connect it to a database (Brass Awning sets this up on the Business Online plan).</div>
<main>
<section data-p="today"><div class="card"><div class="stats"><div class="stat"><small>Items on the ${d.kind === 'restaurant' ? 'menu' : 'list'}</small><b id="sN">0</b></div><div class="stat"><small>Sold out today</small><b id="sS">0</b></div><div class="stat"><small>Today</small><b id="sT" style="font-size:1.2rem;margin-top:10px">–</b></div></div></div>
<div class="card"><h2>Quick sold-out switches</h2><p style="color:var(--mu);margin-bottom:8px">Flip a dish off when it runs out, and back on tomorrow.</p><div id="quick"></div></div></section>
<section data-p="menu" hidden><div class="card"><h2>Prices and descriptions</h2><div id="ed"></div><div style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap"><button class="btn" id="save">Save changes</button><button class="btn g" id="exp">Download menu file</button></div></div></section>
<section data-p="hours" hidden><div class="card"><h2>Opening hours</h2><div id="hrs"></div><button class="btn" id="saveH" style="margin-top:12px">Save hours</button></div></section>
<section data-p="news" hidden><div class="card"><h2>Announcement bar</h2><p style="color:var(--mu);margin-bottom:10px">Holiday hours, a new special, a closure. Shown at the top of the website.</p><textarea id="ann"></textarea><div style="margin-top:12px"><button class="btn" id="saveA">Save announcement</button></div></div></section>
</main><div class="toast" id="toast" role="status"></div>
<script>(function(){var KEY='ba-dash-'+${JSON.stringify(slug(d.name))},D0=${JSON.stringify(data).replace(/</g, '\\u003c')},D;
try{D=JSON.parse(localStorage.getItem(KEY))||D0}catch(e){D=D0}
function save(m){try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}var t=document.getElementById('toast');t.textContent=m||'Saved.';t.classList.add('on');setTimeout(function(){t.classList.remove('on')},1800);paint()}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
function items(){var a=[];D.menu.forEach(function(s,si){s.items.forEach(function(it,ii){a.push({s:s.section,si:si,ii:ii,it:it})})});return a}
function paint(){var a=items();document.getElementById('sN').textContent=a.length;document.getElementById('sS').textContent=a.filter(function(x){return x.it.soldOut}).length;
var i=(new Date().getDay()+6)%7,h=D.hours&&D.hours[i];function f(t){var a=String(t||'').split(':'),x=+a[0],y=+a[1]||0;if(isNaN(x))return '';return (x%12||12)+(y?':'+(y<10?'0':'')+y:'')+(x>=12?'pm':'am')}document.getElementById('sT').textContent=h?(h.closed?'Closed':f(h.open)+' – '+f(h.close)):'Hours not set';
document.getElementById('quick').innerHTML=a.map(function(x){return '<div class="row"><div class="n"><b>'+esc(x.it.name)+'</b><small>'+esc(x.s)+'</small></div><span>'+(x.it.price?'$'+esc(x.it.price):'')+'</span><label class="sw"><input type="checkbox" data-so="'+x.si+'.'+x.ii+'"'+(x.it.soldOut?' checked':'')+'> Sold out</label></div>'}).join('');
document.getElementById('ed').innerHTML=D.menu.map(function(s,si){return '<h3 style="margin:18px 0 6px">'+esc(s.section)+'</h3>'+s.items.map(function(it,ii){return '<div class="row"><div class="n"><b>'+esc(it.name)+'</b><input class="t" data-d="'+si+'.'+ii+'" value="'+esc(it.desc)+'" placeholder="Short description" aria-label="Description of '+esc(it.name)+'"></div><input class="price" inputmode="decimal" data-p="'+si+'.'+ii+'" value="'+esc(it.price)+'" aria-label="Price of '+esc(it.name)+'"><label class="sw"><input type="checkbox" data-so="'+si+'.'+ii+'"'+(it.soldOut?' checked':'')+'> Sold out</label></div>'}).join('')}).join('');
document.getElementById('hrs').innerHTML=DAYS.map(function(n,i){var h=(D.hours||[])[i]||{open:'11:00',close:'21:00'};return '<div class="hr"><b>'+n+'</b><input class="t" type="time" data-o="'+i+'" value="'+esc(h.open||'')+'"><input class="t" type="time" data-c="'+i+'" value="'+esc(h.close||'')+'"><label class="sw"><input type="checkbox" data-x="'+i+'"'+(h.closed?' checked':'')+'> Closed</label></div>'}).join('');
document.getElementById('ann').value=D.announcement||''}
function at(k){var p=k.split('.');return D.menu[+p[0]].items[+p[1]]}
document.addEventListener('change',function(e){var t=e.target;if(t.dataset.so){at(t.dataset.so).soldOut=t.checked;save(t.checked?'Marked sold out.':'Back on.')}});
document.getElementById('save').onclick=function(){[].forEach.call(document.querySelectorAll('[data-p]'),function(i){if(i.tagName==='INPUT')at(i.dataset.p).price=i.value.replace(/[^0-9.]/g,'')});[].forEach.call(document.querySelectorAll('[data-d]'),function(i){at(i.dataset.d).desc=i.value});save()};
document.getElementById('saveH').onclick=function(){D.hours=DAYS.map(function(n,i){return{open:document.querySelector('[data-o="'+i+'"]').value,close:document.querySelector('[data-c="'+i+'"]').value,closed:document.querySelector('[data-x="'+i+'"]').checked}});save('Hours saved.')};
document.getElementById('saveA').onclick=function(){D.announcement=document.getElementById('ann').value.trim();save('Announcement saved.')};
document.getElementById('exp').onclick=function(){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(D,null,2)],{type:'application/json'}));a.download='menu.json';a.click()};
[].forEach.call(document.querySelectorAll('.tabs button'),function(b){b.onclick=function(){[].forEach.call(document.querySelectorAll('.tabs button'),function(x){x.classList.toggle('on',x===b)});[].forEach.call(document.querySelectorAll('main section'),function(s){s.hidden=s.dataset.p!==b.dataset.t})}});
paint()})();</script>
</body></html>`;
}
