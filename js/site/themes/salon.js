// Salons, barbers and beauty studios: booking is the whole point (UI/UX Pro Max: booking system, service menu,
// before/after gallery, gentle 200-300ms transitions, no neon). Hero = an arched portrait photo with a "liquid
// glass" Book button floating on it; on phones that glass button stays docked at the bottom. Signature moment:
// a before/after slider (only when the owner says their first two photos are a before and after).
import { e, money, tel, ICON, allItems, photosOf, todayText, hoursTable, mapEmbed, mapsUrl, ratingLine, socialLinks, head, header, requestForm, footer, contactCol, jsonLd, runtime, paras, a } from '../core.js?v=3';

export const meta = { label: 'Salons + barbers', blurb: 'Booking-first: service menu with prices, before/after slider, glass Book button.' };

export const looks = {
  rosewater: { label: 'Rosewater', note: 'Blush, plum and soft serif', bg: '#f6ece8', surface: '#fbf5f2', ink: '#33202a', muted: '#6f5963', line: 'rgba(51,32,42,.13)', accent: '#8e3b55', onAccent: '#ffffff', deep: '#33202a', deepInk: '#f6ece8', display: '"Gilda Display",Georgia,serif', body: '"Jost",system-ui,sans-serif', dw: 400, fonts: 'family=Gilda+Display&family=Jost:wght@400;500' },
  sage: { label: 'Sage studio', note: 'Sage, cream and brass', bg: '#e9ece3', surface: '#f4f6f0', ink: '#1e2b23', muted: '#56635a', line: 'rgba(30,43,35,.14)', accent: '#7c5c2e', onAccent: '#ffffff', deep: '#1e2b23', deepInk: '#eef1e9', display: '"Bodoni Moda",Georgia,serif', body: '"Jost",system-ui,sans-serif', dw: 500, fonts: 'family=Bodoni+Moda:opsz,wght@6..96,400..600&family=Jost:wght@400;500' },
  barber: { label: 'Barber', note: 'Charcoal, brass, tall type', bg: '#15181c', surface: '#1d2126', ink: '#ece6dc', muted: '#a59f95', line: 'rgba(236,230,220,.13)', accent: '#c99a55', onAccent: '#15181c', deep: '#0e1013', deepInk: '#ece6dc', display: '"Big Shoulders Display",system-ui,sans-serif', body: '"Figtree",system-ui,sans-serif', dw: 800, upper: true, fonts: 'family=Big+Shoulders+Display:wght@700;800&family=Figtree:wght@400;500;600' },
};

function css(L) {
  return `:root{--bg:${L.bg};--sf:${L.surface};--ink:${L.ink};--mu:${L.muted};--ln:${L.line};--ac:${L.accent};--on:${L.onAccent};--dp:${L.deep};--di:${L.deepInk};--fd:${L.display};--fb:${L.body};--dw:${L.dw};--tt:${L.upper ? 'uppercase' : 'none'};--ls:${L.upper ? '0' : '-.015em'};--e:cubic-bezier(.22,1,.36,1)}
body{background:var(--bg);color:var(--ink);font:17px/1.65 var(--fb)}
::selection{background:var(--ac);color:var(--on)}:focus-visible{outline:2px solid var(--ac);outline-offset:3px;border-radius:4px}
.w{width:min(1200px,100% - 44px);margin:0 auto}
.d{font-family:var(--fd);font-weight:var(--dw);text-transform:var(--tt);letter-spacing:var(--ls);line-height:1.02}
.top{position:sticky;top:0;z-index:50;background:color-mix(in srgb,var(--bg) 90%,transparent);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}
.hdr{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;height:74px;gap:20px}
.brand{font-family:var(--fd);font-weight:var(--dw);text-transform:var(--tt);font-size:1.5rem;text-decoration:none;grid-column:2;grid-row:1;text-align:center;white-space:nowrap}
.nav{grid-column:1;grid-row:1;display:flex;gap:24px}.nav a{text-decoration:none;color:var(--mu);transition:color .25s}.nav a:hover{color:var(--ink)}
.cta-top{grid-column:3;grid-row:1;justify-self:end;display:inline-flex;align-items:center;min-height:44px;padding:0 22px;border-radius:999px;background:var(--ink);color:var(--bg);text-decoration:none;font-weight:500;transition:transform .2s var(--e)}.cta-top:active{transform:scale(.97)}
.burger{grid-column:3;grid-row:1;justify-self:end}
.sheet{background:var(--bg)}.sheet .x{background:var(--ink);color:var(--bg)}.sheet nav a{font-family:var(--fd);font-weight:var(--dw);text-transform:var(--tt);font-size:2.4rem;border-bottom:1px solid var(--ln)}.sheet-cta{margin-top:auto;justify-content:center;min-height:54px}
.bar{background:var(--dp);color:var(--di);text-align:center;font-size:.9rem;padding:9px 16px}
/* hero */
.hero{padding:clamp(30px,5vw,70px) 0 clamp(60px,8vw,110px)}.hero .w{display:grid;grid-template-columns:1fr 1fr;gap:clamp(30px,6vw,90px);align-items:center}
.hero h1{font-size:clamp(3rem,7.2vw,6.6rem)}.hero .sub{font-size:1.15rem;color:var(--mu);max-width:40ch;margin-top:22px}
.acts{display:flex;gap:14px;flex-wrap:wrap;align-items:center;margin-top:30px}
.b1{display:inline-flex;align-items:center;min-height:54px;padding:0 28px;border-radius:999px;background:var(--ac);color:var(--on);text-decoration:none;font-weight:500;transition:transform .2s var(--e)}.b1:active{transform:scale(.97)}
.b2{color:var(--ink);text-decoration:underline;text-underline-offset:5px;text-decoration-color:color-mix(in srgb,var(--ink) 35%,transparent);transition:text-decoration-color .25s}.b2:hover{text-decoration-color:var(--ink)}
.facts{display:grid;gap:8px;margin-top:34px;color:var(--mu);font-size:.95rem}.facts .f{display:flex;gap:10px;align-items:center;text-decoration:none}.facts svg{width:18px;height:18px;color:var(--ac);flex:none}.facts [data-open]{color:var(--ink)}
.arch{position:relative;aspect-ratio:4/5;max-height:78svh;justify-self:end;width:min(100%,520px)}
.arch .ph{position:absolute;inset:0;border-radius:999px 999px 18px 18px;overflow:hidden;background:var(--dp)}.arch img{width:100%;height:100%;object-fit:cover}
.arch .mono{position:absolute;inset:0;display:grid;place-items:center;font-family:var(--fd);font-weight:var(--dw);text-transform:var(--tt);font-size:clamp(8rem,20vw,16rem);color:color-mix(in srgb,var(--di) 18%,transparent)}
.glass{display:inline-flex;align-items:center;gap:12px;min-height:56px;padding:0 10px 0 24px;border-radius:999px;text-decoration:none;color:#fff;font-weight:500;
background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.42);box-shadow:inset 0 1px 1px rgba(255,255,255,.35),0 12px 32px rgba(0,0,0,.22);
backdrop-filter:blur(14px) saturate(1.5);-webkit-backdrop-filter:blur(14px) saturate(1.5);backdrop-filter:url(#lens) blur(10px) saturate(1.5);transition:transform .25s var(--e)}
.glass:active{transform:scale(.97)}.glass i{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:rgba(255,255,255,.9);color:#111}.glass svg{width:18px;height:18px}
.arch .glass{position:absolute;left:50%;bottom:26px;translate:-50% 0;white-space:nowrap}
.dock{display:none}
section.s{padding:clamp(72px,10vw,130px) 0}.h2{font-size:clamp(2.4rem,5vw,4.2rem)}
.sh{display:flex;justify-content:space-between;align-items:end;gap:24px;flex-wrap:wrap;margin-bottom:clamp(30px,5vw,56px)}.sh p{color:var(--mu);max-width:44ch}
/* services */
.svc{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,460px),1fr));gap:clamp(36px,5vw,64px) clamp(32px,6vw,90px)}
.svc h3{font-size:clamp(1.7rem,2.6vw,2.2rem);margin-bottom:8px}.svc .note{color:var(--mu);font-size:.95rem;margin-bottom:8px}
.si{display:grid;grid-template-columns:1fr auto;gap:2px 20px;padding:16px 0;border-bottom:1px solid var(--ln)}
.si b{font-weight:500;font-size:1.05rem}.si .pr{font-variant-numeric:tabular-nums;text-align:right}.si p{color:var(--mu);font-size:.92rem}
.si .meta{display:flex;gap:14px;align-items:center;justify-content:flex-end}.si .dur{color:var(--mu);font-size:.88rem}
.si .bk{border:0;background:none;padding:0;color:var(--ac);font-weight:500;font-size:.9rem;text-decoration:underline;text-underline-offset:4px;justify-self:end}
/* before/after */
.ba{position:relative;aspect-ratio:16/10;max-height:80svh;border-radius:18px;overflow:hidden;user-select:none;touch-action:pan-y;background:var(--dp)}
.ba img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.ba .after{clip-path:inset(0 0 0 var(--x,50%))}
.ba .line{position:absolute;top:0;bottom:0;left:var(--x,50%);width:2px;margin-left:-1px;background:#fff;pointer-events:none}
.ba .knob{position:absolute;top:50%;left:var(--x,50%);translate:-50% -50%;width:54px;height:54px;border-radius:50%;pointer-events:none;display:grid;place-items:center;color:#fff;
background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.6);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 8px 24px rgba(0,0,0,.25)}
.ba .knob svg{width:24px;height:24px}.ba input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:ew-resize;margin:0}
.ba .tag{position:absolute;bottom:16px;padding:6px 12px;border-radius:999px;background:rgba(0,0,0,.45);color:#fff;font-size:.85rem}.ba .tag.l{left:16px}.ba .tag.r{right:16px}
/* work */
.work{display:grid;grid-template-columns:repeat(12,1fr);gap:14px}.work div{overflow:hidden;border-radius:14px}.work img{width:100%;height:100%;object-fit:cover;transition:transform 1s var(--e)}.work div:hover img{transform:scale(1.03)}
.work div:nth-child(1){grid-column:span 7;aspect-ratio:7/6}.work div:nth-child(2){grid-column:span 5;aspect-ratio:5/6}.work div:nth-child(n+3){grid-column:span 4;aspect-ratio:1}
/* team */
.team{display:flex;flex-wrap:wrap;gap:0;border-top:1px solid var(--ln)}
.team div{flex:1 1 220px;max-width:340px;padding:22px 28px 22px 0;border-bottom:1px solid var(--ln)}.team b{font-family:var(--fd);font-weight:var(--dw);text-transform:var(--tt);font-size:1.5rem;display:block}.team span{color:var(--mu)}
/* about */
.about{display:grid;grid-template-columns:.8fr 1.2fr;gap:clamp(30px,6vw,90px)}.about .tx p{font-size:1.12rem;color:var(--mu)}.about .tx p+p{margin-top:14px}
/* book */
.book{display:grid;grid-template-columns:.85fr 1.15fr;gap:clamp(30px,5vw,72px);background:var(--sf);border-radius:24px;padding:clamp(26px,5vw,60px)}
.book .intro p{color:var(--mu);margin-top:14px}.book .policy{margin-top:20px;padding-top:16px;border-top:1px solid var(--ln);font-size:.92rem;color:var(--mu)}
form.req{display:grid;gap:14px}form.req label span{font-size:.88rem;font-weight:500}form.req small{font-weight:400;color:var(--mu)}
form.req input,form.req select,form.req textarea{padding:12px 16px;border-radius:12px;border:1px solid var(--ln);background:var(--bg)}form.req input:focus,form.req select:focus,form.req textarea:focus{outline:2px solid var(--ac);outline-offset:0;border-color:transparent}
form.req [aria-invalid=true]{border-color:#c0392b}.send{display:flex;gap:16px;align-items:center;flex-wrap:wrap}
.btn-main{min-height:54px;padding:0 30px;border:0;border-radius:999px;background:var(--ac);color:var(--on);font-weight:500;transition:transform .2s var(--e)}.btn-main:active{transform:scale(.97)}.note{color:var(--mu);font-size:.9rem}
/* visit + faq */
.visit{display:grid;grid-template-columns:1fr 1fr;gap:clamp(28px,5vw,64px)}.visit .addr{font-size:1.25rem;margin-bottom:16px}.hrs th,.hrs td{border-bottom:1px solid var(--ln)}.hrs tr.today{color:var(--ac)}
.map{border-radius:18px;overflow:hidden;min-height:340px}
.faq{max-width:820px;margin:0 auto}.faq details{border-bottom:1px solid var(--ln)}.faq summary{cursor:pointer;list-style:none;display:flex;justify-content:space-between;gap:16px;padding:22px 0;font-size:1.1rem}.faq summary::-webkit-details-marker{display:none}
.faq summary::after{content:"+";font-size:1.5rem;line-height:1;color:var(--ac);transition:transform .3s var(--e)}.faq details[open] summary::after{transform:rotate(45deg)}.faq details p{padding:0 0 22px;color:var(--mu)}
.ft{border-top:1px solid var(--ln);padding:clamp(56px,8vw,96px) 0 28px}.ft-grid{display:grid;grid-template-columns:1.6fr 1fr 1fr;gap:32px}.ft .brand{font-size:clamp(2rem,4vw,3rem);text-align:left}
.ft p{color:var(--mu);margin-top:6px}.ft a{text-decoration:none}.ft a:hover{color:var(--ink)}.ft-h{color:var(--ink)!important;font-weight:500}
.ft-base{grid-column:1/-1;display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;border-top:1px solid var(--ln);margin-top:40px;padding-top:20px;font-size:.85rem;color:var(--mu)}
@media(max-width:960px){.nav,.cta-top:not(.sheet-cta){display:none}.burger{display:inline-flex}.hdr{grid-template-columns:1fr auto}.brand{grid-column:1;text-align:left}.burger{grid-column:2}
.hero .w,.about,.book,.visit{grid-template-columns:1fr}.arch{justify-self:stretch;width:100%;max-height:none}.arch .glass{display:none}
.work div{grid-column:span 6!important;aspect-ratio:1!important}.work div:first-child{grid-column:1/-1!important;aspect-ratio:4/3!important}.ft-grid{grid-template-columns:1fr}
.dock{display:flex;position:fixed;left:14px;right:14px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:70;justify-content:space-between;color:var(--ink);background:color-mix(in srgb,var(--bg) 55%,transparent);border-color:var(--ln);box-shadow:0 12px 30px rgba(0,0,0,.18)}
.dock i{background:var(--ac);color:var(--on)}body{padding-bottom:90px}}`;
}

export function render(d, L) {
  const pics = photosOf(d), hero = d.photos[0] || pics[0] || '';
  const ba = d.beforeAfter && d.photos.length >= 2 ? { before: d.photos[0], after: d.photos[1] } : null;
  const heroPic = ba ? d.photos[1] : hero; // lead with the result, not the "before"
  const workPics = d.photos.filter((u) => !ba || (u !== ba.before)).filter((u) => u !== heroPic).slice(0, 5);
  const services = allItems(d);
  const ext = (h) => /^https?:/.test(h);
  const bookHref = d.links.booking || '#book';
  const primary = { href: bookHref, label: d.hero.cta || 'Book an appointment' };
  const nav = [['Services', '#services'], ...(ba || workPics.length >= 3 ? [['Our work', '#work']] : []), ...(d.about?.body ? [['About', '#about']] : []), ['Visit', '#visit']];
  const title = d.seo?.title || `${d.name}${d.city ? ', ' + d.city : ''}`;
  const desc = d.seo?.description || d.hero.sub || '';
  const ld = jsonLd(d, /barber/i.test(`${d.cuisine} ${d.name}`) ? 'HairSalon' : /nail|spa|lash|brow|beauty|skin|esthet/i.test(`${d.cuisine} ${d.name}`) ? 'BeautySalon' : 'HairSalon', {
    makesOffer: services.slice(0, 40).map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.name }, price: money(s.price) ? String(s.price).replace(/[^0-9.]/g, '') : undefined, priceCurrency: money(s.price) ? 'CAD' : undefined })) });
  const arrow = ICON.arrow;

  const heroHtml = `<section class="hero"><div class="w">
  <div>
    <h1 class="d" id="h1">${e(d.hero.title || d.name)}</h1>
    ${d.hero.sub ? `<p class="sub">${e(d.hero.sub)}</p>` : ''}
    <div class="acts"><a class="b1" href="${e(bookHref)}"${ext(bookHref) ? ' target="_blank" rel="noopener"' : ''}>${e(primary.label)}</a><a class="b2" href="#services">Services and prices</a></div>
    <div class="facts">
      ${d.hours ? `<span class="f">${ICON.clock}<span data-open>${e(todayText(d))}</span></span>` : d.hoursText ? `<span class="f">${ICON.clock}<span>${e(d.hoursText)}</span></span>` : ''}
      ${d.address ? `<a class="f" href="${e(mapsUrl(d))}" target="_blank" rel="noopener">${ICON.pin}<span>${e(d.address)}</span></a>` : d.city ? `<span class="f">${ICON.pin}<span>${e(d.city)}</span></span>` : ''}
      ${d.phone ? `<a class="f" href="tel:${e(tel(d.phone))}">${ICON.phone}<span>${e(d.phone)}</span></a>` : ''}
      ${d.rating ? `<span class="f">${ratingLine(d)}</span>` : ''}
    </div>
  </div>
  <div class="arch"><div class="ph">${heroPic ? `<img src="${e(heroPic)}" alt="${e('At ' + d.name)}" fetchpriority="high">` : `<span class="mono" aria-hidden="true">${e((d.name || '?')[0])}</span>`}</div>
    <a class="glass" href="${e(bookHref)}"${ext(bookHref) ? ' target="_blank" rel="noopener"' : ''}>Book now<i>${arrow}</i></a></div>
</div></section>`;

  const svc = `<section class="s" id="services" style="padding-top:0"><div class="w">
  <div class="sh" data-rv><h2 class="d h2">${e(d.menuTitle || 'Services and prices')}</h2>${d.menuNote ? `<p>${e(d.menuNote)}</p>` : ''}</div>
  <div class="svc">${d.menu.map((s) => `<div data-rv><h3 class="d">${e(s.section)}</h3>${s.note ? `<p class="note">${e(s.note)}</p>` : ''}${s.items.map((i) => `<div class="si"><b>${e(i.name)}</b><span class="meta">${i.duration ? `<span class="dur">${e(i.duration)}</span>` : ''}<span class="pr">${money(i.price) ? (i.from ? 'from ' : '') + money(i.price) : ''}</span></span>${i.desc ? `<p>${e(i.desc)}</p>` : '<span></span>'}${d.booking !== false && !d.links.booking ? `<a class="bk" href="#book" data-pick="${e(i.name)}">Book this</a>` : '<span></span>'}</div>`).join('')}</div>`).join('')}</div>
</div></section>`;

  const work = ba ? `<section class="s" id="work" style="padding-top:0"><div class="w">
  <div class="sh" data-rv><h2 class="d h2">${e(d.workTitle || 'Before and after')}</h2><p>Drag the handle to compare.</p></div>
  <div class="ba" data-rv style="--x:50%"><img src="${e(ba.before)}" alt="Before" loading="lazy"><img class="after" src="${e(ba.after)}" alt="After" loading="lazy">
    <span class="line"></span><span class="knob" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m9 7-5 5 5 5M15 7l5 5-5 5"/></svg></span>
    <span class="tag l">Before</span><span class="tag r">After</span><input type="range" min="0" max="100" value="50" aria-label="Compare before and after"></div>
  ${workPics.length >= 3 ? `<div class="work" style="margin-top:14px">${workPics.map((u) => `<div data-rv><img src="${e(u)}" alt="" loading="lazy" decoding="async"></div>`).join('')}</div>` : ''}
</div></section>` : workPics.length >= 3 ? `<section class="s" id="work" style="padding-top:0"><div class="w">
  <div class="sh" data-rv><h2 class="d h2">${e(d.workTitle || 'Our work')}</h2>${d.links.instagram ? `<p>${a(d.links.instagram, 'More on Instagram')}</p>` : ''}</div>
  <div class="work">${workPics.map((u) => `<div data-rv><img src="${e(u)}" alt="" loading="lazy" decoding="async"></div>`).join('')}</div>
</div></section>` : '';

  const team = d.team.length ? `<section class="s" style="padding-top:0"><div class="w"><div class="sh" data-rv><h2 class="d h2">${e(d.teamTitle || 'The team')}</h2></div>
  <div class="team" data-rv>${d.team.map((t) => `<div><b>${e(t.name)}</b>${t.role ? `<span>${e(t.role)}</span>` : ''}</div>`).join('')}</div></div></section>` : '';

  const about = d.about?.body ? `<section class="s" id="about" style="padding-top:0"><div class="w about"><h2 class="d h2" data-rv>${e(d.about.title || 'About us')}</h2><div class="tx" data-rv>${paras(d.about.body)}</div></div></section>` : '';

  const bk = d.bookingForm ?? {};
  const book = d.booking !== false && !d.links.booking ? `<section class="s" id="book" style="padding-top:0"><div class="w"><div class="book" data-rv>
  <div class="intro"><h2 class="d h2" style="font-size:clamp(2.2rem,4vw,3.4rem)">${e(bk.title || 'Request an appointment')}</h2><p>${e(bk.body || 'Choose a service and a time that suits you. We will confirm by text or email.')}</p>${d.policy ? `<p class="policy">${e(d.policy)}</p>` : ''}</div>
  ${requestForm(d, { subject: `Appointment request for ${d.name}`, button: 'Send request', fields: [
    { name: 'service', label: 'Service', type: 'select', options: [...services.map((s) => s.name), 'Not sure yet'].filter((v, i, x) => x.indexOf(v) === i), required: true, full: true },
    ...(d.team.length ? [{ name: 'with', label: 'With', type: 'select', options: ['No preference', ...d.team.map((t) => t.name)], full: true }] : []),
    { name: 'date', label: 'Preferred date', type: 'date', required: true }, { name: 'when', label: 'Time of day', type: 'select', options: ['Morning', 'Afternoon', 'Evening', 'Any time'] },
    { name: 'name', label: 'Your name', required: true, auto: 'name' }, { name: 'phone', label: 'Phone', type: 'tel', required: true, auto: 'tel' },
    { name: 'msg', label: 'Anything we should know', type: 'textarea', full: true, placeholder: 'Hair length, a photo of the look you want, allergies' }] })}
</div></div></section>` : '';

  const visit = `<section class="s" id="visit" style="padding-top:0"><div class="w"><div class="sh" data-rv><h2 class="d h2">${e(d.visitTitle || 'Find us')}</h2></div>
  <div class="visit"><div data-rv>${d.address ? `<p class="addr">${a(mapsUrl(d), e(d.address))}</p>` : ''}${hoursTable(d)}</div>${mapEmbed(d) || '<div></div>'}</div></div></section>`;

  const faq = d.faq.length ? `<section class="s" style="padding-top:0"><div class="w faq"><h2 class="d h2" style="margin-bottom:12px" data-rv>Good to know</h2>${d.faq.map((q) => `<details data-rv><summary>${e(q.q)}</summary><p>${e(q.a)}</p></details>`).join('')}</div></section>`
    : '';

  const foot = footer(d, { tagline: d.tagline, cols: [contactCol(d), { title: 'Follow', items: socialLinks(d).map(([l, h]) => a(h, e(l))) }] });

  // The lens: a soft displacement that bends what sits behind the glass button (Chromium); elsewhere plain blur.
  const lens = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="lens" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.008 0.012" numOctaves="2" seed="7" result="n"/><feGaussianBlur in="n" stdDeviation="2" result="b"/><feDisplacementMap in="SourceGraphic" in2="b" scale="38" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`;
  const motion = `g.from('.arch .ph',{clipPath:'inset(100% 0% 0% 0% round 999px 999px 18px 18px)',duration:1.5,ease:'expo.out'});g.from('.arch img',{scale:1.15,duration:2,ease:'expo.out'},0);
g.from('.arch .glass',{autoAlpha:0,y:24,duration:1,ease:'expo.out',delay:.7});
var h=document.getElementById('h1');if(h&&window.SplitText){var sp=SplitText.create(h,{type:'lines',mask:'lines'});g.from(sp.lines,{yPercent:105,duration:1.1,ease:'expo.out',stagger:.09})}
g.from('.hero .sub,.hero .acts,.hero .facts',{autoAlpha:0,y:12,duration:.9,ease:'expo.out',stagger:.08,delay:.35});`;
  const baJs = `[].forEach.call(document.querySelectorAll('.ba'),function(b){var r=b.querySelector('input');function s(){b.style.setProperty('--x',r.value+'%')}r.addEventListener('input',s);s()});`;

  return `${head({ d, title, desc, image: heroPic, theme: L.bg, fonts: L.fonts, css: css(L), ld, preload: heroPic ? [heroPic] : [] })}
<body>
${lens}
${d.announcement ? `<div class="bar">${e(d.announcement)}</div>` : ''}
${header(d, nav, primary)}
<main id="main">
${heroHtml}
${svc}
${work}
${team}
${about}
${book}
${visit}
${faq}
</main>
${foot}
<a class="glass dock" href="${e(bookHref)}"${ext(bookHref) ? ' target="_blank" rel="noopener"' : ''}>${e(primary.label)}<i>${arrow}</i></a>
${runtime(d, { motion, extra: baJs, libs: ['gsap', 'st', 'split'] })}
</body>
</html>`;
}
