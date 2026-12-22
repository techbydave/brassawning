// Restaurants: the food and the menu are the design. Hero = their best photo, full width, with the name set
// big over it (or, with no photos, a printed-menu hero). Signature moment: on the menu, hovering a dish brings
// its photo up beside the pointer. Hours, "open now" and order links sit right under the hero (UI/UX Pro Max:
// location/hours prominent, menu display, appetizing imagery, food image reveal + menu hover).
import { e, money, slug, tel, fmtT, ICON, allItems, photosOf, todayText, hoursTable, mapEmbed, mapsUrl, ratingLine, orderLinks, socialLinks, head, header, requestForm, footer, contactCol, jsonLd, runtime, paras, a } from '../core.js?v=3';

export const meta = { label: 'Restaurants', blurb: 'Menu-first, big food photography, order links and hours up top.' };

export const looks = {
  supper: { label: 'Supper', note: 'Warm dark room, saffron light', bg: '#1a1310', surface: '#241a15', ink: '#f3e7d7', muted: '#b9a593', line: 'rgba(243,231,215,.14)', accent: '#e2a83b', onAccent: '#1a1310', deep: '#110c0a', deepInk: '#f3e7d7', display: '"Gloock",Georgia,serif', body: '"Figtree",system-ui,sans-serif', dw: 400, fonts: 'family=Gloock&family=Figtree:wght@400;500;600' },
  market: { label: 'Market', note: 'Bright, bold, tomato and basil', bg: '#fffdf8', surface: '#ffffff', ink: '#1b1a17', muted: '#5f5a52', line: 'rgba(27,26,23,.13)', accent: '#c93a20', onAccent: '#ffffff', deep: '#1f4d33', deepInk: '#f4f1e8', display: '"Archivo",system-ui,sans-serif', body: '"Archivo",system-ui,sans-serif', dw: 800, stretch: '72%', fonts: 'family=Archivo:wdth,wght@62..125,400..900' },
  corner: { label: 'Corner café', note: 'Soft mint, espresso and cherry', bg: '#e9efe7', surface: '#f6f8f4', ink: '#2a1d16', muted: '#5d5148', line: 'rgba(42,29,22,.14)', accent: '#a3243b', onAccent: '#ffffff', deep: '#2a1d16', deepInk: '#eef2ec', display: '"Young Serif",Georgia,serif', body: '"Instrument Sans",system-ui,sans-serif', dw: 400, fonts: 'family=Young+Serif&family=Instrument+Sans:wght@400;500;600' },
};

function css(L) {
  return `:root{--bg:${L.bg};--sf:${L.surface};--ink:${L.ink};--mu:${L.muted};--ln:${L.line};--ac:${L.accent};--on:${L.onAccent};--dp:${L.deep};--di:${L.deepInk};--fd:${L.display};--fb:${L.body};--dw:${L.dw};--dx:${L.stretch || '100%'};--e:cubic-bezier(.16,1,.3,1)}
body{background:var(--bg);color:var(--ink);font:17px/1.6 var(--fb)}
::selection{background:var(--ac);color:var(--on)}:focus-visible{outline:2px solid var(--ac);outline-offset:3px;border-radius:4px}
.w{width:min(1240px,100% - 44px);margin:0 auto}
.d{font-family:var(--fd);font-weight:var(--dw);font-stretch:var(--dx);letter-spacing:-.02em;line-height:1}
.top{position:sticky;top:0;z-index:50;background:color-mix(in srgb,var(--bg) 92%,transparent);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border-bottom:1px solid var(--ln)}
.hdr{display:flex;align-items:center;gap:24px;height:68px}.brand{font-family:var(--fd);font-weight:var(--dw);font-stretch:var(--dx);font-size:1.35rem;letter-spacing:-.01em;text-decoration:none;margin-right:auto}
.nav{display:flex;gap:22px}.nav a{text-decoration:none;color:var(--mu);font-size:.95rem;transition:color .2s}.nav a:hover{color:var(--ink)}
.cta-top{display:inline-flex;align-items:center;min-height:42px;padding:0 18px;border-radius:8px;background:var(--ac);color:var(--on);text-decoration:none;font-weight:600;font-size:.92rem;transition:transform .15s}.cta-top:active{transform:scale(.97)}
.sheet{background:var(--bg)}.sheet .x{background:var(--ink);color:var(--bg)}.sheet nav a{font-family:var(--fd);font-weight:var(--dw);font-stretch:var(--dx);font-size:2.3rem;border-bottom:1px solid var(--ln)}.sheet-cta{margin-top:auto;justify-content:center;min-height:54px}
.bar{background:var(--ac);color:var(--on);text-align:center;font-size:.9rem;padding:9px 16px}
/* hero with photo */
.hx{position:relative;height:min(88svh,880px);min-height:520px;overflow:hidden;background:var(--dp);color:#fff}
.hx-photo{position:absolute;inset:0}.hx-photo img{width:100%;height:100%;object-fit:cover}
.hx-photo::after{content:"";position:absolute;inset:0;background:linear-gradient(to top,rgba(10,7,5,.82) 0%,rgba(10,7,5,.35) 42%,rgba(10,7,5,0) 70%)}
.hx-text{position:absolute;left:0;right:0;bottom:0;padding-bottom:clamp(28px,5vw,56px)}
.hx-name{font-size:clamp(3.4rem,11vw,10.5rem);max-width:12ch;color:#fff}
.hx .lead{font-size:clamp(1.05rem,1.6vw,1.3rem);max-width:46ch;margin-top:18px;color:rgba(255,255,255,.88)}
.acts{display:flex;gap:12px;flex-wrap:wrap;margin-top:26px}
.b1,.b2{display:inline-flex;align-items:center;gap:10px;min-height:52px;padding:0 22px;border-radius:8px;text-decoration:none;font-weight:600;transition:transform .15s,background .2s}
.b1{background:var(--ac);color:var(--on)}.b1:active,.b2:active{transform:scale(.97)}
.b2{border:1.5px solid currentColor}.hx .b2{color:#fff;border-color:rgba(255,255,255,.55)}.hx .b2:hover{border-color:#fff}
.b1 svg,.b2 svg{width:18px;height:18px}
/* hero without photo: printed menu */
.hp{padding:clamp(48px,8vw,110px) 0 clamp(40px,6vw,80px)}.hp .w{display:grid;grid-template-columns:1.1fr .9fr;gap:clamp(32px,6vw,90px);align-items:end}
.hp h1{font-size:clamp(3.2rem,9vw,8.5rem)}.hp .lead{font-size:1.2rem;color:var(--mu);margin-top:20px;max-width:40ch}
.card-menu{background:var(--sf);border:1px solid var(--ln);border-radius:6px;padding:30px 30px 18px}.card-menu h2{font-size:1.6rem;margin-bottom:14px}
/* status strip */
.strip{border-bottom:1px solid var(--ln)}.strip .w{display:flex;flex-wrap:wrap;gap:10px 34px;align-items:center;padding:18px 0;font-size:.95rem}
.strip .it{display:inline-flex;gap:9px;align-items:center;color:var(--mu);text-decoration:none}.strip .it svg{width:19px;height:19px;color:var(--ac)}.strip b{color:var(--ink);font-weight:600}
.strip [data-open]{color:var(--ink);font-weight:600}.strip [data-state=closed]{color:var(--mu)}
.strip .orders{margin-left:auto;display:flex;gap:8px;flex-wrap:wrap}.strip .orders a{padding:8px 14px;border:1px solid var(--ln);border-radius:8px;text-decoration:none;font-weight:500;font-size:.9rem}.strip .orders a:hover{border-color:var(--ink)}
section.s{padding:clamp(72px,10vw,130px) 0}.h2{font-size:clamp(2.3rem,5vw,4.2rem);max-width:16ch}
.sh{display:flex;justify-content:space-between;align-items:end;gap:24px;flex-wrap:wrap;margin-bottom:clamp(28px,4vw,48px)}.sh p{color:var(--mu);max-width:42ch}
/* signature dishes */
.dishes{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(240px,1fr);gap:18px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:8px;scrollbar-width:thin}
.dish{scroll-snap-align:start}.dish .ph{aspect-ratio:4/5;overflow:hidden;border-radius:6px;background:var(--sf)}.dish img{width:100%;height:100%;object-fit:cover;transition:transform .9s var(--e)}.dish:hover img{transform:scale(1.035)}
.dish .row{display:flex;justify-content:space-between;gap:12px;margin-top:12px;font-weight:600}.dish .pr{color:var(--ac);font-variant-numeric:tabular-nums}.dish p{color:var(--mu);font-size:.92rem;margin-top:4px}
/* menu */
.menu{display:grid;grid-template-columns:200px 1fr;gap:clamp(28px,5vw,72px);align-items:start}
.mtabs{position:sticky;top:96px;display:grid;gap:2px}.mtabs a{padding:8px 0;text-decoration:none;color:var(--mu);border-left:2px solid transparent;padding-left:14px;transition:color .2s,border-color .2s}.mtabs a.on,.mtabs a:hover{color:var(--ink);border-left-color:var(--ac)}
.msec{scroll-margin-top:100px}.msec+.msec{margin-top:clamp(44px,6vw,72px)}.msec h3{font-size:clamp(1.8rem,3vw,2.5rem);margin-bottom:6px}.msec .note{color:var(--mu);margin-bottom:12px}
.mlist{display:grid;grid-template-columns:1fr 1fr;column-gap:clamp(28px,4vw,56px)}
.mi{padding:16px 0;border-bottom:1px solid var(--ln);display:grid;grid-template-columns:auto 1fr;column-gap:14px}
.mi .th{display:none;width:64px;height:64px;border-radius:6px;overflow:hidden;grid-row:span 2}.mi .th img{width:100%;height:100%;object-fit:cover}
.mi .top-l{display:flex;align-items:baseline;gap:10px;grid-column:2}.mi b{font-weight:600}.mi .dots{flex:1;border-bottom:1.5px dotted color-mix(in srgb,var(--ink) 30%,transparent);transform:translateY(-4px)}.mi .pr{font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}
.mi p{grid-column:2;color:var(--mu);font-size:.93rem;margin-top:3px}.mi .tg{color:var(--ac);font-size:.82rem;font-weight:500;margin-left:8px}
.mi:not(.hasimg) .th{display:none!important}
.peek{position:fixed;left:0;top:0;width:230px;height:280px;border-radius:8px;overflow:hidden;pointer-events:none;z-index:60;opacity:0;transform:translate3d(-999px,0,0);transition:opacity .25s;box-shadow:0 30px 60px rgba(0,0,0,.28)}.peek.on{opacity:1}.peek img{width:100%;height:100%;object-fit:cover}
/* story */
.story{display:grid;grid-template-columns:1fr 1fr;gap:clamp(32px,6vw,90px);align-items:center}.story .ph{aspect-ratio:4/5;overflow:hidden;border-radius:6px}.story .ph img{width:100%;height:100%;object-fit:cover}
.story .tx p{font-size:1.15rem;color:var(--mu)}.story .tx p+p{margin-top:16px}.story h2{margin-bottom:22px}
/* offers */
.offers{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:2px;background:var(--ln);border:1px solid var(--ln);border-radius:6px;overflow:hidden}
.off{background:var(--bg);padding:clamp(26px,3vw,40px);display:flex;flex-direction:column;gap:10px}.off h3{font-size:1.7rem}.off p{color:var(--mu)}.off a{margin-top:auto;padding-top:12px;font-weight:600;color:var(--ac);text-decoration:underline;text-underline-offset:4px}
/* gallery */
.gal{display:grid;grid-template-columns:repeat(6,1fr);grid-auto-rows:clamp(120px,14vw,200px);gap:10px}.gal div{overflow:hidden;border-radius:6px}.gal img{width:100%;height:100%;object-fit:cover}
.gal div:nth-child(6n+1){grid-column:span 3;grid-row:span 2}.gal div:nth-child(6n+2),.gal div:nth-child(6n+3){grid-column:span 3}.gal div:nth-child(6n+4),.gal div:nth-child(6n+5),.gal div:nth-child(6n+6){grid-column:span 2}
/* visit */
.visit{display:grid;grid-template-columns:.9fr 1.1fr;gap:clamp(28px,5vw,64px);align-items:stretch}
.visit .info p{color:var(--mu)}.visit .addr{font-size:1.3rem;color:var(--ink)!important;margin:10px 0 18px}.hrs{margin:8px 0 22px}.hrs th,.hrs td{border-bottom:1px solid var(--ln)}.hrs tr.today{color:var(--ac)}
.map{border-radius:6px;overflow:hidden;min-height:360px;border:1px solid var(--ln)}
.ords{display:flex;gap:10px;flex-wrap:wrap}.ords a{padding:10px 16px;border:1px solid var(--ln);border-radius:8px;text-decoration:none;font-weight:500}.ords a:hover{border-color:var(--ink)}
/* reserve */
.reserve{display:grid;grid-template-columns:.8fr 1.2fr;gap:clamp(28px,5vw,72px);background:var(--sf);border:1px solid var(--ln);border-radius:8px;padding:clamp(26px,4vw,56px)}
.reserve .intro p{color:var(--mu);margin-top:14px}
form.req{display:grid;gap:14px}form.req label span{font-size:.88rem;font-weight:600}form.req small{font-weight:400;color:var(--mu)}
form.req input,form.req select,form.req textarea{padding:12px 14px;border-radius:6px;border:1px solid var(--ln);background:var(--bg)}form.req input:focus,form.req select:focus,form.req textarea:focus{outline:2px solid var(--ac);outline-offset:0;border-color:transparent}
form.req [aria-invalid=true]{border-color:#c0392b}.send{display:flex;gap:16px;align-items:center;flex-wrap:wrap}
.btn-main{min-height:52px;padding:0 24px;border:0;border-radius:8px;background:var(--ac);color:var(--on);font-weight:600;transition:transform .15s}.btn-main:active{transform:scale(.97)}.note{color:var(--mu);font-size:.9rem}
/* faq */
.faq{max-width:860px}.faq details{border-bottom:1px solid var(--ln)}.faq summary{cursor:pointer;list-style:none;display:flex;justify-content:space-between;gap:16px;padding:22px 0;font-weight:600;font-size:1.1rem}.faq summary::-webkit-details-marker{display:none}
.faq summary::after{content:"";width:12px;height:12px;flex:none;margin-top:7px;border-right:2px solid var(--ac);border-bottom:2px solid var(--ac);transform:rotate(45deg);transition:transform .25s var(--e)}.faq details[open] summary::after{transform:rotate(-135deg)}.faq details p{padding:0 0 22px;color:var(--mu);max-width:68ch}
/* footer */
.ft{background:var(--dp);color:var(--di);padding:clamp(60px,8vw,100px) 0 28px}.ft-grid{display:grid;grid-template-columns:1.6fr 1fr 1fr;gap:32px}.ft .brand{font-size:clamp(2.2rem,5vw,3.6rem);color:var(--di)}
.ft-line,.ft p{color:color-mix(in srgb,var(--di) 70%,transparent);margin-top:6px}.ft a{text-decoration:none}.ft a:hover{color:var(--di)}.ft-h{color:var(--di)!important;font-weight:600;margin-bottom:6px}
.ft-base{grid-column:1/-1;display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;border-top:1px solid color-mix(in srgb,var(--di) 16%,transparent);margin-top:40px;padding-top:20px;font-size:.85rem;color:color-mix(in srgb,var(--di) 60%,transparent)}
@media(hover:none),(pointer:coarse){.mi.hasimg .th{display:block}.peek{display:none}}
@media(max-width:960px){.nav,.cta-top:not(.sheet-cta){display:none}.burger{display:inline-flex}.hp .w,.story,.visit,.reserve{grid-template-columns:1fr}
.menu{grid-template-columns:1fr}.mtabs{position:sticky;top:68px;z-index:5;display:flex;gap:18px;overflow-x:auto;background:var(--bg);padding:12px 0;margin:0 -22px;padding-left:22px;scrollbar-width:none;border-bottom:1px solid var(--ln)}.mtabs a{white-space:nowrap;border-left:0;padding:4px 0;border-bottom:2px solid transparent}.mtabs a.on{border-bottom-color:var(--ac)}
.mlist{grid-template-columns:1fr}.ft-grid{grid-template-columns:1fr}.gal{grid-template-columns:1fr 1fr}.gal div{grid-column:auto!important;grid-row:auto!important}.gal div:first-child{grid-column:1/-1!important;grid-row:span 2!important}.mi.hasimg .th{display:block}}
@media(max-width:600px){.strip .orders{margin-left:0}.hx{height:auto;min-height:0;aspect-ratio:auto}.hx-photo{position:relative;height:62svh;min-height:360px}.hx-text{position:relative;background:var(--dp);padding-top:26px}.hx-photo::after{background:linear-gradient(to top,rgba(10,7,5,.4),transparent 40%)}}`;
}

export function render(d, L) {
  const pics = photosOf(d), hero = d.photos[0] || pics[0] || '';
  const items = allItems(d), withImg = items.filter((i) => i.image);
  const want = new Set((d.featured ?? []).map((n) => String(n).toLowerCase()));
  let feats = withImg.filter((i) => want.has(String(i.name).toLowerCase())); if (feats.length < 4) feats = [...feats, ...withImg.filter((i) => !feats.includes(i))];
  feats = feats.slice(0, 8);
  const orders = orderLinks(d);
  const primary = orders[0] ? { href: orders[0].href, label: d.hero.cta || 'Order online' } : d.booking !== false ? { href: '#reserve', label: d.hero.cta || 'Book a table' } : d.phone ? { href: `tel:${tel(d.phone)}`, label: `Call ${d.phone}` } : { href: '#visit', label: 'Find us' };
  const nav = [['Menu', '#menu'], ...(d.about?.body ? [['Our story', '#story']] : []), ...(d.offers.length ? [[d.offers[0].title, '#more']] : []), ['Visit', '#visit']];
  const title = d.seo?.title || `${d.name}${d.city ? ', ' + d.city : ''}`;
  const desc = d.seo?.description || d.hero.sub || d.hero.title || '';
  const ld = jsonLd(d, 'Restaurant', { servesCuisine: d.cuisine || undefined, priceRange: d.priceRange || undefined, acceptsReservations: d.booking !== false ? 'True' : undefined,
    hasMenu: { '@type': 'Menu', hasMenuSection: d.menu.map((s) => ({ '@type': 'MenuSection', name: s.section, hasMenuItem: s.items.map((i) => ({ '@type': 'MenuItem', name: i.name, description: i.desc || undefined, offers: money(i.price) ? { '@type': 'Offer', price: String(i.price).replace(/[^0-9.]/g, ''), priceCurrency: 'CAD' } : undefined })) })) } });

  const heroHtml = hero ? `<section class="hx" aria-label="${e(d.name)}">
  <div class="hx-photo"><img src="${e(hero)}" alt="${e('Food at ' + d.name)}" fetchpriority="high"></div>
  <div class="hx-text"><div class="w">
    <h1 class="hx-name d">${e(d.name)}</h1>
    ${d.hero.title ? `<p class="lead">${e(d.hero.title)}</p>` : ''}
    <div class="acts"><a class="b1" href="${e(primary.href)}"${/^https?:/.test(primary.href) ? ' target="_blank" rel="noopener"' : ''}>${e(primary.label)}</a><a class="b2" href="#menu">See the menu</a></div>
  </div></div>
</section>` : `<section class="hp"><div class="w">
  <div><h1 class="d">${e(d.name)}</h1>${d.hero.title ? `<p class="lead">${e(d.hero.title)}</p>` : ''}<div class="acts"><a class="b1" href="${e(primary.href)}"${/^https?:/.test(primary.href) ? ' target="_blank" rel="noopener"' : ''}>${e(primary.label)}</a><a class="b2" href="#menu">See the menu</a></div></div>
  <div class="card-menu" aria-label="A few dishes"><h2 class="d">Tonight</h2>${items.slice(0, 6).map((i) => `<div class="mi"><div class="top-l"><b>${e(i.name)}</b><span class="dots"></span><span class="pr">${money(i.price)}</span></div></div>`).join('')}</div>
</div></section>`;

  const strip = `<div class="strip"><div class="w">
  ${d.hours ? `<span class="it">${ICON.clock}<span data-open>${e(todayText(d))}</span></span>` : d.hoursText ? `<span class="it">${ICON.clock}<span>${e(d.hoursText)}</span></span>` : ''}
  ${d.address ? `<a class="it" href="${e(mapsUrl(d))}" target="_blank" rel="noopener">${ICON.pin}<span>${e(d.address.split(',').slice(0, 2).join(','))}</span></a>` : ''}
  ${d.phone ? `<a class="it" href="tel:${e(tel(d.phone))}">${ICON.phone}<b>${e(d.phone)}</b></a>` : ''}
  ${d.rating ? `<span class="it">${ratingLine(d)}</span>` : ''}
  ${orders.length ? `<span class="orders">${orders.map((o) => `<a href="${e(o.href)}" target="_blank" rel="noopener">${e(o.label)}</a>`).join('')}</span>` : ''}
</div></div>`;

  const dishes = feats.length >= 3 ? `<section class="s" style="padding-bottom:0"><div class="w">
  <div class="sh" data-rv><h2 class="d h2">${e(d.featuredTitle || 'What people order most')}</h2></div>
  <div class="dishes">${feats.map((i) => `<article class="dish" data-rv><div class="ph"><img src="${e(i.image)}" alt="${e(i.name)}" loading="lazy" decoding="async"></div><div class="row"><span>${e(i.name)}</span><span class="pr">${money(i.price)}</span></div>${i.desc ? `<p>${e(i.desc)}</p>` : ''}</article>`).join('')}</div>
</div></section>` : '';

  const menu = `<section class="s" id="menu"><div class="w">
  <div class="sh" data-rv><h2 class="d h2">${e(d.menuTitle || 'The menu')}</h2>${d.menuNote ? `<p>${e(d.menuNote)}</p>` : ''}</div>
  <div class="menu">
    ${d.menu.length > 1 ? `<nav class="mtabs" data-tabs aria-label="Menu sections">${d.menu.map((s, i) => `<a href="#m-${slug(s.section)}"${i === 0 ? ' class="on"' : ''}>${e(s.section)}</a>`).join('')}</nav>` : '<div></div>'}
    <div id="mlist">${d.menu.map((s) => `<div class="msec" id="m-${slug(s.section)}"><h3 class="d">${e(s.section)}</h3>${s.note ? `<p class="note">${e(s.note)}</p>` : ''}<div class="mlist">${s.items.map((i) => `<div class="mi${i.image ? ' hasimg' : ''}"${i.image ? ` data-img="${e(i.image)}"` : ''}>${i.image ? `<div class="th"><img src="${e(i.image)}" alt="" loading="lazy" decoding="async"></div>` : ''}<div class="top-l"><b>${e(i.name)}${(i.tags ?? []).slice(0, 3).map((t) => `<span class="tg">${e(t)}</span>`).join('')}</b><span class="dots"></span><span class="pr">${money(i.price)}</span></div>${i.desc ? `<p>${e(i.desc)}</p>` : ''}</div>`).join('')}</div></div>`).join('')}</div>
  </div>
</div></section><div class="peek" aria-hidden="true"><img alt=""></div>`;

  const storyPic = d.photos[1] || pics[1] || '';
  const story = d.about?.body ? `<section class="s" id="story" style="padding-top:0"><div class="w story">
  ${storyPic ? `<div class="ph" data-rv><img src="${e(storyPic)}" alt="" loading="lazy"></div>` : ''}
  <div class="tx" data-rv${storyPic ? '' : ' style="grid-column:1/-1;max-width:760px"'}><h2 class="d h2">${e(d.about.title || 'Our story')}</h2>${paras(d.about.body)}</div>
</div></section>` : '';

  const more = d.offers.length ? `<section class="s" id="more" style="padding-top:0"><div class="w"><div class="offers">${d.offers.map((o) => `<article class="off" data-rv><h3 class="d">${e(o.title)}</h3><p>${e(o.body)}</p>${d.booking !== false ? `<a href="#reserve" data-pick="${e(o.title)}" data-field="kind">${e(o.cta || 'Ask about it')}</a>` : ''}</article>`).join('')}</div></div></section>` : '';

  const galPics = d.photos.slice(2, 8);
  const gallery = galPics.length >= 3 ? `<section class="s" style="padding-top:0"><div class="w gal">${galPics.map((u) => `<div data-rv><img src="${e(u)}" alt="" loading="lazy" decoding="async"></div>`).join('')}</div></section>` : '';

  const visit = `<section class="s" id="visit" style="padding-top:0"><div class="w">
  <div class="sh" data-rv><h2 class="d h2">${e(d.visitTitle || 'Come by')}</h2></div>
  <div class="visit">
    <div class="info" data-rv>${d.address ? `<p class="addr">${a(mapsUrl(d), e(d.address))}</p>` : ''}${hoursTable(d)}${orders.length ? `<div class="ords">${orders.map((o) => `<a href="${e(o.href)}" target="_blank" rel="noopener">Order on ${e(o.label)}</a>`).join('')}</div>` : ''}</div>
    ${mapEmbed(d) || '<div></div>'}
  </div>
</div></section>`;

  const bk = d.bookingForm ?? {};
  const kinds = ['A table', ...d.offers.map((o) => o.title), 'Something else'].filter((v, i, x) => x.indexOf(v) === i);
  const reserve = d.booking !== false ? `<section class="s" id="reserve" style="padding-top:0"><div class="w"><div class="reserve" data-rv>
  <div class="intro"><h2 class="d h2" style="font-size:clamp(2rem,4vw,3.2rem)">${e(bk.title || 'Book a table')}</h2><p>${e(bk.body || 'Tell us the day, time and how many people. We will confirm by phone or email.')}</p></div>
  ${requestForm(d, { id: 'req', subject: `Booking request for ${d.name}`, button: 'Send booking request', fields: [
    { name: 'name', label: 'Your name', required: true, auto: 'name' }, { name: 'phone', label: 'Phone', type: 'tel', required: true, auto: 'tel' },
    { name: 'date', label: 'Date', type: 'date', required: true }, { name: 'time', label: 'Time', type: 'time', required: true },
    { name: 'guests', label: 'Guests', type: 'number', min: '1', value: '2', required: true }, { name: 'kind', label: 'For', type: 'select', options: kinds, required: true },
    { name: 'msg', label: 'Anything we should know', type: 'textarea', full: true, placeholder: 'Allergies, a birthday, a high chair' }] })}
</div></div></section>` : '';

  const faq = d.faq.length ? `<section class="s" style="padding-top:0"><div class="w faq"><h2 class="d h2" style="margin-bottom:12px" data-rv>Good to know</h2>${d.faq.map((q) => `<details data-rv><summary>${e(q.q)}</summary><p>${e(q.a)}</p></details>`).join('')}</div></section>` : '';

  const foot = footer(d, { tagline: d.tagline, cols: [contactCol(d), { title: orders.length ? 'Order' : 'Follow', items: [...orders.map((o) => [o.label, o.href]), ...socialLinks(d)].map(([l, h]) => a(h, e(l))) }] });

  const motion = `${hero ? `g.from('.hx-photo img',{scale:1.14,duration:2.2,ease:'expo.out'});` : ''}
var nm=document.querySelector('.hx-name,.hp h1');if(nm&&window.SplitText){var sp=SplitText.create(nm,{type:'words,lines',mask:'lines'});g.from(sp.words,{yPercent:115,duration:1.15,ease:'expo.out',stagger:.07,delay:.1})}
g.from('.hx .lead,.hx .acts,.hp .lead,.hp .acts,.card-menu',{autoAlpha:0,y:14,duration:.9,ease:'expo.out',stagger:.08,delay:.45});`;
  const peekJs = `var pk=document.querySelector('.peek'),ml=document.getElementById('mlist');
if(pk&&ml&&matchMedia('(hover:hover) and (pointer:fine)').matches&&!matchMedia('(prefers-reduced-motion: reduce)').matches){var pi=pk.querySelector('img'),tx=-999,ty=0,cx=-999,cy=0,raf=0;
function loop(){cx+=(tx-cx)*.18;cy+=(ty-cy)*.18;pk.style.transform='translate3d('+cx+'px,'+cy+'px,0) rotate('+((tx-cx)*.02)+'deg)';raf=Math.abs(tx-cx)+Math.abs(ty-cy)>.5?requestAnimationFrame(loop):0}
ml.addEventListener('pointermove',function(ev){var it=ev.target.closest('.mi[data-img]');if(!it){pk.classList.remove('on');return}if(pi.getAttribute('src')!==it.dataset.img)pi.src=it.dataset.img;tx=Math.min(ev.clientX+28,innerWidth-250);ty=Math.min(Math.max(ev.clientY-140,80),innerHeight-300);if(cx<-900){cx=tx;cy=ty}pk.classList.add('on');if(!raf)raf=requestAnimationFrame(loop)});
ml.addEventListener('pointerleave',function(){pk.classList.remove('on')})}`;

  return `${head({ d, title, desc, image: hero, theme: L.bg, fonts: L.fonts, css: css(L), ld, preload: hero ? [hero] : [] })}
<body>
${d.announcement ? `<div class="bar">${e(d.announcement)}</div>` : ''}
${header(d, nav, primary)}
<main id="main">
${heroHtml}
${strip}
${dishes}
${menu}
${story}
${more}
${gallery}
${visit}
${reserve}
${faq}
</main>
${foot}
${runtime(d, { motion, extra: peekJs, libs: ['gsap', 'st', 'split'] })}
</body>
</html>`;
}
