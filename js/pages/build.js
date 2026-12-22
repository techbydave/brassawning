import { sb, api, ai, parseJSON, esc, header, toast, busy, upload, uid, ago, setupNote, ARROW, $, trashBtn, armed, removeFolder } from '../core.js?v=13';
import { renderSite, renderDash, PALETTES, FONTS, normalise } from '../site/kit.js?v=1';

// The AI writes words and picks from the kit's options. It never writes layout code and never invents facts.
const CONTENT_SYSTEM = `You write the content for a small-business website that Brass Awning's design kit will lay out. Return ONLY one JSON object, no markdown.

Schema:
{
 "kind": "restaurant" or "service",
 "palette": one of ${Object.keys(PALETTES).map((k) => `"${k}"`).join(', ')} (pick what suits this business and its look-and-feel notes),
 "fonts": one of ${Object.keys(FONTS).map((k) => `"${k}"`).join(', ')},
 "tagline": "one short line for the footer",
 "hero": { "eyebrow": "3-6 words, e.g. cuisine · neighbourhood", "title": "4-9 words; wrap the 1-3 most important words in *asterisks* to colour them", "sub": "1-2 plain sentences naming real dishes or services", "cta": "2-4 words for the main button" },
 "featured": ["up to 6 exact item names worth showing first; prefer items marked hasPhoto"],
 "menu": [ { "section": "", "note": "", "items": [ { "name": "", "price": "number only", "desc": "", "tags": ["V","GF","Spicy","New"] } ] } ],
 "menuTitle": "short heading for the menu or services section",
 "about": { "kicker": "Our story", "title": "", "body": "2 short paragraphs separated by \\n" },
 "offers": [ { "kicker": "", "title": "", "body": "", "cta": "" } ],
 "faq": [ { "q": "", "a": "" } ],
 "hours": [7 objects for Monday..Sunday: {"open":"HH:MM","close":"HH:MM"} or {"closed":true}] or null if no hours were given,
 "bookingForm": { "kicker": "", "title": "", "body": "" },
 "visitTitle": "2-4 words",
 "seo": { "title": "under 60 characters, name + what + area", "description": "under 155 characters" }
}

Rules:
- Use ONLY facts given. Never invent years, awards, owners' names, family history, ingredients that weren't given, parking, delivery partners, reviews or quotes. If you don't know something, leave it out.
- If a menu is marked "imported": return "menu": null (it is used as is). Otherwise build "menu" from the services/menu text exactly: keep every item and price as written; a short desc only if the input describes it.
- "about.body": warm and specific but factual, built from what we know (what they serve, where, who for). If there is very little to go on, keep it to 2 sentences.
- "offers": 0-3, only for things the input mentions (catering, groups, events, delivery, gift cards...).
- "faq": 0-4, only questions whose answers are in the facts.
- Plain, confident, human voice. Canadian spelling. No exclamation marks. No clichés like "culinary journey", "elevate", "nestled", "tantalize".`;

const EXAMPLE = {
  name: 'Lalibela Cuisine', type: 'Ethiopian restaurant, dine-in, takeout and catering', city: 'Danforth, Toronto',
  services: 'Doro wat (chicken stew, egg, injera) $18\nVeggie combo (5 lentil and vegetable dishes) $16\nKitfo (spiced minced beef) $20\nTibs (sautéed beef or lamb) $19\nShiro (chickpea stew) $14\nCoffee ceremony for 2–4 people $12\nCatering for 20+ guests, from $22 per person\nGroup bookings for 8 or more',
  phone: '(416) 555-0142', email: 'hello@lalibelacuisine.ca', address: '1024 Danforth Ave, Toronto, ON',
  hours: 'Mon–Sat 11am–10pm, Sun closed', domain: 'lalibelacuisine.ca', links: '',
  style: 'Warm and family-run. Colours from woven injera baskets: deep red, saffron yellow, warm brown and cream.',
};
const FIELDS = ['name', 'type', 'city', 'services', 'phone', 'email', 'address', 'hours', 'domain', 'links', 'style'];
const SRC = { ubereats: 'Uber Eats', doordash: 'DoorDash', skip: 'SkipTheDishes', google: 'Google', web: 'Website' };

let cur = null;           // the build being shown: { id, name, files, brief, status, repo }
let content = null;       // the site data the templates render
let imp = null;           // what the link importer found
let tab = 'index.html', device = 'desktop';

export async function render(v) {
  cur = null; content = null; imp = null;
  v.innerHTML = header('Site <em>builder.</em>', 'Paste their links or describe the business. The AI writes the words; the design comes from the Brass Awning kit.') + `
  <div class="grid bgrid" id="bwrap">
    <div class="card" id="form">
      <div class="imp">
        <div class="row" style="justify-content:space-between"><b>Start from their links</b><button type="button" class="btn ghost sm" id="ex">Fill example</button></div>
        <p class="small muted" style="margin:6px 0 10px">Uber Eats, SkipTheDishes, DoorDash, their Google Business Profile or old website. One per line. Brings in the menu, prices, photos, hours and contact details.</p>
        <textarea class="in" id="links-in" rows="3" placeholder="https://www.ubereats.com/ca/store/…&#10;https://maps.app.goo.gl/…"></textarea>
        <div class="row" style="margin-top:10px"><button type="button" class="btn sm" id="imp-go">Import ${ARROW}</button><span class="small muted" id="imp-st"></span></div>
        <div id="imp-out"></div>
      </div>
      <form class="grid" id="bf" style="margin-top:18px">
        <div class="field"><label for="b-name">Business name</label><input class="in" id="b-name" required></div>
        <div class="grid g2"><div class="field"><label for="b-type">What they do</label><input class="in" id="b-type" placeholder="Ethiopian restaurant"></div>
        <div class="field"><label for="b-city">City / area</label><input class="in" id="b-city" placeholder="Danforth, Toronto"></div></div>
        <div class="field"><label for="b-services">Services, menu or products (with prices)</label><textarea class="in" id="b-services" placeholder="Doro wat $18&#10;Veggie combo $16"></textarea><span class="hint" id="menu-hint">Leave empty if you imported a menu above.</span></div>
        <div class="grid g2"><div class="field"><label for="b-phone">Phone</label><input class="in" id="b-phone" type="tel"></div><div class="field"><label for="b-email">Email</label><input class="in" id="b-email" type="email"></div></div>
        <div class="field"><label for="b-address">Address</label><input class="in" id="b-address"></div>
        <div class="field"><label for="b-hours">Hours</label><textarea class="in" id="b-hours" rows="2" placeholder="Mon–Sat 11am–10pm, Sun closed"></textarea></div>
        <div class="field"><label for="b-domain">Domain (if they have one)</label><input class="in" id="b-domain" placeholder="lalibelacuisine.ca"></div>
        <div class="field"><label for="b-links">Order and social links</label><textarea class="in" id="b-links" rows="2" placeholder="Uber Eats, DoorDash, Instagram… one per line"></textarea></div>
        <div class="field"><label for="b-style">Look and feel</label><textarea class="in" id="b-style" style="min-height:70px" placeholder="Warm, family-run, deep red and saffron"></textarea><span class="hint">Colours, a mood, or a site they like. You can switch palette and fonts after it's built.</span></div>
        <div class="field"><label for="b-photos">Their photos</label><input class="in" type="file" id="b-photos" accept="image/*" multiple><span class="hint" id="ph-hint">Up to 10. Only real photos of the business are used, never stock images.</span></div>
        <label class="row small"><input type="checkbox" id="b-dash" checked> Also build the owner dashboard</label>
        <button class="btn lunar" id="go" style="height:50px">Build the website ${ARROW}</button>
      </form>
      <div style="margin-top:22px"><h2 style="font-size:16px;margin:0 0 8px">Past builds</h2><div class="list" id="past"></div></div>
    </div>
    <div class="grid" id="out"><div class="card"><div class="empty" style="padding:80px 10px">Your site appears here.</div></div></div>
  </div>`;
  $('#bf').onsubmit = (e) => { e.preventDefault(); build(); };
  $('#ex').onclick = () => { FIELDS.forEach((k) => { const el = $('#b-' + k); if (el) el.value = EXAMPLE[k] ?? ''; }); imp = null; $('#imp-out').innerHTML = ''; toast('Example filled in. Press Build when ready.'); $('#go').focus(); };
  $('#imp-go').onclick = importLinks;
  past();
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
    ? `<div class="item"><span class="chip ${x.r.note ? 'warn' : 'ok'}">${esc(SRC[x.r.source] ?? 'Link')}</span><div class="grow"><div class="t">${esc(x.r.name || 'Found')}</div><div class="s" style="white-space:normal">${esc([x.r.counts?.items ? `${x.r.counts.items} menu items` : '', x.r.counts?.photos ? `${x.r.counts.photos} photos` : '', x.r.hours?.length ? 'hours' : '', x.r.phone ? 'phone' : '', x.r.rating ? `${x.r.rating}★` : ''].filter(Boolean).join(' · ') || '')}${x.r.note ? `<br>${esc(x.r.note)}` : ''}</div></div></div>`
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
  set('name', imp.name); set('type', imp.cuisine); set('city', imp.city); set('phone', imp.phone); set('address', imp.address);
  set('hours', (imp.hours ?? []).join('\n'));
  const links = Object.entries(imp.links).filter(([k]) => k !== 'web').map(([, u]) => u);
  if (links.length) { const el = $('#b-links'); el.value = [...new Set([...el.value.split('\n').filter(Boolean), ...links])].join('\n'); }
  if (imp.menu.length) $('#menu-hint').textContent = `${imp.menu.reduce((n, s) => n + s.items.length, 0)} items imported with prices${imp.menu.some((s) => s.items.some((i) => i.image)) ? ' and photos' : ''}. Add anything extra here.`;
}

// ---------- build ----------
function linksFrom(text) {
  const out = {};
  for (const u of String(text).split(/\s+/).filter((s) => /^https?:\/\//.test(s))) {
    const h = u.toLowerCase();
    const k = h.includes('ubereats') ? 'ubereats' : h.includes('doordash') ? 'doordash' : h.includes('skipthedishes') ? 'skip' : h.includes('instagram') ? 'instagram' : h.includes('facebook') ? 'facebook' : h.includes('tiktok') ? 'tiktok' : /google\.|goo\.gl|g\.page/.test(h) ? 'maps' : 'website';
    if (!out[k]) out[k] = u;
  }
  return out;
}
async function build() {
  const g = (id) => $('#b-' + id).value.trim();
  const brief = Object.fromEntries(FIELDS.map((k) => [k, g(k)]));
  brief.dashboard = $('#b-dash').checked;
  if (!brief.name) return toast('Add the business name, or import their links first.', true);
  if (!brief.services && !imp?.menu?.length) return toast('Add their menu or services, or import a menu from a link.', true);
  const btn = $('#go'); busy(btn, true, 'Building');
  try {
    const { data: row, error } = await sb.from('ba_sites').insert({ name: brief.name, brief: { ...brief, imported: imp }, status: 'building' }).select().single();
    if (error) throw error;
    cur = { ...row, files: {} };
    const files = [...$('#b-photos').files].slice(0, 10), photos = [];
    for (const [i, f] of files.entries()) { $('#ph-hint').textContent = `Uploading photo ${i + 1} of ${files.length}…`; photos.push(await upload(`sites/${row.id}/photo-${i + 1}.jpg`, await resize(f), 'image/jpeg')); }
    $('#ph-hint').textContent = 'Up to 10. Only real photos of the business are used, never stock images.';
    showWorking('Writing the words…');
    const menu = imp?.menu?.length ? imp.menu : null;
    const facts = {
      name: brief.name, what: brief.type || imp?.cuisine, area: brief.city, phone: brief.phone, email: brief.email, address: brief.address, hours: brief.hours, domain: brief.domain,
      lookAndFeel: brief.style, servicesText: brief.services || undefined, photosAvailable: photos.length + (imp?.photos?.length ?? 0),
      rating: imp?.rating ? `${imp.rating} from ${imp.reviews} ratings on ${imp.ratingSource}` : undefined,
      orderLinks: Object.keys(linksFrom(brief.links)).filter((k) => ['ubereats', 'doordash', 'skip'].includes(k)),
      menu: menu ? { imported: true, sections: menu.map((s) => ({ section: s.section, items: s.items.map((i) => ({ name: i.name, price: i.price, desc: i.desc, hasPhoto: !!i.image })) })) } : undefined,
    };
    const raw = await ai(CONTENT_SYSTEM, `Business facts (JSON):\n${JSON.stringify(facts)}`, { json: true, max: 9000 });
    const out = parseJSON(raw);
    if (!out || typeof out !== 'object') throw new Error('The AI answer could not be read. Press Build again, or pick another AI in Settings.');
    content = normalise({
      ...out, name: brief.name, cuisine: brief.type || imp?.cuisine || '', city: brief.city, address: brief.address, phone: brief.phone, email: brief.email, domain: brief.domain,
      hoursText: brief.hours, menu: menu ?? out.menu ?? [], photos: [...photos, ...(imp?.photos ?? [])],
      links: { ...(imp?.links ?? {}), ...linksFrom(brief.links) }, rating: imp?.rating ?? null, reviews: imp?.reviews ?? null, ratingSource: imp?.ratingSource ?? '', dashboard: brief.dashboard,
    });
    await saveFiles('ready'); cur.status = 'ready';
    toast('Website ready.'); show(); past();
  } catch (e) {
    toast(e.message, true); if (cur?.id) await sb.from('ba_sites').update({ status: 'failed' }).eq('id', cur.id);
    $('#out').innerHTML = setupNote(e) || `<div class="card"><div class="empty" style="padding:60px 10px">${esc(e.message)}</div></div>`; past();
  }
  busy(btn, false);
}
function filesFor(c) {
  const f = { 'index.html': renderSite(c), 'site.json': JSON.stringify(c, null, 1) };
  if (c.dashboard !== false) f['dashboard.html'] = renderDash(c);
  f['README.md'] = `# ${c.name}\n\nWebsite built with the Brass Awning site kit.\n\n- \`index.html\`: the website\n${f['dashboard.html'] ? '- `dashboard.html`: owner dashboard preview (saves in the browser; connect a database to update the live site)\n' : ''}- \`site.json\`: the site's content\n\nHost it free on GitHub Pages: Settings > Pages > Deploy from branch > main.\n`;
  return f;
}
async function saveFiles(status) {
  cur.files = filesFor(content);
  const { error } = await sb.from('ba_sites').update({ files: cur.files, status: status ?? cur.status, updated_at: new Date().toISOString() }).eq('id', cur.id);
  if (error) throw error;
}

// ---------- preview ----------
function showWorking(msg) {
  $('#out').innerHTML = `<div class="card"><div class="row small muted"><span class="spin"></span><span>${esc(msg)}</span></div><p class="small muted" style="margin:10px 0 0">Usually 20–60 seconds on the free AI keys.</p></div>`;
}
function show() {
  const has = (f) => !!cur?.files?.[f];
  $('#out').innerHTML = `<div class="card">
    <div class="row" style="margin-bottom:12px;flex-wrap:wrap;gap:10px"><h2 style="margin:0">${esc(cur?.name ?? '')}</h2><span class="spacer"></span>
      <div class="tabs" id="ftabs">${['index.html', 'dashboard.html'].filter(has).map((f) => `<button data-f="${f}" class="${f === tab ? 'on' : ''}">${f === 'index.html' ? 'Website' : 'Dashboard'}</button>`).join('')}</div>
      <div class="tabs" id="dev"><button data-d="desktop" class="${device === 'desktop' ? 'on' : ''}">Desktop</button><button data-d="phone" class="${device === 'phone' ? 'on' : ''}">Phone</button></div>
      <button class="btn ghost sm" id="newtab">Open in a new tab</button></div>
    <div class="pvwrap ${device}"><iframe class="preview-frame" id="pv" sandbox="allow-scripts allow-forms allow-popups allow-modals" title="Preview"></iframe></div></div>
    ${content ? `<div class="card"><h2>Style</h2>
      <div class="small muted" style="margin-bottom:8px">Palette</div><div class="sw-row" id="pal">${Object.entries(PALETTES).map(([k, p]) => `<button type="button" class="swatch${content.palette === k ? ' on' : ''}" data-p="${k}" title="${p.label}" aria-label="${p.label} palette" style="--a:${p.accent};--b:${p.bg};--c:${p.deep}"><i></i><i></i><i></i></button>`).join('')}</div>
      <div class="small muted" style="margin:14px 0 8px">Fonts</div><div class="tabs" id="fnt">${Object.entries(FONTS).map(([k, f]) => `<button type="button" data-f="${k}" class="${content.fonts === k ? 'on' : ''}">${f.label}</button>`).join('')}</div></div>
    <div class="card"><h2>Change something</h2><div class="field"><textarea class="in" id="chg" placeholder="Make the headline about the coffee ceremony, add a vegetarian note to the menu, shorten the story…"></textarea></div>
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
    $('#pal').onclick = async (e) => { const b = e.target.closest('[data-p]'); if (!b) return; content.palette = b.dataset.p; await restyle(); };
    $('#fnt').onclick = async (e) => { const b = e.target.closest('[data-f]'); if (!b) return; content.fonts = b.dataset.f; await restyle(); };
    $('#apply').onclick = applyChange;
  }
  $('#zip').onclick = zip;
  $('#push').onclick = push;
}
async function restyle() { try { await saveFiles(); show(); } catch (e) { toast(e.message, true); } }

async function applyChange(e) {
  const ask = $('#chg').value.trim(); if (!ask) return toast('Describe the change first.', true);
  const b = e.currentTarget; busy(b, true, 'Rewriting');
  try {
    const slim = { ...content, menu: content.menu.map((s) => ({ section: s.section, note: s.note, items: s.items.map((i) => ({ name: i.name, price: i.price, desc: i.desc, tags: i.tags })) })), photos: undefined, links: undefined };
    const raw = await ai(CONTENT_SYSTEM + '\n\nYou are revising existing content. Return ONLY the top-level keys you change (for example {"hero":{...}}), each complete. Change only what is asked. Return "menu" only if the request is about the menu, with every item kept unless asked otherwise.', `Current content:\n${JSON.stringify(slim)}\n\nChange requested: ${ask}`, { json: true, max: 9000 });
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
  const { data } = await sb.from('ba_sites').select('id,name,status,repo,created_at').order('created_at', { ascending: false }).limit(12);
  const live = (s) => s.status === 'building' && Date.now() - Date.parse(s.created_at) < 15 * 60e3;
  $('#past').innerHTML = (data ?? []).map((s) => `<div class="item clickable" data-id="${s.id}" role="button" tabindex="0"><div class="grow"><div class="t">${esc(s.name)}</div><div class="s">${ago(s.created_at)}${s.repo ? ' · ' + esc(s.repo) : ''}</div></div><span class="chip ${s.status === 'ready' || s.status === 'shipped' ? 'ok' : s.status === 'failed' ? 'bad' : ''}">${esc(live(s) ? 'building…' : s.status)}</span>${live(s) ? '' : trashBtn(s.id, s.name)}</div>`).join('') || '<div class="small muted">Nothing yet.</div>';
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
    if (!s?.files || !Object.keys(s.files).length) return toast(s?.status === 'building' ? 'Still being built.' : 'This build has no files.', true);
    cur = s; content = null; try { content = s.files['site.json'] ? normalise(JSON.parse(s.files['site.json'])) : null; } catch { content = null; }
    tab = 'index.html'; show();
  };
}

async function resize(file) {
  const img = await createImageBitmap(file); const s = Math.min(1, 1800 / Math.max(img.width, img.height));
  const c = new OffscreenCanvas(Math.round(img.width * s), Math.round(img.height * s)); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return await c.convertToBlob({ type: 'image/jpeg', quality: 0.84 });
}
