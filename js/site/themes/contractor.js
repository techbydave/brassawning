// Contractors, renovators and trades: show the work, earn trust, get estimate requests (UI/UX Pro Max
// construction + home services: project portfolio, certifications, clear contact, grey + safety orange +
// blueprint blue, no purple gradients). Signature moment: a timber house frame that builds itself stud by stud
// in 3D (three.js), turning gently with the pointer and scroll. With no WebGL or with reduced motion, the same
// frame is drawn as a still line drawing.
import { e, money, tel, ICON, allItems, hoursTable, mapsUrl, socialLinks, head, header, requestForm, footer, contactCol, jsonLd, runtime, paras, a, LIB } from '../core.js?v=2';

export const meta = { label: 'Contractors', blurb: 'Estimate-first: 3D frame hero, projects, credentials, process, service areas.' };

export const looks = {
  blueprint: { label: 'Blueprint', note: 'Navy drawing board, safety orange', bg: '#eef2f5', surface: '#ffffff', ink: '#102a43', muted: '#4a5f73', line: 'rgba(16,42,67,.13)', accent: '#c2410c', onAccent: '#ffffff', deep: '#102a43', deepInk: '#e8f0f7', draw: '#9cc3e6', display: '"Barlow Condensed",system-ui,sans-serif', body: '"Barlow",system-ui,sans-serif', dw: 600, fonts: 'family=Barlow+Condensed:wght@600;700&family=Barlow:wght@400;500;600' },
  site: { label: 'Job site', note: 'Concrete, black, hazard yellow', bg: '#f1efea', surface: '#faf9f6', ink: '#1d1d1b', muted: '#5c5a55', line: 'rgba(29,29,27,.13)', accent: '#f2b705', onAccent: '#1d1d1b', deep: '#1d1d1b', deepInk: '#f1efea', draw: '#f2b705', display: '"Saira Condensed",system-ui,sans-serif', body: '"Public Sans",system-ui,sans-serif', dw: 700, fonts: 'family=Saira+Condensed:wght@600;700&family=Public+Sans:wght@400;500;600' },
  timber: { label: 'Timber', note: 'Warm wood, forest green', bg: '#efe9df', surface: '#f8f4ee', ink: '#2b2622', muted: '#625a52', line: 'rgba(43,38,34,.13)', accent: '#3d6b4f', onAccent: '#ffffff', deep: '#2b2622', deepInk: '#efe9df', draw: '#d9c7a6', display: '"Zilla Slab",Georgia,serif', body: '"Public Sans",system-ui,sans-serif', dw: 600, fonts: 'family=Zilla+Slab:wght@600;700&family=Public+Sans:wght@400;500;600' },
};

// The same frame feeds the 3D scene and the still drawing: segments [x1,y1,z1,x2,y2,z2], bottom to top.
function frame() {
  const W = 8, D = 6, H = 3, R = 2.1, S = 0.8, out = [];
  const seg = (a, b) => out.push([...a, ...b]);
  for (let x = -W / 2; x <= W / 2 + 1e-6; x += S) seg([x, 0, -D / 2], [x, 0, D / 2]);
  seg([-W / 2, 0, -D / 2], [W / 2, 0, -D / 2]); seg([-W / 2, 0, D / 2], [W / 2, 0, D / 2]);
  for (let x = -W / 2; x <= W / 2 + 1e-6; x += S) { if (Math.abs(x - 0.4) < 0.5 || Math.abs(x + 0.4) < 0.5) { seg([x, 2.1, D / 2], [x, H, D / 2]); } else seg([x, 0, D / 2], [x, H, D / 2]); seg([x, 0, -D / 2], [x, H, -D / 2]); }
  seg([-0.8, 2.1, D / 2], [0.8, 2.1, D / 2]); seg([-0.8, 0, D / 2], [-0.8, 2.1, D / 2]); seg([0.8, 0, D / 2], [0.8, 2.1, D / 2]);
  for (let z = -D / 2; z <= D / 2 + 1e-6; z += S) { seg([-W / 2, 0, z], [-W / 2, H, z]); seg([W / 2, 0, z], [W / 2, H, z]); }
  seg([-W / 2, H, -D / 2], [W / 2, H, -D / 2]); seg([-W / 2, H, D / 2], [W / 2, H, D / 2]); seg([-W / 2, H, -D / 2], [-W / 2, H, D / 2]); seg([W / 2, H, -D / 2], [W / 2, H, D / 2]);
  for (let z = -D / 2 + S; z < D / 2 - 1e-6; z += S) { const y = H + R * (1 - Math.abs(z) / (D / 2)); seg([-W / 2, H, z], [-W / 2, y, z]); seg([W / 2, H, z], [W / 2, y, z]); }
  for (let x = -W / 2; x <= W / 2 + 1e-6; x += S) { seg([x, H, -D / 2], [x, H + R, 0]); seg([x, H, D / 2], [x, H + R, 0]); }
  seg([-W / 2, H + R, 0], [W / 2, H + R, 0]);
  return out;
}

function stillSvg(color) {
  // simple isometric projection of the frame
  const P = (x, y, z) => [(x - z) * Math.cos(Math.PI / 6) * 26 + 230, (x + z) * Math.sin(Math.PI / 6) * 26 - y * 30 + 250];
  const lines = frame().map(([x1, y1, z1, x2, y2, z2]) => { const [a1, b1] = P(x1, y1, z1), [a2, b2] = P(x2, y2, z2); return `<line x1="${a1.toFixed(1)}" y1="${b1.toFixed(1)}" x2="${a2.toFixed(1)}" y2="${b2.toFixed(1)}"/>`; }).join('');
  return `<svg class="still" viewBox="0 0 460 420" aria-hidden="true"><g stroke="${color}" stroke-width="1.1" stroke-linecap="round" fill="none" opacity=".9">${lines}</g></svg>`;
}

function css(L) {
  return `:root{--bg:${L.bg};--sf:${L.surface};--ink:${L.ink};--mu:${L.muted};--ln:${L.line};--ac:${L.accent};--on:${L.onAccent};--dp:${L.deep};--di:${L.deepInk};--dr:${L.draw};--fd:${L.display};--fb:${L.body};--dw:${L.dw};--e:cubic-bezier(.22,1,.36,1)}
body{background:var(--bg);color:var(--ink);font:17px/1.6 var(--fb)}
::selection{background:var(--ac);color:var(--on)}:focus-visible{outline:2px solid var(--ac);outline-offset:3px;border-radius:2px}
.w{width:min(1240px,100% - 44px);margin:0 auto}
.d{font-family:var(--fd);font-weight:var(--dw);letter-spacing:-.01em;line-height:.98}
.top{position:sticky;top:0;z-index:50;background:var(--bg);border-bottom:1px solid var(--ln)}
.hdr{display:flex;align-items:center;gap:26px;height:70px}.brand{font-family:var(--fd);font-weight:var(--dw);font-size:1.5rem;text-decoration:none;margin-right:auto}
.nav{display:flex;gap:24px}.nav a{text-decoration:none;color:var(--mu);font-weight:500}.nav a:hover{color:var(--ink)}
.tel-top{display:inline-flex;gap:8px;align-items:center;text-decoration:none;font-weight:600}.tel-top svg{width:18px;height:18px;color:var(--ac)}
.cta-top{display:inline-flex;align-items:center;min-height:44px;padding:0 20px;border-radius:4px;background:var(--ac);color:var(--on);text-decoration:none;font-weight:600;transition:transform .15s}.cta-top:active{transform:scale(.97)}
.sheet{background:var(--bg)}.sheet .x{background:var(--ink);color:var(--bg)}.sheet nav a{font-family:var(--fd);font-weight:var(--dw);font-size:2.4rem;border-bottom:1px solid var(--ln)}.sheet-cta{margin-top:auto;justify-content:center;min-height:54px}
.bar{background:var(--ac);color:var(--on);text-align:center;font-weight:500;font-size:.92rem;padding:9px 16px}
.hero{background:var(--dp);color:var(--di);background-image:linear-gradient(color-mix(in srgb,var(--dr) 10%,transparent) 1px,transparent 1px),linear-gradient(90deg,color-mix(in srgb,var(--dr) 10%,transparent) 1px,transparent 1px);background-size:48px 48px;background-position:-1px -1px}
.hero .w{display:grid;grid-template-columns:1fr 1.05fr;gap:clamp(24px,5vw,70px);align-items:center;min-height:min(84svh,780px);padding:clamp(40px,6vw,80px) 0}
.hero h1{font-size:clamp(3rem,7vw,6.4rem);max-width:12ch}.hero .sub{font-size:1.15rem;opacity:.82;max-width:44ch;margin-top:20px}
.acts{display:flex;gap:12px;flex-wrap:wrap;margin-top:30px}
.b1,.b2{display:inline-flex;align-items:center;gap:10px;min-height:54px;padding:0 24px;border-radius:4px;text-decoration:none;font-weight:600;transition:transform .15s}.b1:active,.b2:active{transform:scale(.97)}
.b1{background:var(--ac);color:var(--on)}.b2{border:1.5px solid color-mix(in srgb,var(--di) 40%,transparent);color:var(--di)}.b2:hover{border-color:var(--di)}.b2 svg{width:18px;height:18px}
.stage{position:relative;aspect-ratio:1.1;width:100%}.stage canvas,.stage .still{position:absolute;inset:0;width:100%;height:100%}.stage canvas{opacity:0;transition:opacity .6s}.stage.live canvas{opacity:1}.stage.live .still{opacity:0}
.creds{border-bottom:1px solid var(--ln)}.creds .w{display:flex;flex-wrap:wrap;gap:12px 36px;padding:20px 0;font-weight:600}.creds span{display:inline-flex;gap:10px;align-items:center}.creds svg{width:22px;height:22px;color:var(--ac)}
section.s{padding:clamp(72px,10vw,120px) 0}.h2{font-size:clamp(2.4rem,5vw,4.4rem);max-width:16ch}
.sh{display:flex;justify-content:space-between;align-items:end;gap:24px;flex-wrap:wrap;margin-bottom:clamp(28px,4vw,48px)}.sh p{color:var(--mu);max-width:44ch}
.spec{border-top:2px solid var(--ink)}.sp{display:grid;grid-template-columns:minmax(180px,.9fr) 1.6fr auto auto;gap:10px 28px;padding:20px 0;border-bottom:1px solid var(--ln);align-items:baseline}
.sp b{font-family:var(--fd);font-weight:var(--dw);font-size:1.55rem;line-height:1.1}.sp p{color:var(--mu)}.sp .pr{font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}.sp .pr small{font-weight:400;color:var(--mu);margin-right:4px}
.sp a{color:var(--ink);font-weight:600;text-underline-offset:4px;white-space:nowrap}
.sec{font-family:var(--fd);font-weight:var(--dw);font-size:1.1rem;color:var(--mu);padding:26px 0 6px}
.ba{position:relative;aspect-ratio:16/9;max-height:80svh;overflow:hidden;user-select:none;touch-action:pan-y;border-radius:4px}
.ba img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.ba .after{clip-path:inset(0 0 0 var(--x,50%))}
.ba .line{position:absolute;top:0;bottom:0;left:var(--x,50%);width:3px;margin-left:-1.5px;background:var(--ac);pointer-events:none}
.ba .knob{position:absolute;top:50%;left:var(--x,50%);translate:-50% -50%;width:50px;height:50px;border-radius:4px;background:var(--ac);color:var(--on);display:grid;place-items:center;pointer-events:none}.ba .knob svg{width:24px;height:24px}
.ba input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:ew-resize;margin:0}.ba .tag{position:absolute;bottom:14px;padding:6px 12px;background:rgba(0,0,0,.6);color:#fff;font-size:.85rem;font-weight:600}.ba .tag.l{left:14px}.ba .tag.r{right:14px}
.proj{display:grid;grid-template-columns:repeat(12,1fr);gap:12px}.proj div{overflow:hidden;border-radius:4px;background:var(--sf)}.proj img{width:100%;height:100%;object-fit:cover;transition:transform 1s var(--e)}.proj div:hover img{transform:scale(1.03)}
.proj div:nth-child(5n+1){grid-column:span 8;aspect-ratio:16/10}.proj div:nth-child(5n+2){grid-column:span 4;aspect-ratio:auto}.proj div:nth-child(5n+3),.proj div:nth-child(5n+4),.proj div:nth-child(5n+5){grid-column:span 4;aspect-ratio:4/3}
.steps{list-style:none;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));border-top:2px solid var(--ink);counter-reset:s}
.steps li{counter-increment:s;padding:22px 24px 26px 0;border-right:1px solid var(--ln)}.steps li:last-child{border-right:0}.steps li+li{padding-left:24px}
.steps li::before{content:counter(s,decimal-leading-zero);display:block;font-family:var(--fd);font-weight:var(--dw);font-size:2.6rem;color:var(--ac);line-height:1;margin-bottom:14px}
.steps b{display:block;font-weight:600;font-size:1.1rem;margin-bottom:6px}.steps p{color:var(--mu)}
.areas{columns:3 200px;column-gap:28px}.areas span{display:block;padding:10px 0;border-bottom:1px solid var(--ln);break-inside:avoid;font-weight:500}
.about{display:grid;grid-template-columns:.8fr 1.2fr;gap:clamp(30px,6vw,90px)}.about p{color:var(--mu);font-size:1.1rem}.about p+p{margin-top:14px}
.est{display:grid;grid-template-columns:.8fr 1.2fr;gap:clamp(28px,5vw,72px);background:var(--sf);border:1px solid var(--ln);border-radius:6px;padding:clamp(26px,5vw,60px)}
.est .intro p{color:var(--mu);margin-top:14px}.est .call{margin-top:24px;padding-top:20px;border-top:1px solid var(--ln)}.est .call a{font-family:var(--fd);font-weight:var(--dw);font-size:2rem;text-decoration:none}
form.req{display:grid;gap:14px}form.req label span{font-size:.9rem;font-weight:600}form.req small{font-weight:400;color:var(--mu)}
form.req input,form.req select,form.req textarea{padding:12px 14px;border-radius:4px;border:1.5px solid var(--ln);background:var(--bg)}form.req input:focus,form.req select:focus,form.req textarea:focus{outline:2px solid var(--ac);outline-offset:0;border-color:transparent}
form.req [aria-invalid=true]{border-color:#c0392b}.send{display:flex;gap:16px;align-items:center;flex-wrap:wrap}
.btn-main{min-height:54px;padding:0 26px;border:0;border-radius:4px;background:var(--ac);color:var(--on);font-weight:600;transition:transform .15s}.btn-main:active{transform:scale(.97)}.note{color:var(--mu);font-size:.9rem}
.faq{max-width:860px}.faq details{border-bottom:1px solid var(--ln)}.faq summary{cursor:pointer;list-style:none;display:flex;justify-content:space-between;gap:16px;padding:20px 0;font-weight:600;font-size:1.08rem}.faq summary::-webkit-details-marker{display:none}
.faq summary::after{content:"+";color:var(--ac);font-size:1.5rem;line-height:1}.faq details[open] summary::after{content:"\\2212"}.faq details p{padding:0 0 20px;color:var(--mu)}
.ft{background:var(--dp);color:var(--di);padding:clamp(56px,8vw,96px) 0 28px}.ft-grid{display:grid;grid-template-columns:1.4fr 1fr 1fr 1fr;gap:32px}.ft .brand{font-size:2.2rem}
.ft p{color:color-mix(in srgb,var(--di) 72%,transparent);margin-top:6px}.ft a{text-decoration:none}.ft a:hover{color:var(--di)}.ft-h{color:var(--di)!important;font-weight:600}
.ft-base{grid-column:1/-1;display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;border-top:1px solid color-mix(in srgb,var(--di) 16%,transparent);margin-top:40px;padding-top:20px;font-size:.86rem;color:color-mix(in srgb,var(--di) 62%,transparent)}
@media(max-width:960px){.nav,.tel-top,.cta-top:not(.sheet-cta){display:none}.burger{display:inline-flex}.hero .w,.about,.est{grid-template-columns:1fr}.hero .w{min-height:0}.stage{max-width:520px;margin:0 auto}
.sp{grid-template-columns:1fr auto}.sp p{grid-column:1/-1}.sp a{grid-column:1}.proj div{grid-column:span 6!important;aspect-ratio:4/3!important}.proj div:first-child{grid-column:1/-1!important}.steps li{border-right:0;padding-left:0!important;border-bottom:1px solid var(--ln)}.ft-grid{grid-template-columns:1fr 1fr}}
@media(max-width:600px){.ft-grid{grid-template-columns:1fr}}`;
}

export function render(d, L) {
  const services = allItems(d);
  const ba = d.beforeAfter && d.photos.length >= 2 ? { before: d.photos[0], after: d.photos[1] } : null;
  const projPics = d.photos.slice(ba ? 2 : 0, ba ? 12 : 10);
  const primary = { href: '#estimate', label: d.hero.cta || 'Request an estimate' };
  const nav = [['Services', '#services'], ...(ba || projPics.length ? [['Projects', '#projects']] : []), ...(d.process.length >= 2 ? [['How we work', '#process']] : []), ...(d.areas.length ? [['Areas', '#areas']] : []), ['Estimate', '#estimate']];
  const title = d.seo?.title || `${d.name}${d.city ? ', ' + d.city : ''}`;
  const desc = d.seo?.description || d.hero.sub || '';
  const isTrade = /plumb|electric|hvac|roof|paint|landscap|handyman|drywall|floor/i.test(`${d.cuisine} ${d.name}`);
  const type = /plumb/i.test(d.cuisine) ? 'Plumber' : /electric/i.test(d.cuisine) ? 'Electrician' : /roof/i.test(d.cuisine) ? 'RoofingContractor' : /paint/i.test(d.cuisine) ? 'HousePainter' : /hvac|heating|cooling/i.test(d.cuisine) ? 'HVACBusiness' : 'GeneralContractor';
  const ld = jsonLd(d, type, { makesOffer: services.slice(0, 30).map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.name } })) });

  const heroHtml = `<section class="hero"><div class="w">
  <div>
    <h1 class="d">${e(d.hero.title || d.name)}</h1>
    ${d.hero.sub ? `<p class="sub">${e(d.hero.sub)}</p>` : ''}
    <div class="acts"><a class="b1" href="#estimate">${e(primary.label)}</a>${d.phone ? `<a class="b2" href="tel:${e(tel(d.phone))}">${ICON.phone}${e(d.phone)}</a>` : ''}</div>
  </div>
  <div class="stage" id="stage" aria-hidden="true">${stillSvg(L.draw)}<canvas id="frame"></canvas></div>
</div></section>`;

  const creds = d.credentials.length ? `<div class="creds"><div class="w">${d.credentials.map((c) => `<span>${ICON.shield}${e(c)}</span>`).join('')}</div></div>` : '';

  const spec = services.length ? `<section class="s" id="services"><div class="w">
  <div class="sh" data-rv><h2 class="d h2">${e(d.menuTitle || (isTrade ? 'What we do' : 'Services'))}</h2>${d.menuNote ? `<p>${e(d.menuNote)}</p>` : ''}</div>
  <div class="spec" data-rv>${d.menu.map((s) => `${d.menu.length > 1 ? `<div class="sec">${e(s.section)}</div>` : ''}${s.items.map((i) => `<div class="sp"><b>${e(i.name)}</b><p>${e(i.desc || '')}</p><span class="pr">${money(i.price) ? `<small>from</small>${money(i.price)}` : ''}</span><a href="#estimate" data-pick="${e(i.name)}" data-field="project">Ask about this</a></div>`).join('')}`).join('')}</div>
</div></section>` : '';

  const projects = ba || projPics.length ? `<section class="s" id="projects" style="padding-top:0"><div class="w">
  <div class="sh" data-rv><h2 class="d h2">${e(d.workTitle || 'Recent projects')}</h2>${ba ? '<p>Drag the handle to see the before and after.</p>' : ''}</div>
  ${ba ? `<div class="ba" data-rv style="--x:50%"><img src="${e(ba.before)}" alt="Before" loading="lazy"><img class="after" src="${e(ba.after)}" alt="After" loading="lazy"><span class="line"></span><span class="knob" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="m9 7-5 5 5 5M15 7l5 5-5 5"/></svg></span><span class="tag l">Before</span><span class="tag r">After</span><input type="range" min="0" max="100" value="50" aria-label="Compare before and after"></div>` : ''}
  ${projPics.length ? `<div class="proj"${ba ? ' style="margin-top:12px"' : ''}>${projPics.map((u) => `<div data-rv><img src="${e(u)}" alt="" loading="lazy" decoding="async"></div>`).join('')}</div>` : ''}
</div></section>` : '';

  const process = d.process.length >= 2 ? `<section class="s" id="process" style="padding-top:0"><div class="w"><div class="sh" data-rv><h2 class="d h2">${e(d.processTitle || 'How a job runs')}</h2></div>
  <ol class="steps" data-rv>${d.process.map((p) => `<li><b>${e(p.title)}</b>${p.body ? `<p>${e(p.body)}</p>` : ''}</li>`).join('')}</ol></div></section>` : '';

  const areas = d.areas.length ? `<section class="s" id="areas" style="padding-top:0"><div class="w"><div class="sh" data-rv><h2 class="d h2">${e(d.areasTitle || 'Where we work')}</h2></div><div class="areas" data-rv>${d.areas.map((x) => `<span>${e(x)}</span>`).join('')}</div></div></section>` : '';
  const about = d.about?.body ? `<section class="s" style="padding-top:0"><div class="w about"><h2 class="d h2" data-rv>${e(d.about.title || 'About us')}</h2><div data-rv>${paras(d.about.body)}</div></div></section>` : '';

  const bk = d.bookingForm ?? {};
  const est = `<section class="s" id="estimate" style="padding-top:0"><div class="w"><div class="est" data-rv>
  <div class="intro"><h2 class="d h2" style="font-size:clamp(2.2rem,4vw,3.6rem)">${e(bk.title || 'Tell us about the job')}</h2><p>${e(bk.body || 'A few details and a way to reach you. Photos help: you can send them when we reply.')}</p>
    ${d.phone ? `<div class="call"><p class="note" style="margin-bottom:4px">Rather talk it through?</p><a href="tel:${e(tel(d.phone))}">${e(d.phone)}</a></div>` : ''}</div>
  ${requestForm(d, { id: 'req', subject: `Estimate request for ${d.name}`, button: 'Send estimate request', fields: [
    { name: 'project', label: 'Type of project', type: 'select', options: [...services.map((s) => s.name), 'Something else'].filter((v, i, x) => x.indexOf(v) === i), required: true, full: true },
    { name: 'budget', label: 'Budget', type: 'select', options: ['Not sure yet', 'Under $5,000', '$5,000 to $15,000', '$15,000 to $50,000', 'Over $50,000'] },
    { name: 'when', label: 'Timing', type: 'select', options: ['As soon as possible', 'In 1 to 3 months', 'In 3 to 6 months', 'Just planning'] },
    { name: 'where', label: 'Address or area', required: true, auto: 'street-address' }, { name: 'name', label: 'Your name', required: true, auto: 'name' },
    { name: 'phone', label: 'Phone', type: 'tel', required: true, auto: 'tel' }, { name: 'email', label: 'Email', type: 'email', auto: 'email' },
    { name: 'msg', label: 'What needs doing', type: 'textarea', full: true, required: true, placeholder: 'Rooms, sizes, what is there now, what you want' }] })}
</div></div></section>`;

  const faq = d.faq.length ? `<section class="s" style="padding-top:0"><div class="w faq"><h2 class="d h2" style="margin-bottom:12px" data-rv>Questions</h2>${d.faq.map((q) => `<details data-rv><summary>${e(q.q)}</summary><p>${e(q.a)}</p></details>`).join('')}</div></section>` : '';
  const foot = footer(d, { tagline: d.tagline, cols: [contactCol(d), { title: 'Areas', items: d.areas.slice(0, 6).map(e) }, { title: 'Follow', items: socialLinks(d).map(([l, h]) => a(h, e(l))) }] });

  const three = `<script type="module">
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){(async function(){try{
const THREE=await import('${LIB.three}');const stage=document.getElementById('stage'),cv=document.getElementById('frame');
const r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});r.setPixelRatio(Math.min(devicePixelRatio,2));
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(32,1,.1,100);cam.position.set(14.5,10.5,17);cam.lookAt(0,2.2,0);
const ${frame.toString().replace(/^function frame/, 'frame = function')};const segs=frame();const pos=new Float32Array(segs.length*6);segs.forEach(function(s,i){pos.set(s,i*6)});
const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setDrawRange(0,0);
const mat=new THREE.LineBasicMaterial({color:'${L.draw}',transparent:true,opacity:.95});const grp=new THREE.Group();grp.add(new THREE.LineSegments(geo,mat));
const grid=new THREE.GridHelper(16,20,'${L.draw}','${L.draw}');grid.material.transparent=true;grid.material.opacity=.14;grp.add(grid);sc.add(grp);
function size(){const w=stage.clientWidth,h=stage.clientHeight;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}size();new ResizeObserver(function(){size();draw()}).observe(stage);
let built=0,t0=performance.now(),tx=0,cx=0,scrollR=0,raf=0;const total=segs.length*2;
function draw(){r.render(sc,cam)}
function tick(now){raf=0;if(!stage.classList.contains('live'))stage.classList.add('live');built=Math.min(total,Math.floor(((now-t0)/2600)*total));geo.setDrawRange(0,built);cx+=(tx+scrollR-cx)*.08;grp.rotation.y=-.35+cx;draw();if(built<total||Math.abs(tx+scrollR-cx)>.001)raf=requestAnimationFrame(tick)}
raf=requestAnimationFrame(tick);setTimeout(function(){if(built<total)stage.classList.remove('live')},4500);
addEventListener('pointermove',function(ev){tx=(ev.clientX/innerWidth-.5)*.5;if(!raf)raf=requestAnimationFrame(tick)},{passive:true});
addEventListener('scroll',function(){scrollR=Math.min(1,scrollY/innerHeight)*.6;if(!raf)raf=requestAnimationFrame(tick)},{passive:true});
}catch(err){document.getElementById('stage').classList.remove('live')}})()}
</script>`;
  const motion = `g.from('.hero h1,.hero .sub,.hero .acts',{autoAlpha:0,y:18,duration:.9,ease:'expo.out',stagger:.08});`;
  const baJs = `[].forEach.call(document.querySelectorAll('.ba'),function(b){var r=b.querySelector('input');function s(){b.style.setProperty('--x',r.value+'%')}r.addEventListener('input',s);s()});`;

  return `${head({ d, title, desc, image: d.photos[0] || '', theme: L.deep, fonts: L.fonts, css: css(L), ld })}
<body>
${d.announcement ? `<div class="bar">${e(d.announcement)}</div>` : ''}
${header(d, nav, primary).replace('<a class="cta-top"', d.phone ? `<a class="tel-top" href="tel:${e(tel(d.phone))}">${ICON.phone}${e(d.phone)}</a><a class="cta-top"` : '<a class="cta-top"')}
<main id="main">
${heroHtml}
${creds}
${spec}
${projects}
${process}
${areas}
${about}
${est}
${faq}
</main>
${foot}
${three}
${runtime(d, { motion, extra: baJs, libs: ['gsap', 'st'] })}
</body>
</html>`;
}
