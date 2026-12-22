// Counsellors, therapists and coaches: the site should feel like a calm room (UI/UX Pro Max mental health rules:
// calming palette, privacy first, crisis resources, no motion overload; "if meditation, add a breathing
// animation"). Signature moment: a slow breathing guide in the hero, drawn in hairlines, that says "Breathe in /
// Breathe out" in time with it. Nothing else moves. Privacy notes sit on the contact form and the 9-8-8 crisis
// line is always on the page.
import { e, money, tel, ICON, allItems, hoursTable, mapEmbed, mapsUrl, head, header, requestForm, footer, contactCol, jsonLd, runtime, paras, a } from '../core.js?v=3';

export const meta = { label: 'Counsellors', blurb: 'Calm and private: who you help, approach, fees, free consult, crisis line.' };

export const looks = {
  linen: { label: 'Linen', note: 'Warm grey, sage, book serif', bg: '#f2efe9', surface: '#faf8f4', ink: '#2b3539', muted: '#5d686c', line: 'rgba(43,53,57,.12)', accent: '#4f7262', onAccent: '#ffffff', deep: '#2b3539', deepInk: '#f2efe9', display: '"Newsreader",Georgia,serif', body: '"Public Sans",system-ui,sans-serif', dw: 400, fonts: 'family=Newsreader:opsz,wght@6..72,400;6..72,500&family=Public+Sans:wght@400;500;600' },
  dusk: { label: 'Dusk', note: 'Lavender grey, deep ink', bg: '#eeecf3', surface: '#f8f7fb', ink: '#24223a', muted: '#5b5873', line: 'rgba(36,34,58,.12)', accent: '#5f5596', onAccent: '#ffffff', deep: '#24223a', deepInk: '#eeecf3', display: '"Literata",Georgia,serif', body: '"Karla",system-ui,sans-serif', dw: 400, fonts: 'family=Literata:opsz,wght@7..72,400;7..72,500&family=Karla:wght@400;500;600' },
  shore: { label: 'Shore', note: 'Sea glass and deep teal', bg: '#e8f0ef', surface: '#f5f9f8', ink: '#16353a', muted: '#4b6467', line: 'rgba(22,53,58,.13)', accent: '#2f6f69', onAccent: '#ffffff', deep: '#16353a', deepInk: '#e8f0ef', display: '"Spectral",Georgia,serif', body: '"Mulish",system-ui,sans-serif', dw: 400, fonts: 'family=Spectral:wght@400;500&family=Mulish:wght@400;500;600' },
};

function css(L) {
  return `:root{--bg:${L.bg};--sf:${L.surface};--ink:${L.ink};--mu:${L.muted};--ln:${L.line};--ac:${L.accent};--on:${L.onAccent};--dp:${L.deep};--di:${L.deepInk};--fd:${L.display};--fb:${L.body};--dw:${L.dw};--e:cubic-bezier(.33,1,.68,1)}
body{background:var(--bg);color:var(--ink);font:18px/1.7 var(--fb)}
::selection{background:color-mix(in srgb,var(--ac) 25%,transparent)}:focus-visible{outline:2px solid var(--ac);outline-offset:3px;border-radius:4px}
.w{width:min(1120px,100% - 48px);margin:0 auto}
.d{font-family:var(--fd);font-weight:var(--dw);letter-spacing:-.012em;line-height:1.12}
.top{background:var(--bg);border-bottom:1px solid var(--ln)}
.hdr{display:flex;align-items:center;gap:28px;height:76px}.brand{font-family:var(--fd);font-size:1.4rem;text-decoration:none;margin-right:auto}
.nav{display:flex;gap:26px}.nav a{text-decoration:none;color:var(--mu);font-size:.98rem}.nav a:hover{color:var(--ink);text-decoration:underline;text-underline-offset:6px}
.cta-top{display:inline-flex;align-items:center;min-height:44px;padding:0 20px;border-radius:10px;border:1px solid var(--ac);color:var(--ac);text-decoration:none;font-weight:500;font-size:.95rem;transition:background .2s,color .2s}.cta-top:hover{background:var(--ac);color:var(--on)}
.sheet{background:var(--bg)}.sheet .x{background:var(--ink);color:var(--bg)}.sheet nav a{font-family:var(--fd);font-size:2rem;border-bottom:1px solid var(--ln)}.sheet-cta{margin-top:auto;justify-content:center;min-height:54px;background:var(--ac);color:var(--on)}
.bar{background:var(--sf);border-bottom:1px solid var(--ln);text-align:center;font-size:.95rem;padding:10px 16px}
.hero{padding:clamp(56px,9vw,120px) 0 clamp(56px,8vw,110px)}.hero .w{display:grid;grid-template-columns:1.15fr .85fr;gap:clamp(36px,6vw,90px);align-items:center}
.hero h1{font-size:clamp(2.6rem,5.4vw,4.6rem);max-width:18ch}.hero .sub{font-size:1.2rem;color:var(--mu);max-width:48ch;margin-top:24px}
.acts{display:flex;gap:18px;flex-wrap:wrap;align-items:center;margin-top:34px}
.b1{display:inline-flex;align-items:center;min-height:56px;padding:0 26px;border-radius:12px;background:var(--ac);color:var(--on);text-decoration:none;font-weight:500;transition:transform .2s var(--e)}.b1:active{transform:scale(.98)}
.b2{color:var(--ink);text-underline-offset:6px}
.formats{margin-top:30px;color:var(--mu);display:grid;gap:4px;font-size:1rem}
.breath{position:relative;aspect-ratio:1;width:min(100%,420px);justify-self:center;display:grid;place-items:center}
.breath svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.breath circle{fill:none;stroke:var(--ac);stroke-width:1}.breath .core{fill:color-mix(in srgb,var(--ac) 10%,transparent);stroke:none}
.breath .say{position:relative;font-family:var(--fd);font-size:1.35rem;color:var(--ac);min-height:1.5em;text-align:center}
.breath .hint{position:absolute;bottom:-6px;left:0;right:0;text-align:center;color:var(--mu);font-size:.88rem}
section.s{padding:clamp(64px,9vw,120px) 0}.h2{font-size:clamp(2rem,3.8vw,3rem);max-width:22ch}
.split{display:grid;grid-template-columns:.8fr 1.2fr;gap:clamp(30px,6vw,90px);align-items:start}
.lead p{font-size:1.15rem;color:var(--mu)}.lead p+p{margin-top:16px}
.help{list-style:none;display:grid;grid-template-columns:1fr 1fr;column-gap:40px}.help li{padding:14px 0;border-bottom:1px solid var(--ln);display:flex;gap:12px;align-items:baseline}
.help li::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--ac);flex:none;transform:translateY(-2px)}
.quote{font-family:var(--fd);font-size:clamp(1.6rem,3vw,2.3rem);line-height:1.3;max-width:28ch}
.fees{border-top:1px solid var(--ln)}.fee{display:grid;grid-template-columns:1fr auto auto;gap:6px 28px;padding:22px 0;border-bottom:1px solid var(--ln);align-items:baseline}
.fee b{font-weight:500;font-size:1.1rem}.fee .dur{color:var(--mu)}.fee .pr{font-variant-numeric:tabular-nums;font-weight:500}.fee p{grid-column:1/-1;color:var(--mu);font-size:.98rem}
.fnote{margin-top:20px;color:var(--mu)}
.creds{display:flex;flex-wrap:wrap;gap:10px;margin-top:22px}.creds span{padding:8px 14px;border:1px solid var(--ln);border-radius:10px;font-size:.95rem}
.steps{list-style:none;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:clamp(20px,3vw,40px);counter-reset:s}
.steps li{counter-increment:s;border-top:1px solid var(--ink);padding-top:18px}.steps li::before{content:counter(s);display:block;font-family:var(--fd);font-size:2.2rem;color:var(--ac);line-height:1;margin-bottom:12px}
.steps b{display:block;font-weight:500;font-size:1.1rem;margin-bottom:6px}.steps p{color:var(--mu)}
.reach{display:grid;grid-template-columns:.85fr 1.15fr;gap:clamp(30px,5vw,72px)}
.reach .intro p{color:var(--mu);margin-top:14px}
.crisis{margin-top:28px;padding:20px 22px;border-radius:14px;background:var(--sf);border:1px solid var(--ln);font-size:.98rem}
.crisis b{display:block;font-weight:600;margin-bottom:4px}.crisis a{font-weight:600;color:var(--ink)}
form.req{display:grid;gap:16px}form.req label span{font-size:.92rem;font-weight:500}form.req small{font-weight:400;color:var(--mu)}
form.req input,form.req select,form.req textarea{padding:13px 16px;border-radius:12px;border:1px solid var(--ln);background:var(--sf)}form.req input:focus,form.req select:focus,form.req textarea:focus{outline:2px solid var(--ac);outline-offset:0;border-color:transparent}
form.req [aria-invalid=true]{border-color:#b3261e}.privacy{font-size:.92rem;color:var(--mu);display:flex;gap:10px}.send{display:flex;gap:16px;align-items:center;flex-wrap:wrap}
.btn-main{min-height:56px;padding:0 28px;border:0;border-radius:12px;background:var(--ac);color:var(--on);font-weight:500;transition:transform .2s var(--e)}.btn-main:active{transform:scale(.98)}.note{color:var(--mu);font-size:.92rem}
.where{display:grid;grid-template-columns:1fr 1fr;gap:clamp(28px,5vw,64px)}.where .addr{font-size:1.2rem;margin-bottom:14px}.hrs th,.hrs td{border-bottom:1px solid var(--ln)}.map{border-radius:14px;overflow:hidden;min-height:320px;border:1px solid var(--ln)}
.faq{max-width:800px}.faq details{border-bottom:1px solid var(--ln)}.faq summary{cursor:pointer;list-style:none;display:flex;justify-content:space-between;gap:16px;padding:22px 0;font-size:1.1rem}.faq summary::-webkit-details-marker{display:none}
.faq summary::after{content:"+";color:var(--ac);font-size:1.4rem;line-height:1}.faq details[open] summary::after{content:"\\2212"}.faq details p{padding:0 0 22px;color:var(--mu)}
.ft{background:var(--dp);color:var(--di);padding:clamp(56px,8vw,90px) 0 28px}.ft-grid{display:grid;grid-template-columns:1.6fr 1fr 1fr;gap:32px}.ft .brand{font-size:1.8rem}
.ft p{color:color-mix(in srgb,var(--di) 72%,transparent);margin-top:6px}.ft a{text-decoration:none}.ft a:hover{color:var(--di)}.ft-h{color:var(--di)!important;font-weight:500}
.ft-base{grid-column:1/-1;display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;border-top:1px solid color-mix(in srgb,var(--di) 16%,transparent);margin-top:40px;padding-top:20px;font-size:.88rem;color:color-mix(in srgb,var(--di) 62%,transparent)}
@media(max-width:960px){.nav,.cta-top:not(.sheet-cta){display:none}.burger{display:inline-flex}.hero .w,.split,.reach,.where{grid-template-columns:1fr}.breath{width:min(78%,340px)}.help{grid-template-columns:1fr}.ft-grid{grid-template-columns:1fr}}
@media(max-width:600px){.fee{grid-template-columns:1fr auto}.fee .dur{grid-column:1}}`;
}

export function render(d, L) {
  const sessions = allItems(d);
  const hasConsult = sessions.some((s) => /consult/i.test(s.name)) || /consult/i.test(`${d.hero.cta} ${d.firstStep?.title}`);
  const cta = d.hero.cta || (hasConsult ? 'Book a consultation' : 'Get in touch');
  const primary = { href: d.links.booking || '#reach', label: cta };
  const ext = (h) => /^https?:/.test(h);
  const nav = [...(d.helpWith.length ? [['Who I help', '#help']] : []), ...(d.approach?.body || d.about?.body ? [['Approach', '#approach']] : []), ['Sessions and fees', '#fees'], ['Contact', '#reach']];
  const title = d.seo?.title || `${d.name}${d.city ? ', ' + d.city : ''}`;
  const desc = d.seo?.description || d.hero.sub || '';
  const ld = jsonLd(d, 'ProfessionalService', { knowsAbout: d.helpWith.length ? d.helpWith : undefined });
  const steps = (d.steps ?? []).filter((s) => s?.title).slice(0, 4);
  const approach = d.approach?.body ? d.approach : d.about;

  const heroHtml = `<section class="hero"><div class="w">
  <div>
    <h1 class="d">${e(d.hero.title || d.name)}</h1>
    ${d.hero.sub ? `<p class="sub">${e(d.hero.sub)}</p>` : ''}
    <div class="acts"><a class="b1" href="${e(primary.href)}"${ext(primary.href) ? ' target="_blank" rel="noopener"' : ''}>${e(cta)}</a>${d.phone ? `<a class="b2" href="tel:${e(tel(d.phone))}">${e(d.phone)}</a>` : ''}</div>
    ${d.formats.length ? `<div class="formats">${d.formats.map((f) => `<span>${e(f)}</span>`).join('')}</div>` : ''}
  </div>
  <div class="breath" aria-hidden="true">
    <svg viewBox="0 0 400 400"><circle class="core" cx="200" cy="200" r="120"/><circle class="r1" cx="200" cy="200" r="120"/><circle class="r2" cx="200" cy="200" r="150" opacity=".55"/><circle class="r3" cx="200" cy="200" r="180" opacity=".28"/></svg>
    <span class="say" id="say"></span>
  </div>
</div></section>`;

  const help = d.helpWith.length ? `<section class="s" id="help" style="padding-top:0"><div class="w split">
  <h2 class="d h2">${e(d.helpTitle || 'Who I work with')}</h2>
  <ul class="help">${d.helpWith.map((h) => `<li>${e(h)}</li>`).join('')}</ul>
</div></section>` : '';

  const appr = approach?.body ? `<section class="s" id="approach" style="padding-top:0"><div class="w split">
  <h2 class="d h2">${e(approach.title || 'How I work')}</h2>
  <div class="lead">${paras(approach.body)}${d.credentials.length ? `<div class="creds">${d.credentials.map((c) => `<span>${e(c)}</span>`).join('')}</div>` : ''}</div>
</div></section>` : '';

  const fees = sessions.length ? `<section class="s" id="fees" style="padding-top:0"><div class="w split">
  <h2 class="d h2">${e(d.menuTitle || 'Sessions and fees')}</h2>
  <div><div class="fees">${sessions.map((s) => `<div class="fee"><b>${e(s.name)}</b><span class="dur">${e(s.duration || '')}</span><span class="pr">${money(s.price) || (/free/i.test(`${s.price} ${s.name}`) ? 'Free' : '')}</span>${s.desc ? `<p>${e(s.desc)}</p>` : ''}</div>`).join('')}</div>${d.feesNote ? `<p class="fnote">${e(d.feesNote)}</p>` : ''}</div>
</div></section>` : '';

  const stepsHtml = steps.length >= 2 ? `<section class="s" style="padding-top:0"><div class="w"><h2 class="d h2" style="margin-bottom:clamp(26px,4vw,44px)">${e(d.stepsTitle || 'How to start')}</h2>
  <ol class="steps">${steps.map((s) => `<li><b>${e(s.title)}</b>${s.body ? `<p>${e(s.body)}</p>` : ''}</li>`).join('')}</ol></div></section>` : '';

  const bk = d.bookingForm ?? {};
  const reach = `<section class="s" id="reach" style="padding-top:0"><div class="w reach">
  <div class="intro"><h2 class="d h2">${e(bk.title || 'Reach out')}</h2><p>${e(bk.body || 'Send a short message and a few times that suit you. You do not need to explain everything now.')}</p>
    <div class="crisis" role="note"><b>If you need help right now</b>In Canada, call or text <a href="tel:988">9-8-8</a> any time to reach the Suicide Crisis Helpline. In an emergency, call <a href="tel:911">911</a>. This practice is not a crisis service.</div></div>
  ${requestForm(d, { id: 'req', subject: `Enquiry for ${d.name}`, button: 'Send message', privacy: 'Please keep this message short and leave out private details. We can talk about them safely in session.', fields: [
    { name: 'name', label: 'Name', required: true, auto: 'name' }, { name: 'email', label: 'Email', type: 'email', required: true, auto: 'email' },
    { name: 'phone', label: 'Phone', type: 'tel', auto: 'tel' }, { name: 'format', label: 'Session type', type: 'select', options: [...(d.formats.length ? d.formats : ['In person', 'Online']), 'Not sure yet'] },
    ...(sessions.length > 1 ? [{ name: 'service', label: 'Interested in', type: 'select', options: [...sessions.map((s) => s.name), 'Not sure yet'], full: true }] : []),
    { name: 'msg', label: 'A few words about what brings you here', type: 'textarea', full: true },
    { name: 'times', label: 'Days and times that work for you', full: true, placeholder: 'Weekday evenings, Saturday mornings' }] })}
</div></section>`;

  const where = d.address || d.hours ? `<section class="s" style="padding-top:0"><div class="w where"><div>
  <h2 class="d h2" style="margin-bottom:16px">${e(d.visitTitle || 'Where we meet')}</h2>${d.address ? `<p class="addr">${a(mapsUrl(d), e(d.address))}</p>` : ''}${hoursTable(d)}</div>${mapEmbed(d) || '<div></div>'}</div></section>` : '';

  const faq = d.faq.length ? `<section class="s" style="padding-top:0"><div class="w faq"><h2 class="d h2" style="margin-bottom:12px">Questions people ask</h2>${d.faq.map((q) => `<details><summary>${e(q.q)}</summary><p>${e(q.a)}</p></details>`).join('')}</div></section>` : '';

  const foot = footer(d, { tagline: d.tagline, cols: [contactCol(d), { title: 'Support', items: [`${a('tel:988', 'Call or text 9-8-8')} for the Suicide Crisis Helpline`, `${a('tel:911', 'Call 911')} in an emergency`] }] });

  // Breathing: in 4s, out 6s. The words change with the rings.
  const motion = `var say=document.getElementById('say');if(say){var tl=g.timeline({repeat:-1});
tl.call(function(){say.textContent='Breathe in'}).to('.breath .core,.breath .r1',{attr:{r:150},duration:4,ease:'sine.inOut'}).to('.breath .r2',{attr:{r:172},duration:4,ease:'sine.inOut'},'<').to('.breath .r3',{attr:{r:192},duration:4,ease:'sine.inOut'},'<')
.call(function(){say.textContent='Breathe out'}).to('.breath .core,.breath .r1',{attr:{r:110},duration:6,ease:'sine.inOut'}).to('.breath .r2',{attr:{r:140},duration:6,ease:'sine.inOut'},'<').to('.breath .r3',{attr:{r:170},duration:6,ease:'sine.inOut'},'<');
document.addEventListener('visibilitychange',function(){document.hidden?tl.pause():tl.resume()})}`;

  return `${head({ d, title, desc, image: d.photos[0] || '', theme: L.bg, fonts: L.fonts, css: css(L), ld })}
<body>
${d.announcement ? `<div class="bar">${e(d.announcement)}</div>` : ''}
${header(d, nav, primary)}
<main id="main">
${heroHtml}
${help}
${appr}
${fees}
${stepsHtml}
${reach}
${where}
${faq}
</main>
${foot}
${runtime(d, { motion, libs: ['gsap'] })}
</body>
</html>`;
}
