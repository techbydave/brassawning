import { sb, api, ai, parseJSON, esc, header, toast, busy, upload, uid, ago, setupNote, ARROW, $, trashBtn, armed, removeFolder } from '../core.js?v=40';
import { renderSite, renderDash, normalise, INDUSTRIES, LOOKS, BRASS_PAGES } from '../site/kit.js?v=4';

// The AI writes words and picks one of the industry's looks. It never writes layout code and never invents facts.
// Each industry has its own template (layout, type, motion, signature moment) and its own content fields.
const IND = Object.fromEntries(INDUSTRIES.map((i) => [i.id, i]));
const SCHEMA_EXTRA = {
  restaurant: `"featured": ["up to 6 exact item names worth showing first; prefer items marked hasPhoto"],
 "offers": [ { "title": "", "body": "", "cta": "" } ] (0-3, only catering, groups, events, delivery or gift cards the facts mention),
 "bookingForm": { "title": "", "body": "" }, "visitTitle": "2-4 words"`,
  salon: `"team": [ { "name": "", "role": "" } ] (only people named in the facts, else []),
 "policy": "their booking or cancellation policy, only if given, else empty",
 "workTitle": "2-4 words for the gallery", "bookingForm": { "title": "", "body": "" }
 For each service item also return "duration" (like "45 min") only if given.`,
  counsellor: `"helpWith": ["short phrases: the concerns and people they work with, only from the facts"],
 "approach": { "title": "", "body": "2 short paragraphs separated by \\n, in first person if the practice is one person" },
 "credentials": ["only those given, like Registered Psychotherapist (CRPO)"],
 "formats": ["like In person in North York, Online across Ontario, only from the facts"],
 "feesNote": "insurance receipts, sliding scale or direct billing, only if given",
 "steps": [ { "title": "", "body": "" } ] (2-3 steps to start, like Send a message, Free 15-minute call, First session; a free consultation only if the facts offer one),
 "bookingForm": { "title": "", "body": "" }
 For each session item also return "duration" only if given. Warm, plain, never clinical promises or outcomes.`,
  cleaning: `"areas": ["neighbourhoods or cities they serve, only from the facts"],
 "included": ["what every clean includes, only from the facts"],
 "credentials": ["insured, bonded, eco products, background checks: only those given"],
 "workTitle": "2-4 words", "bookingForm": { "title": "", "body": "" }`,
  contractor: `"areas": ["cities or areas they serve, only from the facts"],
 "credentials": ["licences, WSIB, insurance amounts, warranties: only those given, written exactly"],
 "process": [ { "title": "", "body": "" } ] (only if the facts describe how a job runs, else []),
 "workTitle": "2-4 words", "bookingForm": { "title": "", "body": "" }`,
};
function contentSystem(industry) {
  const looks = LOOKS[industry];
  return `You write the content for a ${IND[industry].label.toLowerCase()} website that Brass Awning's design kit lays out. Return ONLY one JSON object, no markdown.

Schema:
{
 "look": one of ${Object.entries(looks).map(([k, l]) => `"${k}" (${l.note})`).join(', ')}: pick what suits this business and its look-and-feel notes,
 "tagline": "one short line for the footer",
 "hero": { "title": "5-10 words that say what they do and for whom; specific, not a slogan", "sub": "1-2 plain sentences naming real services or dishes and the area", "cta": "2-4 words for the main button" },
 "menu": [ { "section": "", "note": "", "items": [ { "name": "", "price": "number only", "desc": "", "tags": [] } ] } ],
 "menuTitle": "short heading for the menu, services or fees section",
 "about": { "title": "", "body": "2 short paragraphs separated by \\n" },
 "faq": [ { "q": "", "a": "" } ],
 "hours": [7 objects for Monday..Sunday: {"open":"HH:MM","close":"HH:MM"} or {"closed":true}] or null if no hours were given,
 "seo": { "title": "under 60 characters: name, what, area", "description": "under 155 characters" },
 ${SCHEMA_EXTRA[industry]}
}

Rules:
- Use ONLY facts given. Never invent years, awards, owners' names, staff, reviews, quotes, credentials, insurance, prices, ingredients, parking, delivery partners or guarantees. If you don't know something, leave it out or use an empty array.
- If a menu is marked "imported": return "menu": null (it is used as is). Otherwise build "menu" from the services text exactly: keep every item and price as written; a short desc only if the input describes it.
- "about.body": warm and specific but factual. If there is very little to go on, keep it to 2 sentences.
- "faq": 0-4, only questions whose answers are in the facts.
- Plain, confident, human voice. Canadian spelling. No exclamation marks. No hype words (elevate, seamless, unlock, nestled, tantalize, culinary journey, transform, world-class). No emoji.`;
}

// Fields that only some industries need. Each maps to words the AI turns into the schema above.
const EXTRA = {
  restaurant: [],
  salon: [{ id: 'team', label: 'Team (optional)', ph: 'Amélie, owner and colour\nJordan, curly hair', rows: 2 }, { id: 'policy', label: 'Booking or cancellation policy (optional)', ph: '24 hours notice to cancel', rows: 1 }, { id: 'booklink', label: 'Online booking link, if they use one (optional)', ph: 'https://www.fresha.com/… or Booksy, Square', rows: 1 }],
  counsellor: [{ id: 'help', label: 'Who they help', ph: 'Adults with anxiety, burnout, grief, life transitions, couples', rows: 2 }, { id: 'approach', label: 'Approach (optional)', ph: 'CBT and ACT, trauma-informed, warm and practical', rows: 2 }, { id: 'creds', label: 'Credentials (optional)', ph: 'Registered Psychotherapist (CRPO), MA Counselling Psychology', rows: 1 }, { id: 'formats', label: 'Session formats', ph: 'In person in North York, online across Ontario, evenings', rows: 1 }, { id: 'fees', label: 'Fees note (optional)', ph: 'Receipts for extended health plans, sliding scale spots', rows: 1 }],
  cleaning: [{ id: 'areas', label: 'Areas they serve', ph: 'Leslieville, Riverdale, The Beaches, East York', rows: 1 }, { id: 'included', label: 'What every clean includes (optional)', ph: 'Kitchen, bathrooms, floors, dusting, beds made', rows: 2 }, { id: 'creds', label: 'Trust (optional)', ph: 'Insured and bonded, eco-friendly products, background-checked team', rows: 1 }],
  contractor: [{ id: 'areas', label: 'Areas they serve', ph: 'Toronto, North York, Vaughan, Markham', rows: 1 }, { id: 'creds', label: 'Licences, insurance, warranty (optional)', ph: 'Licensed in Toronto, WSIB, $2M liability, 2-year warranty', rows: 1 }, { id: 'process', label: 'How a job runs (optional)', ph: 'Site visit, written quote in a week, one site lead, final walkthrough', rows: 2 }],
};
const COPY = {
  restaurant: { type: 'Ethiopian restaurant, dine-in and takeout', svc: 'Menu with prices', svcPh: 'Doro wat $18\nVeggie combo $16', links: 'Order and social links', linksPh: 'Uber Eats, DoorDash, Instagram… one per line', ba: false },
  salon: { type: 'Hair salon, colour and curly cuts', svc: 'Services with prices', svcPh: "Women's cut $85 (60 min)\nBalayage from $220 (3 hrs)", links: 'Social links', linksPh: 'Instagram, TikTok, Google… one per line', ba: true },
  counsellor: { type: 'Registered Psychotherapist', svc: 'Sessions and fees', svcPh: 'Free 15-minute consultation\nIndividual session 50 min $150', links: 'Links', linksPh: 'Psychology Today profile, Instagram… one per line', ba: false },
  cleaning: { type: 'Home and office cleaning', svc: 'Services with prices', svcPh: 'Regular clean from $120\nDeep clean from $260', links: 'Social links', linksPh: 'Instagram, Google, Facebook… one per line', ba: true },
  contractor: { type: 'General contractor, kitchens and basements', svc: 'Services (prices optional)', svcPh: 'Kitchen renovation from $35,000\nBasement finishing\nBathroom remodel', links: 'Links', linksPh: 'Instagram, HomeStars, Houzz… one per line', ba: true },
};
const EXAMPLES = {
  restaurant: { name: 'Lalibela Cuisine', type: 'Ethiopian restaurant, dine-in, takeout and catering', city: 'Danforth, Toronto', services: 'Doro wat (chicken stew, egg, injera) $18\nVeggie combo (5 lentil and vegetable dishes) $16\nKitfo (spiced minced beef) $20\nTibs (sautéed beef or lamb) $19\nShiro (chickpea stew) $14\nCoffee ceremony for 2–4 people $12\nCatering for 20+ guests, from $22 per person\nGroup bookings for 8 or more', phone: '(416) 555-0142', email: 'hello@lalibelacuisine.ca', address: '1024 Danforth Ave, Toronto, ON', hours: 'Mon–Sat 11am–10pm, Sun closed', domain: 'lalibelacuisine.ca', links: '', style: 'Warm and family-run. Deep red, saffron yellow, warm brown.' },
  salon: { name: 'Maison Rue', type: 'Hair salon: colour, cuts and curly hair', city: 'Roncesvalles, Toronto', services: "Women's cut $85 (60 min)\nMen's cut $45 (30 min)\nCurly cut $110 (90 min, dry cut)\nBalayage from $220 (3 hrs)\nRoot touch-up $95 (90 min)\nGloss $60 (45 min)", phone: '(416) 555-0188', email: 'book@maisonrue.ca', address: '388 Roncesvalles Ave, Toronto, ON', hours: 'Tue–Fri 10am–8pm, Sat 9am–5pm, Sun–Mon closed', domain: '', links: '', style: 'Soft, warm, a little French.', team: 'Amélie, owner and colour\nJordan, curly hair', policy: 'Please give 24 hours notice to cancel or move an appointment.', booklink: '' },
  counsellor: { name: 'Dana Okafor Counselling', type: 'Registered Psychotherapist', city: 'North York, Toronto', services: 'Free 15-minute consultation call\nIndividual session, 50 min, $150\nCouples session, 75 min, $190', phone: '(416) 555-0163', email: 'dana@okaforcounselling.ca', address: '45 Sheppard Ave E, Suite 300, Toronto, ON', hours: 'Mon–Thu 10am–8pm, Fri 10am–3pm', domain: '', links: '', style: 'Calm and quiet.', help: 'Adults with anxiety, burnout and work stress, grief, life transitions, self-esteem; couples', approach: 'CBT and ACT, adapted to each person, practical and warm', creds: 'Registered Psychotherapist (CRPO), MA Counselling Psychology', formats: 'In person in North York, online across Ontario, evening appointments', fees: 'Receipts are covered by most extended health plans that include psychotherapy' },
  cleaning: { name: 'Brightside Cleaning', type: 'Home and small office cleaning', city: 'East Toronto', services: 'Regular clean (weekly or every two weeks) from $120\nDeep clean from $260 (inside appliances, baseboards, cupboards)\nMove in or move out clean from $320\nSmall office up to 2,000 sq ft from $150', phone: '(416) 555-0120', email: 'hello@brightsideclean.ca', address: '', hours: 'Mon–Sat 8am–6pm', domain: '', links: '', style: 'Fresh and bright.', areas: 'Leslieville, Riverdale, The Beaches, East York, Danforth', included: 'Kitchen counters and appliances wiped, bathrooms scrubbed and disinfected, floors vacuumed and mopped, dusting, beds made, garbage out', creds: 'Insured and bonded, eco-friendly products' },
  contractor: { name: 'Northline Renovations', type: 'General contractor: kitchens, basements and bathrooms', city: 'Toronto and York Region', services: 'Kitchen renovation from $35,000\nBasement finishing from $45,000\nBathroom remodel from $18,000\nDecks and fences', phone: '(416) 555-0199', email: 'quotes@northlinereno.ca', address: '', hours: 'Mon–Fri 7am–5pm', domain: '', links: '', style: 'Solid and no-nonsense.', areas: 'Toronto, North York, Vaughan, Markham, Richmond Hill, Scarborough', creds: 'Licensed in Toronto, WSIB covered, $2M liability insurance, 2-year workmanship warranty', process: 'Site visit and measurements, written quote within a week, one site lead with daily updates, final walkthrough' },
};
const FIELDS = ['name', 'type', 'city', 'services', 'phone', 'email', 'address', 'hours', 'domain', 'links', 'style'];
const SRC = { ubereats: 'Uber Eats', doordash: 'DoorDash', skip: 'SkipTheDishes', google: 'Google', web: 'Website' };

let cur = null;           // the build being shown: { id, name, files, brief, status, repo }
let content = null;       // the site data the templates render
let imp = null;           // what the link importer found
let industry = null;      // chosen before anything is built
let tab = 'index.html', device = 'desktop';

export async function render(v, args = []) {
  if (args[0] !== 'client') return (await import('./create.js?v=4')).render(v, args);
  cur = null; content = null; imp = null; industry = null;
  v.innerHTML = header('Build from <em>their links.</em>', 'Pick the industry, paste their links or describe the business. The AI writes the words; each industry has its own hand-built design.', '<a class="btn ghost" href="#/build">Back to templates</a>') + `
  <div class="grid bgrid" id="bwrap">
    <div class="card" id="form">
      <fieldset class="inds" id="inds"><legend><b>1. What kind of business?</b> <span class="small muted">Required</span></legend>
        ${INDUSTRIES.map((i) => `<label class="ind"><input type="radio" name="industry" value="${i.id}"><span><b>${esc(i.label)}</b><small>${esc(i.blurb)}</small><a href="${BRASS_PAGES[i.id]}" target="_blank" rel="noopener">What this site includes</a></span></label>`).join('')}
      </fieldset>
      <div id="rest" class="locked" aria-disabled="true">
      <div class="imp">
        <div class="row" style="justify-content:space-between"><b>2. Start from their links</b><button type="button" class="btn ghost sm" id="ex">Fill example</button></div>
        <p class="small muted" style="margin:6px 0 10px" id="imp-help">Their Google Business Profile, Uber Eats, SkipTheDishes, DoorDash or old website. One per line. Brings in prices, photos, hours and contact details.</p>
        <textarea class="in" id="links-in" rows="3" placeholder="https://maps.app.goo.gl/…&#10;https://www.ubereats.com/ca/store/…"></textarea>
        <div class="row" style="margin-top:10px"><button type="button" class="btn sm" id="imp-go">Import ${ARROW}</button><span class="small muted" id="imp-st"></span></div>
        <div id="imp-out"></div>
      </div>
      <form class="grid" id="bf" style="margin-top:18px">
        <b>3. The business</b>
        <div class="field"><label for="b-name">Business name</label><input class="in" id="b-name" required></div>
        <div class="grid g2"><div class="field"><label for="b-type">What they do</label><input class="in" id="b-type"></div>
        <div class="field"><label for="b-city">City / area</label><input class="in" id="b-city" placeholder="Toronto"></div></div>
        <div class="field"><label for="b-services" id="svc-l">Services with prices</label><textarea class="in" id="b-services"></textarea><span class="hint" id="menu-hint">Leave empty if you imported a menu above.</span></div>
        <div id="extra" class="grid"></div>
        <div class="grid g2"><div class="field"><label for="b-phone">Phone</label><input class="in" id="b-phone" type="tel"></div><div class="field"><label for="b-email">Email</label><input class="in" id="b-email" type="email"></div></div>
        <div class="field"><label for="b-address">Address <span class="small muted">(optional for businesses that go to the client)</span></label><input class="in" id="b-address"></div>
        <div class="field"><label for="b-hours">Hours</label><textarea class="in" id="b-hours" rows="2" placeholder="Mon–Sat 11am–10pm, Sun closed"></textarea></div>
        <div class="field"><label for="b-domain">Domain (if they have one)</label><input class="in" id="b-domain" placeholder="theirbusiness.ca"></div>
        <div class="field"><label for="b-links" id="links-l">Links</label><textarea class="in" id="b-links" rows="2"></textarea></div>
        <div class="field"><label for="b-style">Look and feel</label><textarea class="in" id="b-style" style="min-height:70px" placeholder="Warm and family-run, deep red"></textarea><span class="hint">A mood or colours. You can switch between the industry's looks and set their brand colour after it's built.</span></div>
        <div class="field"><label for="b-photos">Their photos</label><input class="in" type="file" id="b-photos" accept="image/*" multiple><span class="hint" id="ph-hint">Up to 10. Only real photos of the business are used, never stock images.</span>
          <label class="row small" id="ba-l" hidden style="margin-top:8px"><input type="checkbox" id="b-ba"> My first two photos are a before and an after (adds a compare slider)</label></div>
        <label class="row small"><input type="checkbox" id="b-dash" checked> Also build the owner dashboard</label>
        <button class="btn lunar" id="go" style="height:50px">Build the website ${ARROW}</button>
      </form>
      </div>
      <div style="margin-top:22px"><h2 style="font-size:16px;margin:0 0 8px">Past builds</h2><div class="list" id="past"></div></div>
    </div>
    <div class="grid" id="out"><div class="card"><div class="empty" style="padding:80px 10px">Pick the industry first. Your site appears here.</div></div></div>
  </div>`;
  $('#inds').onchange = (e) => { if (e.target.name === 'industry') setIndustry(e.target.value); };
  $('#bf').onsubmit = (e) => { e.preventDefault(); build(); };
  $('#ex').onclick = () => {
    if (!industry) return toast('Pick the industry first.', true);
    const ex = EXAMPLES[industry];
    FIELDS.forEach((k) => { const el = $('#b-' + k); if (el) el.value = ex[k] ?? ''; });
    (EXTRA[industry] ?? []).forEach((x) => { const el = $('#x-' + x.id); if (el) el.value = ex[x.id] ?? ''; });
    imp = null; $('#imp-out').innerHTML = ''; toast('Example filled in. Press Build when ready.'); $('#go').focus();
  };
  $('#imp-go').onclick = importLinks;
  past();
}
function setIndustry(id) {
  industry = id;
  const c = COPY[id];
  $('#rest').classList.remove('locked'); $('#rest').removeAttribute('aria-disabled');
  $('#b-type').placeholder = c.type; $('#svc-l').textContent = c.svc; $('#b-services').placeholder = c.svcPh;
  $('#links-l').textContent = c.links; $('#b-links').placeholder = c.linksPh;
  $('#ba-l').hidden = !c.ba;
  $('#imp-help').textContent = id === 'restaurant' ? 'Uber Eats, SkipTheDishes, DoorDash, their Google Business Profile or old website. One per line. Brings in the menu, prices, photos, hours and contact details.'
    : 'Their Google Business Profile or old website. One per line. Brings in contact details, hours and rating, and prices or photos when the page has them.';
  $('#extra').innerHTML = (EXTRA[id] ?? []).map((x) => `<div class="field"><label for="x-${x.id}">${esc(x.label)}</label>${x.rows > 1 ? `<textarea class="in" id="x-${x.id}" rows="${x.rows}" placeholder="${esc(x.ph)}"></textarea>` : `<input class="in" id="x-${x.id}" placeholder="${esc(x.ph)}">`}</div>`).join('');
}

// ---------- import ----------
async function importLinks() {
  const urls = $('#links-in').value.split(/\s+/).map((s) => s.trim()).filter((s) => /^https?:\/\//.test(s)).slice(0, 5);
  if (!urls.length) return toast('Paste at least one link that starts with https://', true);
  const b = $('#imp-go'); busy(b, true, 'Importing');
  const folder = uid(); imp = { menu: [], photos: [], links: {}, notes: [] };
  const rows = [];
  for (const [i, url] of urls.entries()) {
    $('#imp-st').textContent = `Reading link ${i + 1} of ${urls.length}…`;
    try {
      const r = await api('import', 'link', { url, folder: `${folder}-${i}` });
      rows.push({ ok: true, r }); merge(r);
    } catch (e) { rows.push({ ok: false, url, msg: e.message }); }
  }
  $('#imp-st').textContent = '';
  busy(b, false);
  fillFromImport();
  $('#imp-out').innerHTML = `<div class="list" style="margin-top:12px">${rows.map((x) => x.ok
    ? `<div class="item"><span class="chip ${x.r.note ? 'warn' : 'ok'}">${esc(SRC[x.r.source] ?? 'Link')}</span><div class="grow"><div class="t">${esc(x.r.name || 'Found')}</div><div class="s" style="white-space:normal">${esc([x.r.counts?.items ? `${x.r.counts.items} ${industry === 'restaurant' ? 'menu items' : 'services'}` : '', x.r.counts?.photos ? `${x.r.counts.photos} photos` : '', x.r.hours?.length ? 'hours' : '', x.r.phone ? 'phone' : '', x.r.rating ? `${x.r.rating}★` : ''].filter(Boolean).join(' · ') || '')}${x.r.note ? `<br>${esc(x.r.note)}` : ''}</div></div></div>`
    : `<div class="item"><span class="chip bad">Failed</span><div class="grow"><div class="t">${esc(x.url)}</div><div class="s" style="white-space:normal">${esc(x.msg)}</div></div></div>`).join('')}
    ${imp.photos.length || imp.menu.length ? `<p class="small muted" style="margin:10px 0 0">Imported photos are from their own listing. Check the owner is happy for them to be used on the site.</p>` : ''}</div>`;
}
function merge(r) {
  const keep = (k, v) => { if (v && !imp[k]) imp[k] = v; };
  ['name', 'cuisine', 'address', 'city', 'phone', 'website'].forEach((k) => keep(k, r[k]));
  if (r.hours?.length && !imp.hours?.length) imp.hours = r.hours;
  if (r.rating && !imp.rating) { imp.rating = r.rating; imp.reviews = r.reviews; imp.ratingSource = SRC[r.source]; }
  if (r.menu?.length && !imp.menu.length) imp.menu = r.menu;
  imp.photos.push(...(r.photos ?? []));
  Object.assign(imp.links, r.links ?? {}); if (r.maps) imp.links.maps = r.maps;
}
function fillFromImport() {
  const set = (id, v) => { const el = $('#b-' + id); if (el && v && !el.value.trim()) el.value = v; };
  set('name', String(imp.name ?? '').replace(/\s*\([^)]*\d[^)]*\)\s*$/, '')); set('type', imp.cuisine); set('city', imp.city); set('phone', imp.phone); set('address', imp.address);
  set('hours', (imp.hours ?? []).join('\n'));
  const bk = $('#x-booklink'); if (bk && imp.links?.booking && !bk.value.trim()) bk.value = imp.links.booking;
  const links = Object.entries(imp.links).filter(([k]) => k !== 'web' && k !== 'booking').map(([, u]) => u);
  if (links.length) { const el = $('#b-links'); el.value = [...new Set([...el.value.split('\n').filter(Boolean), ...links])].join('\n'); }
  if (imp.menu.length) $('#menu-hint').textContent = `${imp.menu.reduce((n, s) => n + s.items.length, 0)} ${industry === 'restaurant' ? 'menu items' : 'services'} imported with prices${imp.menu.some((s) => s.items.some((i) => i.image)) ? ' and photos' : ''}. Add anything extra here.`;
}

// ---------- build ----------
function linksFrom(text) {
  const out = {};
  for (const u of String(text).split(/\s+/).filter((s) => /^https?:\/\//.test(s))) {
    const h = u.toLowerCase();
    const k = /fresha|booksy|square\.site|squareup|janeapp|vagaro|acuityscheduling|calendly|setmore/.test(h) ? 'booking' : h.includes('ubereats') ? 'ubereats' : h.includes('doordash') ? 'doordash' : h.includes('skipthedishes') ? 'skip' : h.includes('instagram') ? 'instagram' : h.includes('facebook') ? 'facebook' : h.includes('tiktok') ? 'tiktok' : /google\.|goo\.gl|g\.page/.test(h) ? 'maps' : 'website';
    if (!out[k]) out[k] = u;
  }
  return out;
}
async function build() {
  const g = (id) => $('#b-' + id).value.trim();
  if (!industry) { toast('Pick what kind of business it is first.', true); $('#inds input')?.focus(); return; }
  const brief = Object.fromEntries(FIELDS.map((k) => [k, g(k)]));
  brief.industry = industry; brief.dashboard = $('#b-dash').checked; brief.beforeAfter = !!$('#b-ba')?.checked && COPY[industry].ba;
  brief.details = Object.fromEntries((EXTRA[industry] ?? []).map((x) => [x.id, ($('#x-' + x.id)?.value ?? '').trim()]).filter(([, v]) => v));
  if (!brief.name) return toast('Add the business name, or import their links first.', true);
  if (!brief.services && !imp?.menu?.length) return toast(industry === 'restaurant' ? 'Add their menu, or import it from a link.' : 'Add their services, or import them from a link.', true);
  const btn = $('#go'); busy(btn, true, 'Building');
  // This build keeps its own row and content, so opening another build or leaving the page can't strand it.
  const job = { id: null, row: null };
  const t0 = Date.now(), here = () => document.body.contains(btn);
  const step = (msg) => { if (here() && (!cur || cur.id === job.id)) showWorking(msg, t0); };
  const timer = setInterval(() => { const el = $('#elapsed'); if (el && here()) el.textContent = `${Math.round((Date.now() - t0) / 1000)}s`; }, 1000);
  try {
    const { data: row, error } = await sb.from('ba_sites').insert({ name: brief.name, brief: { ...brief, imported: imp }, status: 'building' }).select().single();
    if (error) throw error;
    job.id = row.id; job.row = { ...row, files: {} }; cur = job.row; past();
    const files = [...$('#b-photos').files].slice(0, 10), photos = [];
    for (const [i, f] of files.entries()) { step(`Uploading photo ${i + 1} of ${files.length}…`); photos.push(await upload(`sites/${row.id}/photo-${i + 1}.jpg`, await resize(f), 'image/jpeg')); }
    step('Writing the words…');
    const menu = imp?.menu?.length ? imp.menu : null;
    // An imported menu is used as is, so the AI only needs a short sample of it (a long menu made the AI slow).
    const sample = menu ? { imported: true, sections: menu.slice(0, 20).map((s) => s.section), sampleItems: menu.flatMap((s) => s.items.slice(0, 3)).slice(0, 30).map((i) => ({ name: i.name, price: i.price, hasPhoto: !!i.image })), itemCount: menu.reduce((n, s) => n + s.items.length, 0) } : undefined;
    const facts = {
      name: brief.name, what: brief.type || imp?.cuisine, area: brief.city, phone: brief.phone, email: brief.email, address: brief.address, hours: brief.hours, domain: brief.domain,
      industry: IND[industry].label, lookAndFeel: brief.style, servicesText: brief.services || undefined, photosAvailable: photos.length + (imp?.photos?.length ?? 0), details: Object.keys(brief.details).length ? brief.details : undefined,
      rating: imp?.rating ? `${imp.rating} from ${imp.reviews} ratings on ${imp.ratingSource}` : undefined,
      orderLinks: Object.keys(linksFrom(brief.links)).filter((k) => ['ubereats', 'doordash', 'skip'].includes(k)),
      menu: sample,
    };
    const raw = await ai(contentSystem(industry), `Business facts (JSON):\n${JSON.stringify(facts)}`, { json: true, max: menu ? 3500 : 9000 });
    const out = parseJSON(raw);
    if (!out || typeof out !== 'object') throw new Error('The AI answer could not be read. Press Build again, or pick another AI in Settings.');
    step('Laying out the site…');
    const bl = brief.details.booklink && /^https?:\/\//.test(brief.details.booklink) ? { booking: brief.details.booklink } : {};
    const c = normalise({
      ...out, industry, beforeAfter: brief.beforeAfter, name: brief.name, cuisine: brief.type || imp?.cuisine || '', city: brief.city, address: brief.address, phone: brief.phone, email: brief.email, domain: brief.domain,
      hoursText: brief.hours, menu: menu ?? out.menu ?? [], photos: [...photos, ...(imp?.photos ?? [])],
      links: { ...(imp?.links ?? {}), ...linksFrom(brief.links), ...bl }, rating: imp?.rating ?? null, reviews: imp?.reviews ?? null, ratingSource: imp?.ratingSource ?? '', dashboard: brief.dashboard,
    });
    const made = filesFor(c);
    const { error: e2 } = await sb.from('ba_sites').update({ files: made, status: 'ready', updated_at: new Date().toISOString() }).eq('id', job.id);
    if (e2) throw e2;
    job.row.files = made; job.row.status = 'ready';
    toast(`${brief.name} is ready.`);
    if (here() && (!cur || cur.id === job.id)) { cur = job.row; content = c; show(); }
    if (here()) past();
  } catch (e) {
    toast(e.message, true);
    if (job.id) await sb.from('ba_sites').update({ status: 'failed' }).eq('id', job.id);
    if (here() && (!cur || cur.id === job.id)) $('#out').innerHTML = setupNote(e) || `<div class="card"><div class="empty" style="padding:60px 10px">${esc(e.message)}</div></div>`;
    if (here()) past();
  }
  clearInterval(timer);
  if (here()) busy(btn, false);
}
function filesFor(c) {
  const f = { 'index.html': renderSite(c), 'site.json': JSON.stringify(c, null, 1) };
  if (c.dashboard !== false) f['dashboard.html'] = renderDash(c);
  f['README.md'] = `# ${c.name}\n\nWebsite built with the Brass Awning site kit.\n\n- \`index.html\`: the website\n${f['dashboard.html'] ? '- `dashboard.html`: owner dashboard preview (saves in the browser; connect a database to update the live site)\n' : ''}- \`site.json\`: the site's content\n\nHost it free on GitHub Pages: Settings > Pages > Deploy from branch > main.\n`;
  return f;
}
async function saveFiles(status) {
  if (!cur?.id || !content) throw new Error('Open a finished build first.');
  cur.files = filesFor(content);
  const { error } = await sb.from('ba_sites').update({ files: cur.files, status: status ?? cur.status, updated_at: new Date().toISOString() }).eq('id', cur.id);
  if (error) throw error;
}

// ---------- preview ----------
function showWorking(msg, t0 = Date.now()) {
  $('#out').innerHTML = `<div class="card"><div class="row small muted"><span class="spin"></span><span>${esc(msg)}</span><span class="spacer"></span><span id="elapsed">${Math.round((Date.now() - t0) / 1000)}s</span></div><p class="small muted" style="margin:10px 0 0">Usually 20–60 seconds on the free AI keys. You can leave this page; the build finishes and appears in Past builds.</p></div>`;
}
function show() {
  const has = (f) => !!cur?.files?.[f];
  $('#out').innerHTML = `<div class="card">
    <div class="row" style="margin-bottom:12px;flex-wrap:wrap;gap:10px"><h2 style="margin:0">${esc(cur?.name ?? '')}</h2><span class="spacer"></span>
      <div class="tabs" id="ftabs">${['index.html', 'dashboard.html'].filter(has).map((f) => `<button data-f="${f}" class="${f === tab ? 'on' : ''}">${f === 'index.html' ? 'Website' : 'Dashboard'}</button>`).join('')}</div>
      <div class="tabs" id="dev"><button data-d="desktop" class="${device === 'desktop' ? 'on' : ''}">Desktop</button><button data-d="phone" class="${device === 'phone' ? 'on' : ''}">Phone</button></div>
      <button class="btn ghost sm" id="newtab">Open in a new tab</button></div>
    <div class="pvwrap ${device}"><iframe class="preview-frame" id="pv" sandbox="allow-scripts allow-forms allow-popups allow-modals" title="Preview"></iframe></div></div>
    ${content ? `<div class="card"><h2>Look</h2>
      <div class="sw-row" id="pal">${Object.entries(LOOKS[content.industry]).map(([k, p]) => `<button type="button" class="swatch look${content.look === k && !content.brandLook ? ' on' : ''}" data-p="${k}" aria-label="${esc(p.label)} look" style="--a:${p.accent};--b:${p.bg};--c:${p.deep}"><i></i><i></i><i></i><span>${esc(p.label)}</span></button>`).join('')}</div>
      <div class="row" style="margin-top:14px;gap:10px;flex-wrap:wrap"><label class="row small" for="brand">Their brand colour</label><input type="color" id="brand" value="${esc(content.brandLook?.accent ?? LOOKS[content.industry][content.look].accent)}" aria-label="Brand colour"><button type="button" class="btn ghost sm" id="brandgo">Use it</button>${content.brandLook ? '<button type="button" class="btn ghost sm" id="brandoff">Back to the look\'s colour</button>' : ''}</div>
      <p class="small muted" style="margin:8px 0 0">The colour is mixed into the page with spectral.js, the way paint mixes, so the tints stay rich.</p></div>
    <div class="card"><h2>Change something</h2><div class="field"><textarea class="in" id="chg" placeholder="${esc({ restaurant: 'Make the headline about the coffee ceremony, add a vegetarian note to the menu', salon: 'Mention curly hair in the headline, add a note that colour needs a consultation', counsellor: 'Make the approach warmer, add that evening sessions are available', cleaning: 'Lead with move-out cleans, add pets are welcome', contractor: 'Lead with basements, add that permits are handled' }[content?.industry] ?? 'Shorten the headline, rewrite the about section')}…"></textarea></div>
      <div class="row" style="margin-top:10px"><button class="btn" id="apply">Apply change ${ARROW}</button></div></div>` : `<div class="card"><p class="small muted" style="margin:0">This build was made with the old builder, so it can't be restyled. Build it again to use the new design kit.</p></div>`}
    <div class="card"><h2>Ship it</h2><div class="grid g2">
      <div><p class="small muted" style="margin:0 0 10px">Download every file as a zip.</p><button class="btn ghost" id="zip">Download zip</button></div>
      <div><p class="small muted" style="margin:0 0 10px">Create a GitHub repo, upload the files and switch on GitHub Pages.</p>
        <div class="row"><input class="in" id="repo" style="flex:1;min-width:160px" value="${esc((cur?.repo?.split('/')[1]) ?? (cur?.name ?? 'site').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''))}" aria-label="Repo name">
        <label class="small row"><input type="checkbox" id="priv"> Private</label><button class="btn" id="push">Push to GitHub</button></div><div id="pushed" class="small" style="margin-top:8px">${cur?.repo ? `Last pushed to <a href="https://github.com/${esc(cur.repo)}" target="_blank" rel="noopener">${esc(cur.repo)}</a>` : ''}</div></div>
    </div></div>`;
  if (!has(tab)) tab = 'index.html';
  $('#pv').srcdoc = cur.files[tab] ?? '';
  $('#ftabs').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; tab = b.dataset.f; show(); };
  $('#dev').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; device = b.dataset.d; show(); };
  $('#newtab').onclick = () => { const w = open(); if (w) { w.document.open(); w.document.write(cur.files[tab] ?? ''); w.document.close(); } };
  if (content) {
    $('#pal').onclick = async (e) => { const b = e.target.closest('[data-p]'); if (!b) return; content.look = b.dataset.p; delete content.brandLook; await restyle(); };
    $('#brandgo').onclick = async () => { try { content.brandLook = await brandLook($('#brand').value, LOOKS[content.industry][content.look]); await restyle(); } catch (err) { toast(err.message, true); } };
    if ($('#brandoff')) $('#brandoff').onclick = async () => { delete content.brandLook; await restyle(); };
    $('#apply').onclick = applyChange;
  }
  $('#zip').onclick = zip;
  $('#push').onclick = push;
}
// Brand colour with spectral.js (Kubelka-Munk paint mixing): accent = their colour, tints mixed into the look's paper.
let spectral = null;
async function brandLook(hex, base) {
  if (!spectral) { const m = await import('https://cdn.jsdelivr.net/npm/spectral.js@3.0.0/+esm'); spectral = m.mix ? m : m.default; }
  const C = (h) => new spectral.Color(h), mix = (a, b, t) => spectral.mix([C(a), 1 - t], [C(b), t]).toString();
  const lum = (h) => { const n = parseInt(h.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const dark = lum(base.bg) < 0.2;
  let accent = hex;
  // keep buttons readable: darken (or lighten on dark looks) by mixing with ink until text on it passes 4.5:1
  for (let i = 0; i < 6 && Math.max(contrast(accent, '#ffffff'), contrast(accent, base.ink)) < 4.5; i++) accent = mix(accent, dark ? '#ffffff' : '#000000', 0.18);
  const onAccent = contrast(accent, '#ffffff') >= contrast(accent, base.ink) ? '#ffffff' : base.ink;
  return { accent, onAccent, surface: mix(base.surface, accent, dark ? 0.06 : 0.05), deep: dark ? base.deep : mix(base.deep, accent, 0.22), label: 'Brand colour' };
}
async function restyle() { try { await saveFiles(); show(); } catch (e) { toast(e.message, true); } }

async function applyChange(e) {
  const ask = $('#chg').value.trim(); if (!ask) return toast('Describe the change first.', true);
  const b = e.currentTarget; busy(b, true, 'Rewriting');
  try {
    const slim = { ...content, menu: content.menu.map((s) => ({ section: s.section, note: s.note, items: s.items.map((i) => ({ name: i.name, price: i.price, desc: i.desc, tags: i.tags })) })), photos: undefined, links: undefined };
    const raw = await ai(contentSystem(content.industry) + '\n\nYou are revising existing content. Return ONLY the top-level keys you change (for example {"hero":{...}}), each complete. Change only what is asked. Return "menu" only if the request is about the menu, with every item kept unless asked otherwise.', `Current content:\n${JSON.stringify(slim)}\n\nChange requested: ${ask}`, { json: true, max: 9000 });
    const patch = parseJSON(raw);
    if (!patch || typeof patch !== 'object') throw new Error('The AI answer could not be read. Try again.');
    const images = new Map(content.menu.flatMap((s) => s.items.map((i) => [String(i.name).toLowerCase(), i.image])));
    if (Array.isArray(patch.menu)) patch.menu = patch.menu.map((s) => ({ ...s, items: (s.items ?? []).map((i) => ({ ...i, image: images.get(String(i.name).toLowerCase()) || '' })) }));
    for (const k of ['name', 'phone', 'email', 'address', 'photos', 'links', 'rating', 'reviews', 'ratingSource', 'domain']) delete patch[k]; // facts stay as entered
    content = normalise({ ...content, ...patch });
    await saveFiles(); $('#chg').value = ''; toast('Updated.'); show();
  } catch (err) { toast(err.message, true); }
  busy(b, false);
}
async function zip() {
  if (!window.JSZip) await new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js'; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  const z = new JSZip(); for (const [p, c] of Object.entries(cur.files)) z.file(p, c);
  const a = document.createElement('a'); a.href = URL.createObjectURL(await z.generateAsync({ type: 'blob' })); a.download = `${(cur.name || 'site').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.zip`; a.click();
}
async function push(e) {
  const b = e.currentTarget; busy(b, true, 'Pushing');
  try {
    const r = await api('github', 'push', { repo: $('#repo').value, private: $('#priv').checked, files: cur.files, description: `${cur.name}: website by Brass Awning`, message: `Website for ${cur.name}` });
    await sb.from('ba_sites').update({ repo: r.repo, status: 'shipped' }).eq('id', cur.id); cur.repo = r.repo;
    $('#pushed').innerHTML = `Pushed to <a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.repo)}</a>${r.pages ? ` · live soon at <a href="${esc(r.pages)}" target="_blank" rel="noopener">${esc(r.pages)}</a>` : ''}`;
    toast('Pushed to GitHub.'); past();
  } catch (err) { toast(err.message, true); }
  busy(b, false);
}

// ---------- past builds ----------
async function past() {
  const { data } = await sb.from('ba_sites').select('id,name,status,repo,created_at').or('brief->>kind.is.null,brief->>kind.neq.studio').order('created_at', { ascending: false }).limit(12);
  const live = (s) => s.status === 'building' && Date.now() - Date.parse(s.created_at) < 5 * 60e3;
  const label = (s) => live(s) ? 'building…' : s.status === 'building' ? 'stopped' : s.status;
  $('#past').innerHTML = (data ?? []).map((s) => `<div class="item clickable" data-id="${s.id}" role="button" tabindex="0"><div class="grow"><div class="t">${esc(s.name)}</div><div class="s">${ago(s.created_at)}${s.repo ? ' · ' + esc(s.repo) : ''}</div></div><span class="chip ${s.status === 'ready' || s.status === 'shipped' ? 'ok' : s.status === 'failed' || label(s) === 'stopped' ? 'bad' : ''}">${esc(label(s))}</span>${live(s) ? '' : trashBtn(s.id, s.name)}</div>`).join('') || '<div class="small muted">Nothing yet.</div>';
  $('#past').onclick = async (e) => {
    const del = e.target.closest('[data-del]');
    if (del) {
      e.stopPropagation(); if (!armed(del)) return;
      del.disabled = true;
      await removeFolder(`sites/${del.dataset.del}`); // photos uploaded for this build (a pushed GitHub repo is left alone)
      const { error } = await sb.from('ba_sites').delete().eq('id', del.dataset.del);
      if (error) { del.disabled = false; return toast(error.message, true); }
      if (cur?.id === del.dataset.del) { cur = null; content = null; $('#out').innerHTML = '<div class="card"><div class="empty" style="padding:80px 10px">Your site appears here.</div></div>'; }
      toast('Deleted.'); return past();
    }
    const it = e.target.closest('[data-id]'); if (!it) return;
    const { data: s } = await sb.from('ba_sites').select('*').eq('id', it.dataset.id).single();
    if (!s?.files || !Object.keys(s.files).length) return toast(s?.status === 'building' && live(s) ? 'Still being built. It appears here when it is done.' : 'This build stopped before it finished. Build it again, or delete it.', true);
    cur = s; content = null; try { content = s.files['site.json'] ? normalise(JSON.parse(s.files['site.json'])) : null; } catch { content = null; }
    if (content) cur.files = filesFor(content); // always shown with the newest version of the designs
    tab = 'index.html'; show();
  };
}

async function resize(file) {
  const img = await createImageBitmap(file); const s = Math.min(1, 1800 / Math.max(img.width, img.height));
  const c = new OffscreenCanvas(Math.round(img.width * s), Math.round(img.height * s)); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return await c.convertToBlob({ type: 'image/jpeg', quality: 0.84 });
}
