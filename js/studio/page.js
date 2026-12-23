// Studio page engine: turns a page (a plain JSON object: theme + sections) into one self-contained HTML file.
// The AI and the editor only ever change the JSON; layout, type and motion live here. The base CSS is the finished,
// still page. The small runtime adds motion on top, by writing scroll progress into --p, so a page with no
// JavaScript, reduced motion or an old browser is always complete and readable.
import { art, ART_IDS } from './art.js?v=1';
import { THEMES } from './themes.js?v=1';

export const TYPES = {
  hero: 'Hero', ticker: 'Moving line', statement: 'Big statement', stack: 'Stacking cards', rail: 'Sideways gallery', feature: 'Picture and text',
  grid: 'Feature grid', steps: 'Steps', list: 'List with prices or times', plans: 'Plans', faq: 'Questions', contact: 'Contact form',
};
export const LAYOUTS = ['giant', 'split', 'window', 'fan'];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const str = (v, n = 400) => (typeof v === 'string' || typeof v === 'number' ? String(v) : '').replace(/\s+/g, ' ').trim().slice(0, n);
const HEX = /^#[0-9a-f]{6}$/i;
const lum = (h) => { const x = parseInt(h.slice(1), 16), c = [x >> 16, (x >> 8) & 255, x & 255].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
export const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const best = (bg, ...opts) => opts.find((o) => contrast(o, bg) >= 4.5) ?? opts.slice().sort((a, b) => contrast(b, bg) - contrast(a, bg))[0];
const link = (h) => { const u = str(h, 500); return /^(https?:\/\/|mailto:|tel:|#[\w-]*$)/i.test(u) ? u : '#contact'; };
const pic = (u) => (/^https:\/\/[^\s"'<>\\]+$/i.test(String(u ?? '')) ? String(u) : '');
export const newId = () => Math.random().toString(36).slice(2, 8);

// Cleans anything (AI output, an old save) into a page the renderer can trust.
const LISTY = { ticker: 14, stack: 6, rail: 8, grid: 7, steps: 6, list: 24, plans: 4, faq: 10 };
export function clean(p) {
  const x = p && typeof p === 'object' ? p : {};
  const out = { v: 1, name: str(x.name, 60) || 'Untitled', theme: THEMES[x.theme] ? x.theme : Object.keys(THEMES)[0], motion: ['full', 'calm', 'off'].includes(x.motion) ? x.motion : 'full',
    accent: HEX.test(x.accent ?? '') ? x.accent : '', cta: str(x.cta, 28), tagline: str(x.tagline, 120), email: str(x.email, 120), phone: str(x.phone, 40), address: str(x.address, 160),
    seo: { title: str(x.seo?.title, 70), description: str(x.seo?.description, 170) }, sections: [] };
  const ids = new Set();
  for (const s of (Array.isArray(x.sections) ? x.sections : []).slice(0, 16)) {
    const c = cleanSection(s); if (!c) continue;
    if (ids.has(c.id)) c.id = newId(); ids.add(c.id); out.sections.push(c);
  }
  return out;
}
export function cleanSection(s) {
  if (!s || !TYPES[s.type]) return null;
  const c = { id: /^[a-z0-9]{3,12}$/.test(s.id ?? '') ? s.id : newId(), type: s.type };
  if (s.type === 'hero') c.layout = LAYOUTS.includes(s.layout) ? s.layout : 'giant';
  for (const [k, n] of [['title', 140], ['body', 600], ['text', 420], ['cta', 32], ['cta2', 32], ['note', 160]]) if (s[k] != null && str(s[k], n)) c[k] = str(s[k], n);
  if (s.href) c.href = link(s.href);
  if (s.flip) c.flip = true;
  Object.assign(c, media(s));
  if (LISTY[s.type]) c.items = (Array.isArray(s.items) ? s.items : []).slice(0, LISTY[s.type]).map((i) => (typeof i === 'string' ? { title: str(i, 80) } : { ...media(i ?? {}), ...Object.fromEntries([['title', 90], ['body', 360], ['meta', 40], ['per', 24], ['cta', 32]].map(([k, n]) => [k, str(i?.[k], n)]).filter(([, v]) => v)), ...(Array.isArray(i?.points) ? { points: i.points.map((q) => str(q, 90)).filter(Boolean).slice(0, 7) } : {}) })).filter((i) => i.title);
  if (LISTY[s.type] && !c.items.length) return null;
  if (s.type === 'hero' && Array.isArray(s.arts)) c.arts = s.arts.filter((a) => ART_IDS.includes(a)).slice(0, 5);
  if (s.type === 'statement' && !c.text) c.text = c.title || c.body || 'Say one clear thing here.';
  if (!c.title && !['ticker', 'statement', 'hero'].includes(s.type)) c.title = TYPES[s.type];
  if (s.type === 'hero' && !c.title) c.title = 'Your headline goes here';
  return c;
}
const media = (s) => ({ ...(ART_IDS.includes(s.art) ? { art: s.art } : {}), ...(Number.isInteger(s.v) ? { v: Math.abs(s.v) % 4 } : {}), ...(pic(s.img) ? { img: pic(s.img) } : {}), ...(str(s.alt, 140) ? { alt: str(s.alt, 140) } : {}) });

export function themeOf(p) {
  const t = { ...THEMES[p.theme] };
  if (p.accent) t.ac = p.accent;
  t.paper = t.paper || best(t.ink, '#ffffff', t.bg);
  t.on = best(t.ac, t.ink, '#ffffff', '#000000', t.bg);
  t.altInk = best(t.alt, t.ink, '#ffffff', '#000000', t.bg);
  t.softInk = best(t.soft, t.ink, '#000000', '#ffffff');
  t.link = contrast(t.ac, t.bg) >= 4.5 ? t.ac : t.ink;
  return t;
}

const css = (t) => `:root{--bg:${t.bg};--ink:${t.ink};--ac:${t.ac};--on:${t.on};--alt:${t.alt};--ai:${t.altInk};--so:${t.soft};--si:${t.softInk};--pa:${t.paper};--lk:${t.link};--mu:color-mix(in srgb,var(--ink) 78%,var(--bg));--ln:color-mix(in srgb,var(--ink) 20%,transparent);--r:${t.r}px;--fd:${t.fd};--fb:${t.fb};--dw:${t.dw};--ls:${t.ls || '-.03em'};--lh:${t.lh || 0.98};--k:${t.k || 1};--vh:100vh;--e:cubic-bezier(.16,1,.3,1);--g:max(20px,4vw)}
@supports(height:1svh){:root{--vh:100svh}}
*{box-sizing:border-box;margin:0;padding:0;min-width:0}html{-webkit-text-size-adjust:100%;scroll-behavior:smooth;scroll-padding-top:80px}
body{background:var(--bg);color:var(--ink);font:400 17px/1.55 var(--fb);-webkit-font-smoothing:antialiased;overflow-x:clip}
img,svg{display:block;max-width:100%}a{color:inherit}button,input,textarea{font:inherit;color:inherit}
::selection{background:var(--ac);color:var(--on)}:focus-visible{outline:3px solid var(--ink);outline-offset:3px}
h1,h2,h3{font-family:var(--fd);font-weight:var(--dw);letter-spacing:var(--ls);line-height:var(--lh);text-wrap:balance;overflow-wrap:break-word;${t.up ? 'text-transform:uppercase;' : ''}}
h2{font-size:calc(clamp(2.3rem,5.6vw,5rem)*var(--k));max-width:15ch}h3{font-size:calc(clamp(1.5rem,2.4vw,2.2rem)*var(--k));line-height:1.08}p{text-wrap:pretty}
.w{padding-inline:var(--g);max-width:1500px;margin-inline:auto}.s{padding-block:clamp(76px,11vw,168px)}.lead{font-size:clamp(1.1rem,1.5vw,1.35rem);line-height:1.5;max-width:44ch}
.fig{position:relative;overflow:hidden;border-radius:var(--r);background:var(--so)}.fig>*{width:100%;height:100%;object-fit:cover}.fig .art,.fig img{position:absolute;inset:0}
.b{display:inline-flex;align-items:center;justify-content:center;min-height:54px;padding:0 26px;border-radius:min(var(--r),27px);background:var(--ac);color:var(--on);font-weight:600;text-decoration:none;border:0;cursor:pointer;transition:transform .2s var(--e)}
.b:hover{transform:translateY(-2px)}.b:active{transform:scale(.97)}.b.o{background:none;color:inherit;box-shadow:inset 0 0 0 2px currentColor}.acts{display:flex;flex-wrap:wrap;gap:12px;margin-top:30px}
.skip{position:absolute;left:12px;top:-80px;z-index:99;background:var(--ink);color:var(--bg);padding:12px 18px}.skip:focus{top:12px}
.hd{position:sticky;top:0;z-index:40;background:var(--bg)}.hd .w{display:flex;align-items:center;gap:28px;height:72px}.logo{font-family:var(--fd);font-weight:var(--dw);font-size:1.45rem;letter-spacing:-.02em;text-decoration:none;margin-right:auto;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hd nav{display:flex;gap:26px}.hd nav a{text-decoration:none;font-weight:500;padding:10px 0;background:linear-gradient(currentColor,currentColor) 0 80%/0 2px no-repeat;transition:background-size .35s var(--e)}.hd nav a:hover{background-size:100% 2px}.hd .b{min-height:44px;padding:0 20px;white-space:nowrap}
.hero h1{font-size:calc(clamp(3.1rem,10.4vw,10.5rem)*var(--k))}
.giant{padding-top:clamp(28px,5vw,64px)}.giant .row{display:grid;grid-template-columns:1fr auto;gap:30px;align-items:end;margin-top:clamp(22px,3vw,44px)}.giant .acts{margin:0}.giant .fig{height:min(74vh,760px);height:calc(var(--vh)*.74);margin-top:clamp(28px,4vw,56px);border-radius:0}
.split .w{display:grid;grid-template-columns:1.05fr .95fr;gap:clamp(28px,5vw,80px);align-items:center;min-height:calc(var(--vh) - 72px);padding-block:28px}.split h1{font-size:calc(clamp(2.9rem,6.6vw,7rem)*var(--k))}.split .lead{margin-top:26px}.split .fig{height:calc(var(--vh)*.8);min-height:380px}
.window{padding-top:clamp(24px,4vw,52px)}.window .tx{text-align:center}.window h1{margin-inline:auto;max-width:15ch;font-size:calc(clamp(2.7rem,min(8vw,12.5vh),8rem)*var(--k))}.window .lead{margin:22px auto 0}.window .acts{justify-content:center}.window .fig{height:calc(var(--vh)*.8);margin-top:44px;border-radius:0}
.fan{padding-top:clamp(28px,5vw,64px);overflow:clip}.fan .tx{text-align:center}.fan h1{margin-inline:auto;max-width:13ch;font-size:calc(clamp(2.9rem,7.6vw,7.6rem)*var(--k))}.fan .lead{margin:24px auto 0}.fan .acts{justify-content:center}
.deck{display:flex;justify-content:center;margin-top:clamp(40px,5vw,70px);padding-bottom:50px}.deck .fig{flex:none;width:clamp(150px,21vw,320px);aspect-ratio:3/4;margin-inline:-1.2vw;transform:translateY(calc(var(--o)*var(--o)*9px)) rotate(calc(var(--o)*5deg))}
.tick{overflow:hidden;background:var(--ac);color:var(--on);padding:20px 0}.tick>div{display:flex;width:max-content}.tick ul{display:flex;list-style:none;flex:none}.tick li{font-family:var(--fd);font-weight:var(--dw);font-size:calc(clamp(1.6rem,3.4vw,3.2rem)*var(--k));line-height:1.1;letter-spacing:var(--ls);white-space:nowrap;padding-inline:.55em;${t.up ? 'text-transform:uppercase' : ''}}
.tick li::after{content:"";display:inline-block;width:.34em;height:.34em;border-radius:min(var(--r),50%);background:currentColor;margin-left:1.1em;vertical-align:.12em}
.state p{font-family:var(--fd);font-weight:var(--dw);letter-spacing:var(--ls);line-height:1.08;font-size:calc(clamp(2rem,5.2vw,5.2rem)*var(--k));max-width:22ch}.state small{display:block;font:500 1.05rem/1.5 var(--fb);letter-spacing:0;margin-top:28px;max-width:50ch}
.stack h2,.rail h2,.grid h2,.steps h2{margin-bottom:clamp(30px,4vw,60px)}
.card{display:grid;grid-template-columns:1fr 1fr;min-height:min(74vh,640px);border-radius:calc(var(--r)*1.6);overflow:hidden;margin-bottom:20px}.card .tx{padding:clamp(26px,4vw,64px);display:flex;flex-direction:column;justify-content:space-between;gap:28px}.card h3{font-size:calc(clamp(2rem,4.2vw,4rem)*var(--k));line-height:1}.card p{font-size:1.15rem;max-width:36ch}.card .fig{border-radius:0;min-height:260px}
.c0{background:var(--ac);color:var(--on)}.c1{background:var(--alt);color:var(--ai)}.c2{background:var(--so);color:var(--si)}.c3{background:var(--ink);color:var(--bg)}
.track{display:flex;gap:clamp(16px,2vw,30px);padding-inline:var(--g);overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:14px}.track article{flex:none;width:min(78vw,480px);scroll-snap-align:center}.track .fig{aspect-ratio:4/5;max-height:56vh;width:100%}.track h3{margin-top:18px}.track p{color:var(--mu);margin-top:6px}.track .hd2{display:flex;justify-content:space-between;align-items:baseline;gap:14px;margin-top:18px}.track .hd2 h3{margin:0}.track .mt{font-weight:600;white-space:nowrap}
.feature .w{display:grid;grid-template-columns:1.15fr .85fr;gap:clamp(30px,6vw,100px);align-items:center}.feature .fig{height:clamp(380px,46vw,740px)}.feature .lead{margin-top:24px}.feature.flip .fig{order:2}.feature.flip .w{grid-template-columns:.85fr 1.15fr}
.cells{display:grid;grid-template-columns:repeat(6,1fr);gap:16px}.cell{grid-column:span 2;border-radius:var(--r);padding:clamp(22px,2.4vw,36px);background:color-mix(in srgb,var(--ink) 8%,var(--bg));min-height:250px;display:flex;flex-direction:column;justify-content:flex-end;gap:10px;position:relative;overflow:hidden}.cell:nth-child(1){grid-column:span 4;min-height:400px;padding:0;display:grid;grid-template-columns:1fr 1fr;background:var(--alt);color:var(--ai)}.cell:nth-child(1) .tx{align-self:end;padding:clamp(22px,2.4vw,36px)}.cell:nth-child(1) .tx p{margin-top:10px}.cell:nth-child(1) .fig{border-radius:0;height:100%;min-height:240px}.cell:nth-child(2){background:var(--ac);color:var(--on)}.cells.n3 .cell:nth-child(3){grid-column:span 6;min-height:190px}.cells.n4 .cell:nth-child(n+3){grid-column:span 3}.cells.n6 .cell:nth-child(6){grid-column:span 6;min-height:170px}
.steps .w{display:grid;grid-template-columns:.8fr 1.2fr;gap:clamp(30px,6vw,100px)}.steps h2{position:sticky;top:110px;align-self:start}.steps ol{list-style:none;position:relative;padding-left:clamp(52px,6vw,96px);counter-reset:n}.steps ol::before,.steps ol i{content:"";position:absolute;left:17px;top:10px;bottom:10px;width:4px;background:var(--ln);border-radius:2px}.steps ol i{background:var(--ac);transform-origin:top}
.steps li{position:relative;padding-bottom:clamp(44px,6vw,88px);counter-increment:n}.steps li:last-child{padding-bottom:0}.steps li::before{content:counter(n);position:absolute;z-index:1;left:calc(clamp(52px,6vw,96px)*-1);top:-2px;width:38px;height:38px;border-radius:min(var(--r),50%);display:grid;place-items:center;background:var(--ink);color:var(--bg);font-weight:700}.steps li p{margin-top:10px;max-width:46ch;color:var(--mu)}
.rows{list-style:none;margin-top:clamp(28px,4vw,56px);border-top:2px solid var(--ink)}.rows li{display:grid;grid-template-columns:1fr 1fr minmax(110px,auto);gap:8px 30px;align-items:baseline;padding:22px 0;border-bottom:1px solid var(--ln);transition:padding .4s var(--e),background .3s,color .3s}.rows p{color:var(--mu)}.rows .mt{text-align:right;font-weight:600;font-size:1.15rem;font-variant-numeric:tabular-nums;white-space:nowrap}
@media(hover:hover){.rows li:hover{background:var(--ac);color:var(--on);padding-inline:20px}.rows li:hover p{color:inherit}}
.pl{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr));gap:16px;margin-top:clamp(28px,4vw,56px)}.pl article{border-radius:var(--r);padding:clamp(24px,2.6vw,40px);box-shadow:inset 0 0 0 2px var(--ln);display:flex;flex-direction:column;gap:16px}.pl article:nth-child(2){background:var(--ink);color:var(--bg);box-shadow:none}.pl .pr{font-family:var(--fd);font-weight:var(--dw);font-size:calc(clamp(2.6rem,4vw,4rem)*var(--k));line-height:1;letter-spacing:-.03em}.pl .pr small{font:500 1rem var(--fb);letter-spacing:0;margin-left:8px}.pl ul{list-style:none;display:grid;gap:10px;margin-bottom:10px}.pl li{padding-left:26px;position:relative}.pl li::before{content:"";position:absolute;left:2px;top:.42em;width:12px;height:6px;border-left:2.5px solid;border-bottom:2.5px solid;transform:rotate(-45deg)}.pl .b{margin-top:auto}
.faq .w{display:grid;grid-template-columns:.8fr 1.2fr;gap:clamp(30px,6vw,100px)}details{border-bottom:1px solid var(--ln)}summary{cursor:pointer;list-style:none;padding:24px 44px 24px 0;font-weight:600;font-size:1.2rem;position:relative}summary::-webkit-details-marker{display:none}summary::after,summary::before{content:"";position:absolute;right:6px;top:50%;width:18px;height:2.5px;background:currentColor;transition:transform .3s var(--e)}summary::before{transform:rotate(90deg)}details[open] summary::before{transform:none}details p{padding:0 40px 26px 0;max-width:60ch;color:var(--mu)}
.contact{background:var(--alt);color:var(--ai)}.contact .w{display:grid;grid-template-columns:1fr 1fr;gap:clamp(30px,6vw,100px)}.contact h2{font-size:calc(clamp(2.8rem,7vw,7rem)*var(--k))}.contact .lead{margin-top:24px}.contact dl{margin-top:34px;display:grid;gap:6px;font-weight:600}
form{display:grid;gap:18px;align-content:start}label{display:grid;gap:8px;font-weight:600}form input,form textarea{width:100%;min-height:56px;padding:14px 16px;border-radius:min(var(--r),16px);border:2px solid transparent;background:var(--pa);color:${best(t.paper, t.ink, '#000000', '#ffffff')};font-weight:400}form textarea{min-height:140px;resize:vertical}form input:focus,form textarea:focus{outline:3px solid currentColor;outline-offset:2px}.contact .b{background:var(--ai);color:var(--alt)}form output{min-height:1.5em}
.ft{background:var(--ink);color:var(--bg);overflow:clip;padding-top:clamp(50px,7vw,96px)}.ft .top{display:flex;flex-wrap:wrap;gap:24px 60px;justify-content:space-between}.ft nav{display:flex;flex-wrap:wrap;gap:10px 26px}.ft a{text-underline-offset:4px;text-decoration-thickness:1px}.ft .big{font-family:var(--fd);font-weight:var(--dw);letter-spacing:-.04em;line-height:.9;white-space:nowrap;font-size:calc(min(21vw,138vw/var(--n)));margin-top:clamp(40px,6vw,90px);padding-bottom:.12em;${t.up ? 'text-transform:uppercase' : ''}}.ft .end{display:flex;flex-wrap:wrap;gap:8px 24px;justify-content:space-between;padding-block:20px;border-top:1px solid color-mix(in srgb,var(--bg) 25%,transparent);font-size:.92rem}
@media(max-width:900px){.hd nav{display:none}.giant .row,.split .w,.feature .w,.feature.flip .w,.steps .w,.faq .w,.contact .w,.card{grid-template-columns:minmax(0,1fr)}.feature.flip .fig{order:0}.split .fig{height:58vh}.split .w{min-height:0}.steps h2{position:static}.card .fig{order:-1}.cell,.cell:nth-child(n){grid-column:1/-1!important;min-height:190px}.cell:nth-child(1){grid-template-columns:minmax(0,1fr)}.cell:nth-child(1) .fig{order:-1}.rows li{grid-template-columns:1fr auto}.rows p:empty{display:none}.rows p{grid-column:1/-1;grid-row:2}.deck .fig:nth-child(n+4){display:none}.deck .fig{width:34vw;--o:calc(var(--i) - 1)!important}}
/* ---- motion: only with JavaScript and only when the visitor allows it ---- */
.m .ln{display:inline-block;overflow:clip;overflow-clip-margin:.18em;vertical-align:top}.m .ln>span{display:inline-block;animation:up 1.1s var(--e) both;animation-delay:calc(var(--i)*70ms)}@keyframes up{from{transform:translateY(125%) rotate(4deg)}}
.m .hero .lead,.m .hero .acts{animation:fd .9s .45s var(--e) both}@keyframes fd{from{opacity:0;transform:translateY(16px)}}
.m .fig[data-p] .art,.m .fig[data-p] img{height:124%;top:-12%;transform:translateY(calc((var(--p,.5) - .5)*-18%));will-change:transform}
.m .feature .fig{clip-path:inset(calc((1 - var(--q,1))*16%) calc((1 - var(--q,1))*22%) round var(--r))}
.f .window{height:calc(var(--vh)*2.1);padding-top:0}.f .window .pin{position:sticky;top:72px;height:calc(var(--vh) - 72px);overflow:hidden;display:flex;flex-direction:column}.f .window .tx{padding-top:clamp(12px,4vh,60px);transform:translateY(calc(var(--p,0)*-46vh)) scale(calc(1 - var(--p,0)*.12));opacity:calc(1 - var(--p,0)*1.5)}.f .window .fig{position:absolute;inset:0;height:auto;margin:0;clip-path:inset(calc((1 - var(--p,0))*66%) calc((1 - var(--p,0))*26%) 0 round calc((1 - var(--p,0))*var(--r)) calc((1 - var(--p,0))*var(--r)) 0 0);z-index:-1}.f .window .fig .art,.f .window .fig img{transform:scale(calc(1.2 - var(--p,0)*.2)) translateY(calc((1 - var(--p,0))*34%))}.f .window{isolation:isolate}
.m .deck .fig{transform:translateX(calc(var(--o)*(1 - var(--p,1))*-72%)) translateY(calc(var(--o)*var(--o)*9px*var(--p,1))) rotate(calc(var(--o)*(2deg + var(--p,1)*4deg)))}
.m .giant .fig{clip-path:inset(0 calc((1 - var(--p2,1))*var(--g)) round calc((1 - var(--p2,1))*var(--r)))}
.m .state .wd{opacity:clamp(.16,calc(var(--p,1)*var(--n) - var(--i)),1)}
.f .stack .card{position:sticky;top:92px;min-height:min(calc(var(--vh) - 130px),680px);transform-origin:50% 0;transform:scale(calc(1 - var(--p,0)*.07)) rotate(calc(var(--p,0)*-1.2deg));margin-bottom:12vh}.f .stack .card:last-child{margin-bottom:0}
.f .rail[data-on]{height:var(--h);padding-block:0}.f .rail[data-on] .pin{position:sticky;top:0;height:var(--vh);display:flex;flex-direction:column;justify-content:center;padding-top:72px;overflow:hidden}.f .rail[data-on] h2{margin-bottom:28px;font-size:calc(clamp(2rem,4vw,3.6rem)*var(--k))}.f .rail[data-on] .track{overflow:visible;width:max-content;transform:translate3d(calc(var(--p,0)*var(--x)*-1),0,0);will-change:transform}.f .rail[data-on] article{width:min(30vw,460px)}.f .rail[data-on] .fig{aspect-ratio:auto;height:46vh}
.m .steps ol i{transform:scaleY(var(--p,1))}.m .ft .big{transform:translateY(calc((1 - var(--p,1))*38%))}
.m [data-in]{opacity:0;transform:translateY(34px)}.m [data-in].in{opacity:1;transform:none;transition:opacity .8s var(--e),transform 1s var(--e);transition-delay:calc(var(--d,0)*80ms)}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}html{scroll-behavior:auto}}`;

// Scroll runtime. data-p says how progress is measured; CSS above decides what it does.
const RUNTIME = `(()=>{const R=document.documentElement,B=document.body,q=(s,e=document)=>[...e.querySelectorAll(s)],cl=v=>v<0?0:v>1?1:v;
q('form').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();const o=f.querySelector('output'),to=f.dataset.to;for(const i of f.elements)if(i.required&&!i.value.trim()){o.textContent='Please fill in your '+i.name+'.';i.focus();return}
if(!to){o.textContent='This form needs an email address before it can send.';return}
const b=[...f.elements].filter(i=>i.name).map(i=>i.name+': '+i.value).join('\\n');location.href='mailto:'+to+'?subject='+encodeURIComponent('Website message')+'&body='+encodeURIComponent(b);o.textContent='Your email app should open now. If not, write to '+to+'.'}));
if(!R.classList.contains('m'))return;
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});q('[data-in]').forEach(e=>io.observe(e));
const it=q('[data-p]').map(el=>({el,k:el.dataset.p,v:null}));let H=innerHeight;
function size(){H=innerHeight;q('.rail').forEach(s=>{const t=s.querySelector('.track');s.removeAttribute('data-on');if(!R.classList.contains('f')||innerWidth<901)return;s.setAttribute('data-on','');const x=t.scrollWidth-innerWidth;if(x<80){s.removeAttribute('data-on');return}s.style.setProperty('--x',x+'px');s.style.setProperty('--h',x+H+'px')})}
function goal(o){const r=o.el.getBoundingClientRect();if(o.k!=='cover'&&(r.bottom<-H||r.top>H*2))return o.v;switch(o.k){case'pin':return cl(-(r.top-(o.el.classList.contains('window')?72:0))/Math.max(1,r.height-H));case'read':return cl((H*.82-r.top)/(r.height+H*.32));case'enter':return cl((H-r.top)/(H*.62));case'line':return cl((H*.6-r.top)/r.height);case'deck':return cl((H*1.02-r.top)/(H*.5));case'end':{const m=R.scrollHeight-H;return cl(1-(m-scrollY)/(H*.5))}
case'cover':{const n=o.el.nextElementSibling;if(!n)return 0;const a=n.getBoundingClientRect();return cl(1-(a.top-r.top)/Math.max(1,r.height))}default:return cl((H-r.top)/(H+r.height))}}
const tk=q('.tick>div').map(el=>({el,x:0,w:0}));let y0=scrollY,vel=0,last=0;
function frame(t){const dt=Math.min(50,t-last||16);last=t;vel+=((scrollY-y0)-vel)*.12;y0=scrollY;
for(const o of it){const g=goal(o);if(g==null)continue;const n=o.v==null?g:o.v+(g-o.v)*(1-Math.pow(.0009,dt/1000*1.6));const v=Math.abs(g-n)<.0006?g:n;if(v!==o.v){o.v=v;const s=v.toFixed(4);o.el.style.setProperty(o.k==='enter'?(o.el.closest('.giant')?'--p2':'--q'):'--p',s)}
if(o.k==='enter'){const r=o.el.getBoundingClientRect();if(r.bottom>-50&&r.top<H+50)o.el.style.setProperty('--p',cl((H-r.top)/(H+r.height)).toFixed(4))}}
for(const o of tk){const r=o.el.parentNode.getBoundingClientRect();if(r.bottom<0||r.top>H)continue;o.w=o.w||o.el.firstElementChild.offsetWidth;o.x=(o.x-(dt*.055+vel*.7))%o.w;if(o.x>0)o.x-=o.w;o.el.style.transform='translate3d('+o.x+'px,0,0) skewX('+Math.max(-9,Math.min(9,-vel*.25))+'deg)'}
requestAnimationFrame(frame)}
size();addEventListener('resize',size);addEventListener('load',size);document.fonts&&document.fonts.ready.then(()=>{size();tk.forEach(o=>o.w=0)});requestAnimationFrame(frame)})();`;

// Only added inside the dashboard's editor: click words to change them, click a picture to replace it.
const EDITOR = `(()=>{const send=m=>parent.postMessage({ba:1,...m},'*');const st=document.createElement('style');st.textContent='[data-e]{cursor:text;border-radius:4px}[data-e]:hover{outline:2px dashed currentColor;outline-offset:4px}[data-e]:focus{outline:3px solid #2563eb;outline-offset:4px}[data-m]{cursor:pointer}[data-m]:hover::after{content:"Change picture";position:absolute;inset:auto auto 14px 14px;width:auto;height:auto;background:#fff;color:#000;font:600 14px system-ui;padding:10px 14px;border-radius:10px;z-index:9}';document.head.append(st);
document.querySelectorAll('[data-e]').forEach(e=>{e.contentEditable='plaintext-only';if(e.contentEditable!=='plaintext-only')e.contentEditable='true';e.addEventListener('keydown',k=>{if(k.key==='Enter'){k.preventDefault();e.blur()}});let was=e.textContent;e.addEventListener('blur',()=>{const v=e.textContent.trim();if(v&&v!==was){was=v;send({t:'text',path:e.dataset.e,value:v})}else if(!v)e.textContent=was})});
document.addEventListener('click',e=>{const a=e.target.closest('a,button,summary');if(a){e.preventDefault()}const m=e.target.closest('[data-m]');if(m&&!e.target.closest('[data-e]'))send({t:'pic',path:m.dataset.m});const s=e.target.closest('[data-s]');if(s)send({t:'sel',id:s.dataset.s})},true);
document.querySelectorAll('details').forEach(d=>d.open=true)})();`;

export function render(page, { edit = false, still = false, jump = '' } = {}) {
  const p = clean(page), t = themeOf(p);
  const E = (path) => (edit ? ` data-e="${path}"` : ''), M = (path) => (edit ? ` data-m="${path}"` : '');
  const T = (tag, v, path, cls = '') => (v ? `<${tag}${cls ? ` class="${cls}"` : ''}${E(path)}>${esc(v)}</${tag}>` : '');
  let k = 0;
  const fig = (o, path, { p: pr = 'through', style = '' } = {}) => { const v = o.v ?? k++; return `<div class="fig"${pr ? ` data-p="${pr}"` : ''}${style ? ` style="${style}"` : ''}${M(path)}>${o.img ? `<img src="${esc(o.img)}" alt="${esc(o.alt || o.title || '')}" loading="lazy" decoding="async">` : art(o.art, v, t)}</div>`; };
  const words = (v) => (edit ? esc(v) : v.split(' ').map((w, i) => `<span class="ln" style="--i:${i}"><span>${esc(w)}</span></span>`).join(' '));
  const acts = (s, b) => (s.cta || s.cta2 ? `<div class="acts">${s.cta ? `<a class="b" href="${esc(link(s.href))}"${E(b + '.cta')}>${esc(s.cta)}</a>` : ''}${s.cta2 ? `<a class="b o" href="#${esc(p.sections[1]?.id ?? 'contact')}"${E(b + '.cta2')}>${esc(s.cta2)}</a>` : ''}</div>` : '');
  const IN = (d = 0) => (edit ? '' : ` data-in style="--d:${d}"`);

  const block = (s, si) => {
    const b = `sections.${si}`, id = `id="${s.type === 'contact' ? 'contact' : s.id}" data-s="${s.id}"`, h2 = T('h2', s.title, b + '.title'), lead = T('p', s.body, b + '.body', 'lead'), its = s.items ?? [];
    const h1 = `<h1${E(b + '.title')}>${words(s.title ?? '')}</h1>`;
    switch (s.type) {
      case 'hero':
        if (s.layout === 'split') return `<section class="hero split" ${id}><div class="w"><div>${h1}${lead}${acts(s, b)}</div>${fig(s, b)}</div></section>`;
        if (s.layout === 'window') return `<section class="hero window" ${id} data-p="pin"><div class="pin"><div class="w tx">${h1}${lead}${acts(s, b)}</div>${fig(s, b, { p: '' })}</div></section>`;
        if (s.layout === 'fan') { const a = s.arts?.length >= 3 ? s.arts : [s.art, 'frame', 'type', 'book', 'plant']; const mid = (a.length - 1) / 2; return `<section class="hero fan" ${id}><div class="w tx">${h1}${lead}${acts(s, b)}</div><div class="deck" data-p="deck">${a.map((x, i) => fig(i === Math.round(mid) && s.img ? { ...s, v: i } : { art: x, v: i }, b, { p: '', style: `--o:${i - mid};--i:${i};z-index:${10 - Math.abs(Math.round(i - mid))}` })).join('')}</div></section>`; }
        return `<section class="hero giant" ${id}><div class="w">${h1}<div class="row">${lead || '<span></span>'}${acts(s, b)}</div></div>${fig(s, b, { p: 'enter' })}</section>`;
      case 'ticker': { const one = its.map((x) => `<li>${esc(x.title)}</li>`).join(''), rep = Math.max(1, Math.ceil(10 / its.length)); const ul = (h) => `<ul${h ? ' aria-hidden="true"' : ''}>${one.repeat(rep)}</ul>`; return `<section class="tick" ${id} aria-label="Highlights"><div>${ul(0)}${ul(1)}</div></section>`; }
      case 'statement': { const w = s.text.split(' '); return `<section class="s state" ${id}><div class="w"><p data-p="read" style="--n:${w.length}"${E(b + '.text')}>${edit ? esc(s.text) : w.map((x, i) => `<span class="wd" style="--i:${i}">${esc(x)}</span>`).join(' ')}</p>${s.note ? `<small${E(b + '.note')}>${esc(s.note)}</small>` : ''}</div></section>`; }
      case 'stack': return `<section class="s stack" ${id}><div class="w">${h2}<div>${its.map((x, i) => `<article class="card c${i % 4}" data-p="cover"><div class="tx">${T('h3', x.title, `${b}.items.${i}.title`)}${T('p', x.body, `${b}.items.${i}.body`)}</div>${fig({ ...x, v: x.v ?? (i + 1) % 4 }, `${b}.items.${i}`, { p: '' })}</article>`).join('')}</div></div></section>`;
      case 'rail': return `<section class="s rail" ${id} data-p="pin"><div class="pin"><div class="w" style="width:100%">${h2}</div><div class="track" tabindex="0" aria-label="${esc(s.title)}">${its.map((x, i) => `<article>${fig(x, `${b}.items.${i}`, { p: '' })}<div class="hd2">${T('h3', x.title, `${b}.items.${i}.title`)}${T('span', x.meta, `${b}.items.${i}.meta`, 'mt')}</div>${T('p', x.body, `${b}.items.${i}.body`)}</article>`).join('')}</div></div></section>`;
      case 'feature': return `<section class="s feature${s.flip ? ' flip' : ''}" ${id}><div class="w">${fig(s, b, { p: 'enter' })}<div>${h2}${lead}${acts(s, b)}</div></div></section>`;
      case 'grid': return `<section class="s grid" ${id}><div class="w">${h2}<div class="cells n${its.length}">${its.map((x, i) => `<article class="cell"${IN(i % 3)}>${i === 0 ? `<div class="tx">${T('h3', x.title, `${b}.items.0.title`)}${T('p', x.body, `${b}.items.0.body`)}</div>${fig({ art: s.art, img: s.img, v: s.v, ...x }, `${b}.items.0`, { p: 'through' })}` : `${T('h3', x.title, `${b}.items.${i}.title`)}${T('p', x.body, `${b}.items.${i}.body`)}`}</article>`).join('')}</div></div></section>`;
      case 'steps': return `<section class="s steps" ${id}><div class="w">${h2}<ol data-p="line"><i aria-hidden="true"></i>${its.map((x, i) => `<li>${T('h3', x.title, `${b}.items.${i}.title`)}${T('p', x.body, `${b}.items.${i}.body`)}</li>`).join('')}</ol></div></section>`;
      case 'list': return `<section class="s" ${id}><div class="w">${h2}<ul class="rows">${its.map((x, i) => `<li>${T('h3', x.title, `${b}.items.${i}.title`)}${x.body ? T('p', x.body, `${b}.items.${i}.body`) : '<p></p>'}${x.meta ? T('span', x.meta, `${b}.items.${i}.meta`, 'mt') : ''}</li>`).join('')}</ul>${s.note ? `<p style="margin-top:20px"${E(b + '.note')}>${esc(s.note)}</p>` : ''}</div></section>`;
      case 'plans': return `<section class="s" ${id}><div class="w">${h2}<div class="pl">${its.map((x, i) => `<article${IN(i)}>${T('h3', x.title, `${b}.items.${i}.title`)}${x.meta ? `<p class="pr"><span${E(`${b}.items.${i}.meta`)}>${esc(x.meta)}</span>${x.per ? `<small${E(`${b}.items.${i}.per`)}>${esc(x.per)}</small>` : ''}</p>` : ''}${T('p', x.body, `${b}.items.${i}.body`)}${x.points?.length ? `<ul>${x.points.map((q, j) => `<li${E(`${b}.items.${i}.points.${j}`)}>${esc(q)}</li>`).join('')}</ul>` : ''}<a class="b${i === 1 ? '' : ' o'}" href="#contact"${E(`${b}.items.${i}.cta`)}>${esc(x.cta || 'Choose ' + x.title)}</a></article>`).join('')}</div></div></section>`;
      case 'faq': return `<section class="s faq" ${id}><div class="w">${h2}<div>${its.map((x, i) => `<details><summary><span${E(`${b}.items.${i}.title`)}>${esc(x.title)}</span></summary>${T('p', x.body, `${b}.items.${i}.body`)}</details>`).join('')}</div></div></section>`;
      case 'contact': return `<section class="s contact" ${id}><div class="w"><div>${h2}${lead}<dl>${p.email ? `<dd><a href="mailto:${esc(p.email)}">${esc(p.email)}</a></dd>` : ''}${p.phone ? `<dd><a href="tel:${esc(p.phone.replace(/[^0-9+]/g, ''))}">${esc(p.phone)}</a></dd>` : ''}${p.address ? `<dd>${esc(p.address)}</dd>` : ''}</dl></div><form novalidate data-to="${esc(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email) ? p.email : '')}"><label>Name<input name="name" autocomplete="name" required></label><label>Email<input name="email" type="email" autocomplete="email" required></label><label>Message<textarea name="message" required></textarea></label><button class="b" type="submit"${E(b + '.cta')}>${esc(s.cta || 'Send message')}</button><output></output></form></div></section>`;
    }
    return '';
  };
  // Menu links come from the page itself: up to four sections with short enough names.
  const NAVN = { stack: 'What we do', rail: 'Gallery', grid: 'Features', steps: 'How it works', list: 'Details', plans: 'Pricing', faq: 'Questions' };
  const nav = p.sections.filter((s) => NAVN[s.type]).slice(0, 4).map((s) => [s.title && s.title.length <= 16 ? s.title : NAVN[s.type], s.id]).filter((x, i, a) => a.findIndex((y) => y[0] === x[0]) === i);
  const has = p.sections.some((s) => s.type === 'contact'), hero = p.sections.find((s) => s.type === 'hero');
  const title = p.seo.title || p.name, desc = p.seo.description || hero?.body || p.tagline;
  const cls = edit || still || p.motion === 'off' ? '' : p.motion === 'calm' ? 'm' : 'm f';
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="website"><meta name="theme-color" content="${t.bg}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${t.fonts}&display=swap">
<style>${css(t)}${still ? ':root{--vh:800px!important}' : ''}</style>
${cls ? `<script>if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&'IntersectionObserver' in window)document.documentElement.className='${cls}'</script>` : ''}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="hd"><div class="w"><a class="logo" href="#top">${esc(p.name)}</a><nav aria-label="Main">${nav.map(([l, i]) => `<a href="#${i}">${esc(l)}</a>`).join('')}</nav>${has || p.cta ? `<a class="b" href="#contact">${esc(p.cta || 'Contact')}</a>` : ''}</div></header>
<main id="main"><span id="top"></span>
${p.sections.map(block).join('\n')}
</main>
<footer class="ft"><div class="w"><div class="top">${p.tagline ? `<p class="lead"${E('tagline')}>${esc(p.tagline)}</p>` : '<span></span>'}<nav aria-label="Footer">${nav.map(([l, i]) => `<a href="#${i}">${esc(l)}</a>`).join('')}</nav></div><p class="big" style="--n:${Math.max(4, p.name.length)}" data-p="end" aria-hidden="true">${esc(p.name)}</p><div class="end"><span>© ${new Date().getFullYear()} ${esc(p.name)}</span><a href="https://brassawning.com" target="_blank" rel="noopener">Site by Brass Awning</a></div></div></footer>
${still ? '' : `<script>${RUNTIME}</script>`}${edit ? `<script>${EDITOR}</script>` : ''}${jump && /^[a-z0-9]+$/.test(jump) ? `<script>document.querySelector('[data-s="${jump}"]')?.scrollIntoView({behavior:'instant',block:'start'})</script>` : ''}
</body>
</html>`;
}
