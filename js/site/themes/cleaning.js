// Cleaning services: trust, clear prices and a fast quote (UI/UX Pro Max home services: contact up front,
// certifications, price transparency, conversion + trust). Signature moment: a tile wall (drawn with css-doodle)
// that a squeegee wipes clean when the page opens. Signature interaction: a 4-step quote builder.
import { e, money, tel, fmtT, ICON, allItems, mapsUrl, socialLinks, head, header, footer, contactCol, jsonLd, runtime, paras, a, LIB } from '../core.js?v=2';

const DAY = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const meta = { label: 'Cleaning services', blurb: 'Quote-first: step-by-step quote builder, prices, what is included, areas.' };

export const looks = {
  fresh: { label: 'Fresh', note: 'White tile, deep teal, lemon', bg: '#f6fafa', surface: '#ffffff', ink: '#0f2e30', muted: '#4d6466', line: 'rgba(15,46,48,.12)', accent: '#0f766e', onAccent: '#ffffff', accent2: '#f3c446', deep: '#0f2e30', deepInk: '#eef7f6', tileA: '#ffffff', tileB: '#e6f2f1', display: '"Sora",system-ui,sans-serif', body: '"Onest",system-ui,sans-serif', dw: 600, fonts: 'family=Sora:wght@500;600&family=Onest:wght@400;500;600' },
  coastal: { label: 'Coastal', note: 'Navy, sky and coral', bg: '#eef3f7', surface: '#ffffff', ink: '#0b2a42', muted: '#4b6075', line: 'rgba(11,42,66,.12)', accent: '#b8432b', onAccent: '#ffffff', accent2: '#9fd3e6', deep: '#0b2a42', deepInk: '#eaf2f8', tileA: '#f8fbfd', tileB: '#dcebf4', display: '"Gabarito",system-ui,sans-serif', body: '"Onest",system-ui,sans-serif', dw: 700, fonts: 'family=Gabarito:wght@600;700&family=Onest:wght@400;500;600' },
  mint: { label: 'Mint', note: 'Mint, forest and sunshine', bg: '#edf6f1', surface: '#fafdfb', ink: '#13302a', muted: '#4a6159', line: 'rgba(19,48,42,.12)', accent: '#1f7a54', onAccent: '#ffffff', accent2: '#ffd166', deep: '#13302a', deepInk: '#edf6f1', tileA: '#fbfefc', tileB: '#dff0e7', display: '"Urbanist",system-ui,sans-serif', body: '"Onest",system-ui,sans-serif', dw: 700, fonts: 'family=Urbanist:wght@600;700&family=Onest:wght@400;500;600' },
};

function css(L) {
  return `:root{--bg:${L.bg};--sf:${L.surface};--ink:${L.ink};--mu:${L.muted};--ln:${L.line};--ac:${L.accent};--on:${L.onAccent};--a2:${L.accent2};--dp:${L.deep};--di:${L.deepInk};--ta:${L.tileA};--tb:${L.tileB};--fd:${L.display};--fb:${L.body};--dw:${L.dw};--e:cubic-bezier(.22,1,.36,1)}
body{background:var(--bg);color:var(--ink);font:17px/1.6 var(--fb)}
::selection{background:var(--a2);color:var(--ink)}:focus-visible{outline:2px solid var(--ac);outline-offset:3px;border-radius:4px}
.w{width:min(1200px,100% - 44px);margin:0 auto}
.d{font-family:var(--fd);font-weight:var(--dw);letter-spacing:-.025em;line-height:1.04}
.top{position:sticky;top:0;z-index:50;background:color-mix(in srgb,var(--bg) 92%,transparent);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-bottom:1px solid var(--ln)}
.hdr{display:flex;align-items:center;gap:26px;height:70px}.brand{font-family:var(--fd);font-weight:var(--dw);font-size:1.3rem;text-decoration:none;margin-right:auto}
.nav{display:flex;gap:24px}.nav a{text-decoration:none;color:var(--mu);font-size:.95rem}.nav a:hover{color:var(--ink)}
.tel-top{display:inline-flex;gap:8px;align-items:center;text-decoration:none;font-weight:600}.tel-top svg{width:18px;height:18px;color:var(--ac)}
.cta-top{display:inline-flex;align-items:center;min-height:44px;padding:0 20px;border-radius:12px;background:var(--ac);color:var(--on);text-decoration:none;font-weight:600;font-size:.94rem;transition:transform .15s}.cta-top:active{transform:scale(.97)}
.sheet{background:var(--bg)}.sheet .x{background:var(--ink);color:var(--bg)}.sheet nav a{font-family:var(--fd);font-weight:var(--dw);font-size:2.1rem;border-bottom:1px solid var(--ln)}.sheet-cta{margin-top:auto;justify-content:center;min-height:54px}
.bar{background:var(--a2);color:var(--ink);text-align:center;font-size:.92rem;font-weight:500;padding:9px 16px}
.hero{padding:clamp(40px,6vw,80px) 0 clamp(56px,8vw,100px)}.hero .w{display:grid;grid-template-columns:1fr 1fr;gap:clamp(32px,6vw,80px);align-items:center}
.hero h1{font-size:clamp(2.8rem,6.2vw,5.4rem);max-width:13ch}.hero .sub{font-size:1.15rem;color:var(--mu);max-width:44ch;margin-top:20px}
.acts{display:flex;gap:12px;flex-wrap:wrap;margin-top:30px}
.b1,.b2{display:inline-flex;align-items:center;gap:10px;min-height:54px;padding:0 24px;border-radius:12px;text-decoration:none;font-weight:600;transition:transform .15s}.b1:active,.b2:active{transform:scale(.97)}
.b1{background:var(--ac);color:var(--on)}.b2{border:1.5px solid var(--ln);color:var(--ink)}.b2:hover{border-color:var(--ink)}.b2 svg{width:18px;height:18px}
.trust{display:flex;flex-wrap:wrap;gap:8px 22px;margin-top:30px;color:var(--mu);font-size:.95rem}.trust span{display:inline-flex;gap:8px;align-items:center}.trust svg{width:18px;height:18px;color:var(--ac)}
/* tile wall */
.wall{position:relative;aspect-ratio:6/7;border-radius:22px;overflow:hidden;background:#cfd8d8;box-shadow:0 30px 70px -30px rgba(0,0,0,.35)}
.wall .tiles,.wall css-doodle{position:absolute;inset:0;width:100%;height:100%}css-doodle:not(:defined){display:none}
.wall .tiles{background:linear-gradient(145deg,var(--ta),var(--tb));background-size:calc(100%/6) calc(100%/7);background-image:linear-gradient(90deg,rgba(0,0,0,.06) 0 6px,transparent 6px),linear-gradient(rgba(0,0,0,.06) 0 6px,transparent 6px),linear-gradient(145deg,var(--ta),var(--tb))}
.wall .dust{position:absolute;inset:0;background:radial-gradient(circle at 30% 30%,rgba(120,110,90,.32),transparent 40%),radial-gradient(circle at 70% 60%,rgba(120,110,90,.35),transparent 45%),radial-gradient(circle at 40% 85%,rgba(120,110,90,.3),transparent 40%),rgba(150,140,120,.32);mix-blend-mode:multiply;clip-path:inset(0 0 0 100%)}
.wall .squeegee{position:absolute;top:-4%;bottom:-4%;width:16px;left:-30px;border-radius:8px;background:var(--a2);box-shadow:0 0 0 4px rgba(0,0,0,.08),12px 0 30px rgba(255,255,255,.7);opacity:0}
.wall .glint{position:absolute;inset:-20%;background:linear-gradient(115deg,transparent 42%,rgba(255,255,255,.75) 50%,transparent 58%);transform:translateX(-100%);pointer-events:none}
.m .wall .dust{clip-path:inset(0 0 0 0)}
section.s{padding:clamp(72px,10vw,120px) 0}.h2{font-size:clamp(2.2rem,4.6vw,3.8rem);max-width:18ch}
.sh{display:flex;justify-content:space-between;align-items:end;gap:24px;flex-wrap:wrap;margin-bottom:clamp(28px,4vw,48px)}.sh p{color:var(--mu);max-width:44ch}
/* quote builder */
.qb{display:grid;grid-template-columns:.75fr 1.25fr;gap:clamp(26px,5vw,64px);background:var(--dp);color:var(--di);border-radius:24px;padding:clamp(26px,5vw,60px)}
.qb .intro p{opacity:.8;margin-top:14px}.qb .prog{margin-top:28px;display:flex;gap:6px}.qb .prog i{height:4px;flex:1;border-radius:2px;background:color-mix(in srgb,var(--di) 20%,transparent);transition:background .3s}.qb .prog i.on{background:var(--a2)}
.qb .stepno{margin-top:10px;font-size:.9rem;opacity:.75}
.qb form{background:var(--sf);color:var(--ink);border-radius:18px;padding:clamp(20px,3vw,32px)}
.qb fieldset{border:0;display:grid;gap:14px}.qb fieldset[hidden]{display:none}.qb legend{font-family:var(--fd);font-weight:var(--dw);font-size:1.5rem;margin-bottom:12px}
.opts{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px}
.opt{position:relative;display:block}.opt input{position:absolute;opacity:0;inset:0}.opt span{display:flex;flex-direction:column;gap:2px;padding:14px 16px;border:1.5px solid var(--ln);border-radius:12px;cursor:pointer;transition:border-color .15s,background .15s;min-height:56px;justify-content:center}
.opt b{font-weight:600}.opt small{color:var(--mu)}.opt input:checked+span{border-color:var(--ac);background:color-mix(in srgb,var(--ac) 8%,transparent)}.opt input:focus-visible+span{outline:2px solid var(--ac);outline-offset:2px}
form.req label span{font-size:.9rem;font-weight:500}form.req small{font-weight:400;color:var(--mu)}
form.req input:not([type=radio]),form.req select,form.req textarea{padding:12px 14px;border-radius:10px;border:1.5px solid var(--ln);background:var(--bg)}form.req input:focus,form.req select:focus,form.req textarea:focus{outline:2px solid var(--ac);outline-offset:0;border-color:transparent}
form.req [aria-invalid=true]{border-color:#c0392b}
.nav2{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:20px;flex-wrap:wrap}
.btn-main,.next{min-height:52px;padding:0 24px;border:0;border-radius:12px;background:var(--ac);color:var(--on);font-weight:600;transition:transform .15s}.btn-main:active,.next:active{transform:scale(.97)}
.back{border:0;background:none;color:var(--mu);text-decoration:underline;text-underline-offset:4px;min-height:44px}.note{color:var(--mu);font-size:.9rem;width:100%}
/* prices */
.prices{display:grid;grid-template-columns:1.3fr .7fr;gap:clamp(28px,5vw,64px);align-items:start}
.ptable{border-top:2px solid var(--ink)}.prow{display:grid;grid-template-columns:1fr auto;gap:4px 24px;padding:20px 0;border-bottom:1px solid var(--ln)}
.prow b{font-weight:600;font-size:1.08rem}.prow .pr{font-weight:600;font-variant-numeric:tabular-nums;text-align:right}.prow .pr small{display:block;font-weight:400;color:var(--mu);font-size:.8rem}.prow p{color:var(--mu);font-size:.95rem}
.prow .sec{grid-column:1/-1;font-family:var(--fd);font-weight:var(--dw);font-size:1.3rem;padding-top:10px}
.incl{background:var(--sf);border:1px solid var(--ln);border-radius:18px;padding:26px;position:sticky;top:96px}.incl h3{font-family:var(--fd);font-weight:var(--dw);font-size:1.4rem;margin-bottom:14px}
.incl ul{list-style:none;display:grid;gap:10px}.incl li{display:flex;gap:10px}.incl svg{width:20px;height:20px;color:var(--ac);flex:none;margin-top:3px}
/* before/after */
.ba{position:relative;aspect-ratio:16/9;max-height:78svh;border-radius:22px;overflow:hidden;user-select:none;touch-action:pan-y}
.ba img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.ba .after{clip-path:inset(0 0 0 var(--x,50%))}
.ba .line{position:absolute;top:0;bottom:0;left:var(--x,50%);width:4px;margin-left:-2px;background:var(--a2);pointer-events:none}
.ba .knob{position:absolute;top:50%;left:var(--x,50%);translate:-50% -50%;width:52px;height:52px;border-radius:14px;background:var(--a2);color:var(--ink);display:grid;place-items:center;pointer-events:none}.ba .knob svg{width:24px;height:24px}
.ba input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:ew-resize;margin:0}.ba .tag{position:absolute;bottom:14px;padding:6px 12px;border-radius:8px;background:rgba(0,0,0,.5);color:#fff;font-size:.85rem}.ba .tag.l{left:14px}.ba .tag.r{right:14px}
.pics{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.pics div{aspect-ratio:1;border-radius:16px;overflow:hidden}.pics img{width:100%;height:100%;object-fit:cover}
/* areas, about, faq */
.areas{display:flex;flex-wrap:wrap;gap:10px}.areas span{padding:10px 16px;border-radius:999px;background:var(--sf);border:1px solid var(--ln);font-weight:500}
.about{display:grid;grid-template-columns:.8fr 1.2fr;gap:clamp(30px,6vw,90px)}.about p{color:var(--mu);font-size:1.1rem}.about p+p{margin-top:14px}
.faq{max-width:840px}.faq details{border-bottom:1px solid var(--ln)}.faq summary{cursor:pointer;list-style:none;display:flex;justify-content:space-between;gap:16px;padding:20px 0;font-weight:600;font-size:1.08rem}.faq summary::-webkit-details-marker{display:none}
.faq summary::after{content:"+";color:var(--ac);font-size:1.5rem;line-height:1;transition:transform .25s var(--e)}.faq details[open] summary::after{transform:rotate(45deg)}.faq details p{padding:0 0 20px;color:var(--mu)}
.ft{background:var(--dp);color:var(--di);padding:clamp(56px,8vw,96px) 0 28px}.ft-grid{display:grid;grid-template-columns:1.4fr 1fr 1fr 1fr;gap:32px}.ft .brand{font-size:1.9rem}
.ft p{color:color-mix(in srgb,var(--di) 72%,transparent);margin-top:6px}.ft a{text-decoration:none}.ft a:hover{color:var(--di)}.ft-h{color:var(--di)!important;font-weight:600}
.ft-base{grid-column:1/-1;display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;border-top:1px solid color-mix(in srgb,var(--di) 16%,transparent);margin-top:40px;padding-top:20px;font-size:.86rem;color:color-mix(in srgb,var(--di) 62%,transparent)}
@media(max-width:960px){.nav,.tel-top,.cta-top:not(.sheet-cta){display:none}.burger{display:inline-flex}.hero .w,.qb,.prices,.about{grid-template-columns:1fr}.wall{aspect-ratio:4/3}.incl{position:static}.ft-grid{grid-template-columns:1fr}.pics{grid-template-columns:1fr 1fr}}`;
}

export function render(d, L) {
  const services = allItems(d);
  const ba = d.beforeAfter && d.photos.length >= 2 ? { before: d.photos[0], after: d.photos[1] } : null;
  const morePics = d.photos.slice(ba ? 2 : 0, ba ? 8 : 6);
  const primary = { href: '#quote', label: d.hero.cta || 'Get a quote' };
  const nav = [['Prices', '#prices'], ...(ba || morePics.length >= 3 ? [['Results', '#results']] : []), ...(d.areas.length ? [['Areas', '#areas']] : []), ['Get a quote', '#quote']];
  const title = d.seo?.title || `${d.name}${d.city ? ', ' + d.city : ''}`;
  const desc = d.seo?.description || d.hero.sub || '';
  const ld = jsonLd(d, 'LocalBusiness', { makesOffer: services.slice(0, 30).map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.name }, price: money(s.price) ? String(s.price).replace(/[^0-9.]/g, '') : undefined, priceCurrency: money(s.price) ? 'CAD' : undefined })) });

  const doodle = `<css-doodle>
  :doodle{@grid:6x7/100% 100%;grid-gap:6px;background:rgba(0,0,0,.06)}
  background:linear-gradient(@p(140deg,150deg,160deg),${L.tileA},@p(${L.tileB},${L.tileA},${L.tileB}));
  border-radius:3px;box-shadow:inset 0 1px 0 rgba(255,255,255,.9),inset 0 -1px 0 rgba(0,0,0,.05);
</css-doodle>`;

  const heroHtml = `<section class="hero"><div class="w">
  <div>
    <h1 class="d">${e(d.hero.title || d.name)}</h1>
    ${d.hero.sub ? `<p class="sub">${e(d.hero.sub)}</p>` : ''}
    <div class="acts"><a class="b1" href="#quote">${e(primary.label)}</a>${d.phone ? `<a class="b2" href="tel:${e(tel(d.phone))}">${ICON.phone}${e(d.phone)}</a>` : ''}</div>
    ${d.credentials.length || d.areas.length ? `<div class="trust">${d.credentials.slice(0, 4).map((c) => `<span>${ICON.shield}${e(c)}</span>`).join('')}${d.areas.length ? `<span>${ICON.pin}${e(d.areas.slice(0, 3).join(', '))}${d.areas.length > 3 ? ' and more' : ''}</span>` : ''}</div>` : ''}
  </div>
  <div class="wall" aria-hidden="true"><div class="tiles"></div>${doodle}<div class="dust"></div><div class="glint"></div><div class="squeegee"></div></div>
</div></section>`;

  const opt = (name, value, label, sub, checked) => `<label class="opt"><input type="radio" name="${name}" value="${e(value)}"${checked ? ' checked' : ''}><span><b>${e(label)}</b>${sub ? `<small>${e(sub)}</small>` : ''}</span></label>`;
  const bk = d.bookingForm ?? {};
  const quote = `<section class="s" id="quote" style="padding-top:0"><div class="w"><div class="qb">
  <div class="intro"><h2 class="d h2" style="font-size:clamp(2rem,4vw,3.2rem)">${e(bk.title || 'Get a quote in a minute')}</h2><p>${e(bk.body || 'Four quick questions. We reply with a price and the first time we can come.')}</p>
    <div class="prog" aria-hidden="true"><i class="on"></i><i></i><i></i><i></i></div><p class="stepno" id="stepno" aria-live="polite">Step 1 of 4</p></div>
  <form class="req" id="req" data-req data-subject="Quote request for ${e(d.name)}" novalidate>
    <fieldset data-step="1"><legend>What needs cleaning?</legend><div class="opts">${services.slice(0, 8).map((s, i) => opt('service', s.name, s.name, money(s.price) ? 'from ' + money(s.price) : '', i === 0)).join('')}${opt('service', 'Something else', 'Something else', '', !services.length)}</div></fieldset>
    <fieldset data-step="2" hidden><legend>How big is the place?</legend><div class="row2"><label><span>Bedrooms</span><select name="bedrooms"><option>Studio</option><option selected>1</option><option>2</option><option>3</option><option>4</option><option>5 or more</option><option>Not a home</option></select></label><label><span>Bathrooms</span><select name="bathrooms"><option>1</option><option>2</option><option>3</option><option>4 or more</option></select></label></div>
      <label><span>Anything extra <small>(optional)</small></span><input name="extras" placeholder="Inside the fridge, oven, windows, pets"></label></fieldset>
    <fieldset data-step="3" hidden><legend>How often?</legend><div class="opts">${['One time', 'Every week', 'Every two weeks', 'Every month'].map((f, i) => opt('often', f, f, '', i === 0)).join('')}</div></fieldset>
    <fieldset data-step="4" hidden><legend>When and where?</legend>
      <div class="row2"><label><span>Preferred date</span><input name="date" type="date" required></label><label><span>Postal code or area</span><input name="area" autocomplete="postal-code" required></label></div>
      <div class="row2"><label><span>Your name</span><input name="name" autocomplete="name" required></label><label><span>Phone</span><input name="phone" type="tel" autocomplete="tel" required></label></div>
      <label><span>Email <small>(optional)</small></span><input name="email" type="email" autocomplete="email"></label></fieldset>
    <div class="nav2"><button type="button" class="back" id="qback" hidden>Back</button><span></span><button type="button" class="next" id="qnext">Next</button><button class="btn-main" type="submit" id="qsend" hidden>Send quote request</button><p class="note" role="status">${d.email ? '' : d.phone ? 'We will call you back with a price.' : ''}</p></div>
  </form>
</div></div></section>`;

  const secs = d.menu;
  const prices = services.length ? `<section class="s" id="prices" style="padding-top:0"><div class="w">
  <div class="sh" data-rv><h2 class="d h2">${e(d.menuTitle || 'Prices')}</h2>${d.menuNote ? `<p>${e(d.menuNote)}</p>` : ''}</div>
  <div class="prices"><div class="ptable" data-rv>${secs.map((s) => `${secs.length > 1 ? `<div class="prow"><span class="sec">${e(s.section)}</span></div>` : ''}${s.items.map((i) => `<div class="prow"><b>${e(i.name)}</b><span class="pr">${money(i.price) ? `<small>from</small>${money(i.price)}` : ''}</span>${i.desc ? `<p>${e(i.desc)}</p>` : ''}</div>`).join('')}`).join('')}</div>
  ${d.included.length ? `<aside class="incl" data-rv><h3>${e(d.includedTitle || 'Every clean includes')}</h3><ul>${d.included.map((x) => `<li>${ICON.check}<span>${e(x)}</span></li>`).join('')}</ul></aside>` : '<div></div>'}</div>
</div></section>` : '';

  const results = ba || morePics.length >= 3 ? `<section class="s" id="results" style="padding-top:0"><div class="w">
  <div class="sh" data-rv><h2 class="d h2">${e(d.workTitle || (ba ? 'Before and after' : 'Our work'))}</h2>${ba ? '<p>Drag the handle to compare.</p>' : ''}</div>
  ${ba ? `<div class="ba" data-rv style="--x:50%"><img src="${e(ba.before)}" alt="Before cleaning" loading="lazy"><img class="after" src="${e(ba.after)}" alt="After cleaning" loading="lazy"><span class="line"></span><span class="knob" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="m9 7-5 5 5 5M15 7l5 5-5 5"/></svg></span><span class="tag l">Before</span><span class="tag r">After</span><input type="range" min="0" max="100" value="50" aria-label="Compare before and after"></div>` : ''}
  ${morePics.length >= 3 ? `<div class="pics"${ba ? ' style="margin-top:12px"' : ''}>${morePics.slice(0, 6).map((u) => `<div data-rv><img src="${e(u)}" alt="" loading="lazy" decoding="async"></div>`).join('')}</div>` : ''}
</div></section>` : '';

  const areas = d.areas.length ? `<section class="s" id="areas" style="padding-top:0"><div class="w"><div class="sh" data-rv><h2 class="d h2">${e(d.areasTitle || 'Where we clean')}</h2></div><div class="areas" data-rv>${d.areas.map((x) => `<span>${e(x)}</span>`).join('')}</div></div></section>` : '';
  const about = d.about?.body ? `<section class="s" style="padding-top:0"><div class="w about"><h2 class="d h2" data-rv>${e(d.about.title || 'About us')}</h2><div data-rv>${paras(d.about.body)}</div></div></section>` : '';
  const faq = d.faq.length ? `<section class="s" style="padding-top:0"><div class="w faq"><h2 class="d h2" style="margin-bottom:12px" data-rv>Questions</h2>${d.faq.map((q) => `<details data-rv><summary>${e(q.q)}</summary><p>${e(q.a)}</p></details>`).join('')}</div></section>` : '';
  const foot = footer(d, { tagline: d.tagline, cols: [contactCol(d), { title: 'Hours', items: d.hours ? d.hours.map((h, i) => `${DAY[i]}: ${h.closed ? 'Closed' : fmtT(h.open) + ' – ' + fmtT(h.close)}`) : d.hoursText ? [e(d.hoursText)] : [] }, { title: 'Follow', items: socialLinks(d).map(([l, h]) => a(h, e(l))) }] });

  const motion = `var tl=g.timeline({delay:.35});tl.set('.wall .squeegee',{opacity:1}).fromTo('.wall .squeegee',{left:'-6%'},{left:'104%',duration:1.5,ease:'power2.inOut'}).fromTo('.wall .dust',{clipPath:'inset(0 0 0 0%)'},{clipPath:'inset(0 0 0 100%)',duration:1.5,ease:'power2.inOut'},'<').to('.wall .squeegee',{opacity:0,duration:.2}).fromTo('.wall .glint',{xPercent:-100},{xPercent:100,duration:1.1,ease:'power1.inOut'},'-=.1');
g.from('.hero h1,.hero .sub,.hero .acts,.hero .trust',{autoAlpha:0,y:16,duration:.9,ease:'expo.out',stagger:.08});`;
  const qbJs = `var fm=document.getElementById('req');if(fm){var st=1,steps=fm.querySelectorAll('fieldset'),nx=document.getElementById('qnext'),bk=document.getElementById('qback'),sd=document.getElementById('qsend'),no=document.getElementById('stepno'),bars=document.querySelectorAll('.qb .prog i');
function show(n){st=n;[].forEach.call(steps,function(f){f.hidden=+f.dataset.step!==n});bk.hidden=n===1;nx.hidden=n===4;sd.hidden=n!==4;no.textContent='Step '+n+' of 4';[].forEach.call(bars,function(b,i){b.classList.toggle('on',i<n)});var l=fm.querySelector('fieldset:not([hidden]) legend');if(l){l.setAttribute('tabindex','-1');l.focus()}}
nx.onclick=function(){show(Math.min(4,st+1))};bk.onclick=function(){show(Math.max(1,st-1))}}
[].forEach.call(document.querySelectorAll('.ba'),function(b){var r=b.querySelector('input');function s(){b.style.setProperty('--x',r.value+'%')}r.addEventListener('input',s);s()});`;

  return `${head({ d, title, desc, image: d.photos[0] || '', theme: L.bg, fonts: L.fonts, css: css(L), ld })}
<body>
${d.announcement ? `<div class="bar">${e(d.announcement)}</div>` : ''}
${header(d, nav, primary).replace('<a class="cta-top"', d.phone ? `<a class="tel-top" href="tel:${e(tel(d.phone))}">${ICON.phone}${e(d.phone)}</a><a class="cta-top"` : '<a class="cta-top"')}
<main id="main">
${heroHtml}
${quote}
${prices}
${results}
${areas}
${about}
${faq}
</main>
${foot}
<script src="${LIB.doodle}" defer></script>
${runtime(d, { motion, extra: qbJs, libs: ['gsap', 'st'] })}
</body>
</html>`;
}
