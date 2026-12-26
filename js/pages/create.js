import { sb, api, ai, parseJSON, esc, header, toast, busy, upload, uid, ago, drawer, ARROW, $, $$, trashBtn, armed, removeFolder } from '../core.js?v=41';
import { render as renderPage, clean, cleanSection, themeOf, pictures, TYPES, LAYOUTS, MAX_SECTIONS, newId } from '../studio/page.js?v=5';
import { TEMPLATES, CATEGORIES, inCategory } from '../studio/templates.js?v=5';
import { THEMES, FONTS } from '../studio/themes.js?v=5';
import { ART_IDS, LIB, BASE, fileOf, isCut } from '../studio/library.js?v=5';

// Prompt-first site builder. A site is one JSON page; the AI proposes changes to it, clean() checks them, and
// the preview, the zip and GitHub all come from the same render.
const I = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = { send: I('<path d="M12 19V5M6 11l6-6 6 6"/>'), undo: I('<path d="M9 7 4 12l5 5M4 12h10a6 6 0 0 1 0 12" transform="translate(0 -3)"/>'), redo: I('<path d="m15 7 5 5-5 5M20 12H10a6 6 0 0 0 0 12" transform="translate(0 -3)"/>'), up: I('<path d="m6 15 6-6 6 6"/>'), down: I('<path d="m6 9 6 6 6-6"/>'), desk: I('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M9 20h6M12 16v4"/>'), phone: I('<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>'), back: I('<path d="M19 12H5M11 6l-6 6 6 6"/>') };
const IDEAS = ['A barbershop in Scarborough with prices and walk-in hours', 'A wedding photographer in Toronto, soft and romantic', 'A landing page for a budgeting app for students', 'A Ghanaian food truck with a weekly schedule'];

let row = null, page = null, past = [], future = [], chat = [], mode = 'view', device = 'desktop', panel = 'chat', sel = '', working = false, timer = null, view = null;
let savedOnce = Promise.resolve();

export async function render(v, args = []) {
  view = v; await flush();
  if (args[0] === 'p' && /^[\w-]+$/.test(args[1] ?? '')) {
    const { data, error } = await sb.from('ba_sites').select('*').eq('id', args[1]).single();
    if (!error && data?.files?.['page.json']) { try { open(data, JSON.parse(data.files['page.json'])); return; } catch { /* falls through to the start screen */ } }
    toast('That site could not be opened.', true);
  }
  home();
}

// ---------- start screen ----------
function home() {
  row = null; page = null; let pick = null, cat = 'All';
  view.innerHTML = header('Site <em>builder.</em>', '', '<a class="btn ghost" href="#/build/client">Build from their links</a>') + `
  <section class="sb-ask"><h2>What are we building?</h2>
    <form id="ask"><label class="sr" for="p">Describe the website</label><textarea id="p" rows="3" placeholder="A two-chair barbershop in Scarborough. Fades $35, beard trims $20, open until 9 on Fridays."></textarea>
      <div class="row"><span id="picked" class="small"></span><span class="spacer"></span><button class="sb-send" type="submit" aria-label="Build the website">${IC.send}</button></div></form>
    <div class="sb-ideas">${IDEAS.map((x) => `<button type="button">${esc(x)}</button>`).join('')}</div></section>
  <section id="mine"></section>
  <div class="sb-bar"><h2>Start from a template</h2><div class="tabs" id="cats">${CATEGORIES.map((c) => `<button data-c="${esc(c)}">${esc(c)} <i>${TEMPLATES.filter((t) => inCategory(t, c)).length}</i></button>`).join('')}</div><input class="in sb-find" id="find" type="search" placeholder="Search templates" aria-label="Search templates"></div>
  <div class="sb-grid" id="tg"></div>`;
  const area = $('#p');
  // Only templates near the screen hold a live page. The rest are plain colour, so eighty of them stay light.
  const io = new IntersectionObserver((es) => es.forEach((e) => { const box = e.target.querySelector('.sb-th'), t = TEMPLATES.find((x) => x.id === e.target.dataset.t); if (!box || !t) return; if (e.isIntersecting) { if (!box.firstChild) thumb(box, t.page); } else box.replaceChildren(); }), { rootMargin: '700px' });
  let find = '';
  const hit = (t) => inCategory(t, cat) && find.split(' ').every((w) => `${t.label} ${t.note} ${t.page.name} ${t.page.tagline} ${t.cat}`.toLowerCase().includes(w));
  const paint = () => {
    $$('#cats button').forEach((b) => { const on = b.dataset.c === cat; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    io.disconnect(); const list = TEMPLATES.filter(hit);
    $('#tg').innerHTML = list.map((t) => `<article class="sb-t" data-t="${t.id}"><button class="sb-th" type="button" data-a="look" aria-label="Preview the ${esc(t.label)} template" style="background:${themeOf(clean(t.page)).bg}"></button><div class="row"><div class="grow"><b>${esc(t.label)}</b><small>${esc(t.note)}</small></div><button class="btn sm" type="button" data-a="use">Use</button></div></article>`).join('');
    if (!list.length) $('#tg').innerHTML = `<p class="muted">No template matches that. Describe the business in the box above and the AI will design one.</p>`;
    $$('#tg .sb-t').forEach((x) => io.observe(x));
  };
  const setPick = (t) => { pick = t; $('#picked').innerHTML = t ? `Starting from <b>${esc(t.label)}</b> <button type="button" id="unpick">Remove</button>` : ''; if (t) $('#unpick').onclick = () => setPick(null); };
  paint();
  $('#find').oninput = (e) => { find = e.target.value.trim().toLowerCase(); paint(); };
  $('#cats').onclick = (e) => { const b = e.target.closest('button'); if (b) { cat = b.dataset.c; paint(); } };
  $('#tg').onclick = (e) => { const b = e.target.closest('[data-a]'); if (!b) return; const t = TEMPLATES.find((x) => x.id === b.closest('.sb-t').dataset.t); b.dataset.a === 'use' ? create(t.page, null, t) : look(t, () => { setPick(t); area.focus(); area.scrollIntoView({ block: 'center' }); }); };
  $$('.sb-ideas button').forEach((b) => { b.onclick = () => { area.value = b.textContent; area.focus(); }; });
  area.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('#ask').requestSubmit(); } };
  $('#ask').onsubmit = (e) => { e.preventDefault(); const q = area.value.trim(); if (!q) { if (pick) return create(pick.page, null, pick); toast('Describe the site first, or pick a template below.', true); return area.focus(); } create(pick?.page ?? null, q, pick); };
  mine();
}
// A still picture of the real page: no scripts run in it, and hovering scrolls it.
function thumb(el, p) {
  const f = document.createElement('iframe'); f.setAttribute('sandbox', ''); f.tabIndex = -1; f.title = ''; f.setAttribute('aria-hidden', 'true'); f.srcdoc = renderPage(p, { still: true });
  const fit = () => f.style.setProperty('--z', el.clientWidth / 1280); fit(); el.replaceChildren(f); new ResizeObserver(fit).observe(el);
}
function look(t, onPrompt) {
  const d = document.createElement('dialog'); d.className = 'sb-look'; d.setAttribute('aria-label', `${t.label} template`);
  d.innerHTML = `<div class="row"><b>${esc(t.label)}</b><span class="small muted">Scroll the page to see it move</span><span class="spacer"></span><button class="btn ghost sm" data-x="ask">Describe my version</button><button class="btn sm" data-x="use">Use template</button><button class="btn ghost sm" data-x="no">Close</button></div><iframe title="${esc(t.label)} preview" sandbox="allow-scripts"></iframe>`;
  document.body.append(d); d.querySelector('iframe').srcdoc = renderPage(t.page); d.showModal();
  d.onclose = () => d.remove();
  d.onclick = (e) => { const x = e.target.closest('[data-x]')?.dataset.x; if (!x) return; d.close(); if (x === 'use') create(t.page, null, t); if (x === 'ask') onPrompt(); };
}
async function mine() {
  const { data } = await sb.from('ba_sites').select('id,name,status,repo,updated_at,page:files->>page.json').eq('brief->>kind', 'studio').order('updated_at', { ascending: false }).limit(12);
  const box = $('#mine'); if (!box || !data?.length) return;
  box.innerHTML = `<div class="sb-bar"><h2>Your sites</h2></div><div class="sb-mine">${data.map((s) => `<article class="sb-t" data-id="${esc(s.id)}"><button class="sb-th" type="button" aria-label="Open ${esc(s.name)}"></button><div class="row"><div class="grow"><b>${esc(s.name)}</b><small>${esc(ago(s.updated_at))}${s.repo ? ', on GitHub' : ''}</small></div>${trashBtn(esc(s.id), s.name)}</div></article>`).join('')}</div>`;
  data.forEach((s, i) => { try { thumb($$('.sb-mine .sb-th')[i], clean(JSON.parse(s.page))); } catch { /* no picture */ } });
  box.onclick = async (e) => {
    const c = e.target.closest('.sb-t'); if (!c) return; const del = e.target.closest('[data-del]');
    if (!del) { if (e.target.closest('.sb-th')) location.hash = `#/build/p/${c.dataset.id}`; return; }
    if (!armed(del)) return; del.disabled = true; await removeFolder(`sites/${del.dataset.del}`);
    const { error } = await sb.from('ba_sites').delete().eq('id', del.dataset.del);
    if (error) { del.disabled = false; return toast(error.message, true); } c.remove(); toast('Deleted.');
  };
}

// ---------- create and save ----------
let creating = false;
async function create(base, ask, tpl) {
  if (creating) return; creating = true;
  try {
    const start = clean(base ? structuredClone(base) : { name: 'New site', theme: 'undertow', sections: [{ type: 'hero', layout: 'particles', title: 'Your site is on its way' }] });
    const { data, error } = await sb.from('ba_sites').insert({ name: start.name, brief: { kind: 'studio', template: tpl?.id ?? null, chat: [] }, files: filesFor(start), status: 'ready' }).select().single();
    if (error) throw error;
    history.replaceState(null, '', `#/build/p/${data.id}`);
    open(data, start); if (!ask) say('ai', `This is the ${tpl?.label ?? 'starter'} template. Tell me about the real business and I will rewrite it, or press Edit and click on any words to change them.`);
    if (ask) await run(ask, !base);
  } catch (e) { toast(e.message, true); } finally { creating = false; }
}
function filesFor(p) { return { 'index.html': renderPage(p), 'page.json': JSON.stringify(p, null, 1), 'README.md': `# ${p.name}\n\nWebsite built with the Brass Awning site builder.\n\n- \`index.html\`: the whole website\n- \`img/\`: its pictures\n- \`page.json\`: its content and style, for the builder\n` }; }
async function packed(p) {
  const files = { ...filesFor(p), 'index.html': renderPage(p, { base: 'img/' }) };
  await Promise.all(pictures(p).map(async (id) => {
    const r = await fetch(BASE + fileOf(id)); if (!r.ok) throw new Error('A picture could not be loaded. Try again.');
    const u = new Uint8Array(await r.arrayBuffer()); let t = ''; for (let k = 0; k < u.length; k += 32768) t += String.fromCharCode(...u.subarray(k, k + 32768));
    files['img/' + fileOf(id)] = 'base64:' + btoa(t);
  }));
  return files;
}
function write() {
  if (!row || !page) return savedOnce;
  const r = row, p = page, brief = { ...(r.brief ?? {}), kind: 'studio', chat: chat.slice(-40) };
  r.files = filesFor(p); r.name = p.name; r.brief = brief;
  savedOnce = savedOnce.then(async () => {
    const { error } = await sb.from('ba_sites').update({ name: p.name, brief, files: r.files, updated_at: new Date().toISOString() }).eq('id', r.id);
    const s = $('#saved'); if (row === r && s) s.textContent = error ? 'Not saved' : 'Saved'; if (error) toast('Not saved: ' + error.message, true); return !error;
  }).catch((e) => { toast('Not saved: ' + e.message, true); return false; });
  return savedOnce;
}
function save() { const s = $('#saved'); if (s) s.textContent = 'Saving'; clearTimeout(timer); timer = setTimeout(() => { timer = null; write(); }, 700); }
async function flush() { if (timer) { clearTimeout(timer); timer = null; await write(); } }
export async function leave() { await flush(); }
// Every change goes through here, so undo always works.
function set(next, { quiet = false, jump = '' } = {}) {
  past.push(page); if (past.length > 60) past.shift(); future = []; page = clean(next); save(); if (!quiet) show(jump); side(); tools();
}
function step(from, to) { if (!from.length || working) return; to.push(page); page = from.pop(); save(); show(); side(); tools(); }

// ---------- workspace ----------
function open(r, p) {
  row = r; page = clean(p); past = []; future = []; chat = Array.isArray(r.brief?.chat) ? r.brief.chat : []; mode = 'view'; panel = 'chat'; sel = '';
  view.innerHTML = `<div class="sb">
    <div class="sb-top"><button class="btn ghost sm" id="bk">${IC.back} All sites</button><input id="nm" class="sb-name" value="${esc(page.name)}" aria-label="Site name" maxlength="60"><span class="small muted" id="saved" role="status">Saved</span><span class="spacer"></span>
      <div class="sb-ic"><button id="un" aria-label="Undo" title="Undo">${IC.undo}</button><button id="re" aria-label="Redo" title="Redo">${IC.redo}</button></div>
      <div class="tabs" id="md"><button data-m="view">Preview</button><button data-m="edit">Edit</button></div>
      <div class="sb-ic" id="dv"><button data-d="desktop" aria-label="Computer size" title="Computer size">${IC.desk}</button><button data-d="phone" aria-label="Phone size" title="Phone size">${IC.phone}</button></div>
      <button class="btn sm" id="pub">Publish</button></div>
    <div class="sb-side"><div class="tabs" id="pn"><button data-p="chat">Chat</button><button data-p="sections">Sections</button><button data-p="style">Style</button></div><div id="sd"></div></div>
    <div class="sb-stage" id="st"><iframe id="pv" title="Site preview" sandbox="allow-scripts"></iframe><p class="sb-tip" id="tip" hidden>Click any words to change them. Click a picture to replace it.</p></div></div>`;
  $('#bk').onclick = async () => { await flush(); history.replaceState(null, '', '#/build'); home(); };
  $('#nm').onchange = (e) => { const n = e.target.value.trim(); if (n) set({ ...page, name: n }); else e.target.value = page.name; };
  $('#un').onclick = () => step(past, future); $('#re').onclick = () => step(future, past);
  $('#md').onclick = (e) => { const b = e.target.closest('button'); if (b) { mode = b.dataset.m; show(sel); tools(); } };
  $('#dv').onclick = (e) => { const b = e.target.closest('button'); if (b) { device = b.dataset.d; tools(); } };
  $('#pn').onclick = (e) => { const b = e.target.closest('button'); if (b) { panel = b.dataset.p; side(); } };
  $('#pub').onclick = publish;
  show(); side(); tools();
}
function show(jump = '') { const f = $('#pv'); if (f) f.srcdoc = renderPage(page, { edit: mode === 'edit', jump }); }
function tools() {
  if (!$('#md')) return;
  $$('#md button').forEach((b) => { const on = b.dataset.m === mode; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  $$('#dv button').forEach((b) => { const on = b.dataset.d === device; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  $('#st').classList.toggle('phone', device === 'phone'); $('#tip').hidden = mode !== 'edit';
  $('#un').disabled = !past.length || working; $('#re').disabled = !future.length || working;
  if (document.activeElement !== $('#nm')) $('#nm').value = page.name;
}
// Messages from the editable preview. Only our own frame is listened to, and only known fields can change.
addEventListener('message', (e) => {
  if (!page || e.source !== $('.sb #pv')?.contentWindow || e.data?.ba !== 1 || mode !== 'edit') return;
  const m = e.data;
  if (m.t === 'sel') { sel = String(m.id); if (panel === 'sections') side(); return; }
  if (working) return toast('Wait for the current change to finish.', true);
  if (m.t === 'text') { const n = structuredClone(page); if (put(n, m.path, String(m.value))) set(n, { quiet: true }); }
  if (m.t === 'pic') swapPicture(String(m.path));
});
const PATH = /^(tagline|sections\.\d{1,2}(\.items\.\d{1,2})?(\.(title|body|text|note|word|cta|cta2|meta|per|points\.\d))?)$/;
function at(o, path) { return path.split('.').reduce((x, k) => (x && Object.hasOwn(x, k) ? x[k] : undefined), o); }
function put(o, path, val) { if (!PATH.test(path)) return false; const k = path.split('.'), last = k.pop(), t = k.length ? at(o, k.join('.')) : o; if (!t || typeof t !== 'object') return false; t[last] = val; return true; }
function swapPicture(path) {
  const spot = PATH.test(path) && at(page, path); if (!spot) return;
  const id = page.sections[+path.split('.')[1]].id;
  drawer(`<h2>Change picture</h2><div class="grid"><div class="field"><label for="up">Use your own photo</label><input class="in" type="file" id="up" accept="image/*"></div>${spot.img ? '<button class="btn ghost" id="noimg">Remove the photo</button>' : ''}<div class="field"><label>Or pick a sample picture</label><div class="sb-arts">${ART_IDS.map((a) => `<button data-a="${a}" aria-label="${esc(LIB[a][0])}" title="${esc(LIB[a][0])}"${spot.art === a ? ' class="on"' : ''}></button>`).join('')}</div></div></div>`, (el, close) => {
    $$('.sb-arts button', el).forEach((b) => { b.innerHTML = `<img src="${BASE + fileOf(b.dataset.a)}" alt="" loading="lazy">`; b.onclick = () => { change((s) => { delete s.img; delete s.alt; s.art = b.dataset.a; }); close(); }; });
    const change = (fn) => { const n = structuredClone(page), s = at(n, path); if (!s) return; fn(s); if (s.arts) { delete s.arts; } set(n, { jump: id }); };
    if ($('#noimg', el)) $('#noimg', el).onclick = () => { change((s) => { delete s.img; delete s.alt; }); close(); };
    $('#up', el).onchange = async (e) => { const f = e.target.files[0]; if (!f) return; e.target.disabled = true; try { const url = await (async () => { const b = await shrink(f); return upload(`sites/${row.id}/${uid()}.${b.type === 'image/webp' ? 'webp' : 'jpg'}`, b, b.type); })(); change((s) => { s.img = url; }); close(); } catch (x) { toast(x.message, true); e.target.disabled = false; } };
  });
}
async function shrink(file) {
  const im = await createImageBitmap(file).catch(() => { throw new Error('That file is not a picture this browser can open. Try a JPG or PNG.'); }), s = Math.min(1, 2000 / Math.max(im.width, im.height)), clear = /png|webp/.test(file.type); // keep see-through backgrounds
  const c = new OffscreenCanvas(Math.round(im.width * s), Math.round(im.height * s)); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c.convertToBlob({ type: clear ? 'image/webp' : 'image/jpeg', quality: 0.86 });
}

// ---------- side panel ----------
function side() {
  const el = $('#sd'); if (!el) return; $$('#pn button').forEach((b) => { const on = b.dataset.p === panel; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  if (panel === 'chat') return chatPanel(el);
  if (panel === 'sections') return sectionPanel(el);
  stylePanel(el);
}
const NEXT = ['Make the headline shorter', 'Add a questions section', 'Try a different style', 'Make the words friendlier'];
function chatPanel(el) {
  const draft = $('#say')?.value ?? '';
  el.className = 'sb-chat';
  el.innerHTML = `<div class="sb-log" id="log" aria-live="polite">${chat.map((m) => `<div class="${m.who === 'me' ? 'me' : m.bad ? 'ai bad' : 'ai'}">${esc(m.text)}</div>`).join('')}${working ? '<div class="ai"><span class="spin"></span> Working on it</div>' : ''}</div>
    ${working ? '' : `<div class="sb-next">${NEXT.map((x) => `<button type="button">${x}</button>`).join('')}</div>`}
    <form id="cf"><label class="sr" for="say">Ask for a change</label><textarea id="say" rows="2" placeholder="Ask for a change"></textarea><button class="sb-send" aria-label="Send"${working ? ' disabled' : ''}>${IC.send}</button></form>`;
  const t = $('#say'); t.value = draft; $('#log').scrollTop = 1e6;
  $$('.sb-next button').forEach((b) => { b.onclick = () => run(b.textContent); });
  t.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('#cf').requestSubmit(); } };
  $('#cf').onsubmit = (e) => { e.preventDefault(); const q = t.value.trim(); if (q && !working) { t.value = ''; run(q); } };
}
const label = (s) => s.title || s.text || s.items?.map((i) => i.title).join(', ') || '';
function sectionPanel(el) {
  el.className = 'sb-sec';
  el.innerHTML = page.sections.map((s, i) => `<div class="sb-row${s.id === sel ? ' on' : ''}" data-i="${i}"><button class="grow" data-a="go"><b>${TYPES[s.type]}</b><small>${esc(label(s).slice(0, 60))}</small></button><button data-a="up" aria-label="Move up"${i ? '' : ' disabled'}>${IC.up}</button><button data-a="down" aria-label="Move down"${i < page.sections.length - 1 ? '' : ' disabled'}>${IC.down}</button>${trashBtn(s.id, TYPES[s.type])}</div>${s.type === 'hero' ? `<div class="sb-lay" data-i="${i}">${LAYOUTS.map((l) => `<button data-l="${l}" class="${s.layout === l ? 'on' : ''}">${{ depth: 'Object in type', float: 'Floating objects', mask: 'Photo in letters', spotlight: 'Spotlight', slices: 'Slices', tunnel: 'Photo tunnel', cinema: 'Full photo', liquid: 'Moving light', particles: 'Particles', orbit: '3D ring', split: 'Side by side', glow: 'Product glow', arch: 'Arched window', sky: 'Sky', marquee: 'Giant words', paper: 'Editorial', doors: 'Sliding doors', bento: 'Bento grid' }[l]}</button>`).join('')}</div>` : ''}`).join('')
    + `<div class="field" style="margin-top:16px"><label for="add">Add a section</label><select class="in" id="add"><option value="">Choose one</option>${Object.entries(TYPES).filter(([k]) => k !== 'hero' && !(k === 'contact' && page.sections.some((s) => s.type === 'contact'))).map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></div>`;
  const move = (n) => { if (working) toast('Wait for the current change to finish.', true); return !working && n; };
  el.onclick = (e) => {
    const lay = e.target.closest('[data-l]'); if (lay) { const n = structuredClone(page), s = n.sections[+lay.parentNode.dataset.i]; s.layout = lay.dataset.l; if (['depth', 'float'].includes(s.layout) && !s.img && !isCut(s.art) && !s.arts?.some(isCut)) { s.art = 'cup'; delete s.arts; toast('Pick a cut-out picture for this one, like a PNG with no background.'); } if (move(true)) set(n, { jump: s.id }); return; }
    const r = e.target.closest('.sb-row'); if (!r) return; const i = +r.dataset.i, s = page.sections[i], a = e.target.closest('[data-a]')?.dataset.a, del = e.target.closest('[data-del]');
    if (del) {
      if (page.sections.length < 2) return toast('A page needs at least one section.', true);
      if (!window.MI) { if (armed(del) && move(true)) { const n = structuredClone(page); n.sections.splice(i, 1); set(n); } return; }
      if (move(true)) { const before = structuredClone(page), n = structuredClone(page); n.sections.splice(i, 1); set(n); window.MI.undo({ label: `${TYPES[s.type]} removed`, onUndo: () => set(before, { jump: s.id }) }); }
      return;
    }
    if (a === 'go') { sel = s.id; show(sel); side(); }
    if ((a === 'up' || a === 'down') && move(true)) { const n = structuredClone(page), j = i + (a === 'up' ? -1 : 1); [n.sections[i], n.sections[j]] = [n.sections[j], n.sections[i]]; sel = s.id; set(n, { jump: s.id }); }
  };
  // Drag a section up or down the list to move it on the page. The first section stays the hero.
  window.MI?.sortable(el, {
    items: '.sb-row',
    onEnd: (item) => {
      const order = [...el.querySelectorAll('.sb-row')].map((r) => +r.dataset.i);
      if (order.every((x, k) => x === k)) return;
      if (!move(true)) return sectionPanel(el);
      const n = structuredClone(page); n.sections = order.map((x) => structuredClone(page.sections[x]));
      if (page.sections[0]?.type === 'hero' && n.sections[0].type !== 'hero') { toast('The hero stays at the top.', true); return sectionPanel(el); }
      sel = page.sections[+item.dataset.i].id; set(n, { jump: sel });
    },
  });
  $('#add').onchange = (e) => {
    const k = e.target.value; if (!k || !move(true)) return;
    if (page.sections.length >= MAX_SECTIONS) return toast('That is the most sections a page can hold.', true);
    const donor = TEMPLATES.flatMap((t) => t.page.sections).find((s) => s.type === k), n = structuredClone(page), s = cleanSection({ ...structuredClone(donor), id: newId() });
    const c = n.sections.findIndex((x) => x.type === 'contact'); n.sections.splice(c > -1 ? c : n.sections.length, 0, s); sel = s.id; set(n, { jump: s.id }); toast('Added with sample words. Change them before you publish.');
  };
}
function stylePanel(el) {
  el.className = 'sb-sty'; el.onclick = null;
  el.innerHTML = `<div class="sb-ths">${Object.entries(THEMES).map(([k, t]) => `<button data-t="${k}" class="${!page.colors && page.theme === k ? 'on' : ''}" style="background:${t.bg};color:${t.ink}"><b style='font-family:${t.fd};font-weight:${t.dw}'>${esc(t.label)}</b><span>${[t.ac, t.alt, t.soft].map((c) => `<i style="background:${c}"></i>`).join('')}</span></button>`).join('')}</div>
    <div class="field"><label for="fo">Lettering</label><select class="in" id="fo"><option value="">The style's own</option>${[...new Map(Object.entries(FONTS).map(([k, f]) => [f.label, k]))].sort().map(([l, k]) => `<option value="${k}"${page.font && FONTS[page.font].label === l ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></div>
    <div class="field"><label>Page and text colours</label><div class="row"><input type="color" class="sb-cl" id="cb" aria-label="Page colour" value="${themeOf(page).bg}"><input type="color" class="sb-cl" id="ci" aria-label="Text colour" value="${themeOf(page).ink}"></div></div>
    <div class="field"><label for="ac">Main colour</label><div class="row"><input type="color" id="ac" value="${themeOf(page).ac}">${page.accent ? '<button class="btn ghost sm" id="acx">Use the style\'s own</button>' : ''}</div></div>
    <div class="field"><label>Scroll motion</label><div class="tabs" id="mo">${[['full', 'Full'], ['calm', 'Calm'], ['off', 'Off']].map(([k, l]) => `<button data-k="${k}" class="${page.motion === k ? 'on' : ''}">${l}</button>`).join('')}</div></div>
    ${[['email', 'Email for the contact form', 'email'], ['phone', 'Phone', 'tel'], ['address', 'Address', 'text'], ['cta', 'Button at the top', 'text'], ['tagline', 'Line in the footer', 'text']].map(([k, l, t]) => `<div class="field"><label for="f-${k}">${l}</label><input class="in" id="f-${k}" type="${t}" value="${esc(page[k])}"></div>`).join('')}`;
  const ok = () => { if (working) toast('Wait for the current change to finish.', true); return !working; };
  $$('.sb-ths button').forEach((b) => { b.onclick = () => ok() && set({ ...page, theme: b.dataset.t, accent: '', colors: null, font: '' }); });
  $('#fo').onchange = (e) => ok() && set({ ...page, font: e.target.value });
  const recolour = (k, v) => { if (!ok()) return; const t = themeOf(page), c = { bg: t.bg, ink: t.ink, ac: t.ac, pn: t.pn, g1: t.glow[1], g2: t.glow[2], g3: t.glow[3], r: t.r, [k]: v }; set({ ...page, colors: c }); if (themeOf(page).ink !== c.ink) toast('That text would be too hard to read, so a clearer colour is used.'); };
  $('#cb').onchange = (e) => recolour('bg', e.target.value); $('#ci').onchange = (e) => recolour('ink', e.target.value);
  $('#ac').onchange = (e) => ok() && set({ ...page, accent: e.target.value }); if ($('#acx')) $('#acx').onclick = () => ok() && set({ ...page, accent: '' });
  $('#mo').onclick = (e) => { const b = e.target.closest('button'); if (b && ok()) set({ ...page, motion: b.dataset.k }); };
  for (const k of ['email', 'phone', 'address', 'cta', 'tagline']) $('#f-' + k).onchange = (e) => ok() && set({ ...page, [k]: e.target.value });
}

// ---------- AI ----------
const PICS = ART_IDS.map((a) => `${a} (${LIB[a][0]})`).join(', ');
const SHAPES = `Section types and their fields:
- hero: layout, title, body (1-2 sentences), cta, cta2, art. Layouts:
  "cinema" full-screen photo with giant type over it: food, places, homes, flowers, people. The best default for a local business. title 3-5 words
  "depth" one object breaking through one giant line: title is 1-2 short words, 14 letters at most; art must be one of ${ART_IDS.filter(isCut).join(', ')}. Only when that object really is what they sell
  "liquid" slow moving light in the page colours: software, music, events, anything without a photo. title 2-5 words
  "particles" a turning field of points: AI, data, science, finance. title 3-6 words
  "float" cut-out objects floating around a big centred headline: playful food and product shops. arts: 1-4 of the same cut-out names. title 3-5 words
  "mask" a landscape or place seen inside one giant word that zooms open: travel, places, events. title is ONE word of 3-6 letters, with art
  "spotlight" one photo with a second one revealed under the cursor: before and after, day and night. art, and arts with exactly one other picture of the same thing. Only house_day with house pairs up in the library
  "slices" a photo that arrives in vertical strips: salons, fashion, studios
  "tunnel" flying through photos: photographers, portfolios. arts: 8-10 picture names. title 2-3 words
  "orbit" a 3D ring of pictures: studios, portfolios, shops with many things. arts: 6-10 picture names
  "split" type beside a tall photo
  "glow" a product photo on a glowing stage with one giant outlined word behind it: products, beauty, drinks, jewellery, cars, studios. word: 1 word, 4-8 letters
  "arch" a photo that settles into an arched window beside the headline: bakeries, florists, yoga, hotels, boutiques, calm services
  "sky" a wide photo under soft drifting cloud, centred headline: places, stays, venues, counselling, wellness, property
  "marquee" giant words running sideways behind a tilted photo card: loud shops, food counters, gyms, sales. word: 1-2 short words
  "paper" a clean headline over a wide photo with a hand-drawn line: trades, clinics, firms, cafés. arts: 1 more picture for a small inset card
  "doors" a photo that slides open like two doors onto one giant word: trades, travel, moving, events. word: 1 word, 4-8 letters
  "bento" a grid of tiles: headline, three or four photos, the intro and the button: salons, barbers, restaurants, studios. arts: 3 more picture names
- scene: title (2-6 words), body, art. A photo that opens to full screen while scrolling. Use one or two per page
- drift: title, arts (6-8 picture names). Two rows of photos sliding past each other
- statement: text (12-26 words, one clear idea), note
- panels: title, items [{title (1-2 words), body, art}] 3-5 tall photos that open one at a time
- stack: title, items [{title, body, art}] 2-4 full-screen photo cards that stack
- rail: title, items [{title, body, meta, art}] 4-6 photos that move sideways: products, rooms, work
- feature: title, body, art, flip (true or false)
- grid: title, items [{title, body, art}] 4-6 features; give art to the first only
- steps: title, items [{title, body}] 3-5, only for things that happen in order
- list: title, note, items [{title, body, meta, art}] menus, prices, timetables; meta is the price or time; art shows on hover
- plans: title, items [{title, meta (price), per, body, points [..], cta}] 2-3
- ticker: items [{title}] 4-7 items of 1-3 words
- faq: title, items [{title (question), body (answer)}]
- bento: title, body, items [{title, body, meta, art}] 4-6 tiles of different sizes; give art to about half
- marquee: items [{title, art}] 3-6 words of 1-2 words each, sliding past in giant type; art on one or two puts a small photo between the words
- arches: title, body, items [{title, body, meta, art}] 2-4 photos in arched windows: rooms, spaces, collections
- columns: title, body, items [{title (short caption), art}] 6-9 photos in three columns that move at different speeds
- contact: title (2-4 words), body, cta (always last)`;
const RULES = `The standard is a site a top studio would put in its portfolio. That means:
- One idea per screen, very short headlines, and pictures doing the work. At least half the sections carry art.
- A dramatic order: strong hero, then a statement or a scene, then the useful part (menu, prices, times), then contact. Never two plain text sections in a row.
- Concrete words only this business could say. If a line would fit any company, rewrite it.
Rules:
- Use only facts the person gave. Never invent reviews, quotes, awards, years in business, customer numbers, statistics, staff names, addresses, phone numbers or emails. Never invent a price: leave "meta" out if none was given.
- If a list needs facts you do not have, choose another section type.
- Sentence case. Canadian spelling. No exclamation marks, no emoji, no hype words such as elevate, seamless, unlock, transform, world-class, experience.
- art must be one of: ${PICS}. Use one only if it honestly fits the business; otherwise leave art out and the page draws moving light instead. Do not repeat a picture in the same section.
- theme must be one of: ${Object.entries(THEMES).map(([k, t]) => `${k} (${t.label})`).join(', ')}.
- font must be one of: ${Object.entries(FONTS).map(([k, f]) => `${k} (${f.label})`).join(', ')}. Leave it empty to use the theme's own.
- colors is a palette made for this business: bg page, ink text (strong contrast with bg), ac the loud colour, pn a second surface, g1 to g3 colours for the moving light. Choose from the subject itself, like its materials, produce or place. Avoid cream with brown, and black with neon. Leave colors out to use the theme's own.
- The page must be original. Never copy a real company's name, slogan, text or look, unless it is the person's own business.`;
const ID_NOTE = 'Return ONLY one JSON object, no markdown.';
async function run(ask, fresh = false) {
  if (working) return;
  const r = row, before = page, first = fresh || (!chat.some((m) => m.who === 'me') && !!r.brief?.template && !past.length && ask.length > 45); // a short first request on a template is an edit, not a rewrite
  const history = chat.filter((m) => !m.bad).slice(-6).map((m) => `${m.who === 'me' ? 'Person' : 'You'}: ${m.text}`).join('\n');
  working = true; panel = 'chat'; say('me', ask); tools();
  try {
    const whole = `{"reply":"one or two short sentences on what you made and what to add next","name":"the business name, or a short made-up working name if none was given","theme":"","font":"","colors":{"bg":"#","ink":"#","ac":"#","pn":"#","g1":"#","g2":"#","g3":"#"},"cta":"","tagline":"","email":"only if given","phone":"only if given","address":"only if given","seo":{"title":"","description":""},"sections":[...]}`;
    let sys, prompt;
    if (fresh) { sys = `You design one-page websites for Brass Awning. ${ID_NOTE}\n\n${SHAPES}\n\nShape: ${whole}\nUse 10 to 13 sections: hero first, contact last, and an order that suits this business. Vary the types, and put a picture section between text sections.\n\n${RULES}`; prompt = `Build a website for this request:\n${ask}`; }
    else if (first) { sys = `You rewrite a website template for a real business. ${ID_NOTE}\n\n${SHAPES}\n\nShape: ${whole}\nKeep the theme and most of the section order. Replace every sample name, price, time and claim. Drop or swap a section when the person gave no facts for it.\n\n${RULES}`; prompt = `Template:\n${JSON.stringify(slim(before))}\n\nThe person says:\n${ask}`; }
    else { sys = `You change an existing one-page website. ${ID_NOTE}\n\n${SHAPES}\n\nShape: {"reply":"one short sentence on what changed, or a question if the request is unclear","set":{"name","theme","colors","font","accent" (hex),"motion" ("full","calm","off"),"cta","tagline","email","phone","address"},"ops":[{"op":"update","id":"","fields":{}},{"op":"add","after":"section id, or \\"start\\"","section":{}},{"op":"remove","id":""},{"op":"move","id":"","after":""}]}\nLeave out "set" or "ops" if unused. In "fields", give only what changes; if "items" changes, give the full list and keep the others word for word. Change only what was asked.\n\n${RULES}`; prompt = `Current page:\n${JSON.stringify(slim(before))}\n\n${history ? `Earlier:\n${history}\n\n` : ''}Change requested: ${ask}`; }
    const out = parseJSON(await ai(sys, prompt, { json: true, max: fresh || first ? 9000 : 7000 }));
    if (row !== r) return; // another site was opened while the AI was working
    let next;
    if (fresh || first) {
      if (!Array.isArray(out.sections)) throw new Error('The AI answer was incomplete. Send it again.');
      const old = new Map(before.sections.map((s) => [s.type, s]));
      next = clean({ ...out, theme: THEMES[out.theme] ? out.theme : before.theme, motion: before.motion, email: out.email || '', sections: out.sections.map((s) => ({ ...(s?.type === 'hero' && !fresh ? { layout: old.get('hero')?.layout } : {}), ...s })) });
      if (next.sections.length < 3) throw new Error('The AI answer was incomplete. Send it again.');
    } else next = applyOps(before, out);
    const same = JSON.stringify(next) === JSON.stringify(before);
    working = false; if (!same) set(next, { jump: fresh || first ? '' : changed(before, next) });
    say('ai', String(out.reply || (same ? 'I could not find anything to change for that. Can you say it another way?' : 'Done.')).slice(0, 500));
  } catch (e) { working = false; if (row === r) say('ai', /JSON|Unexpected|usable/.test(e.message) ? 'The AI sent back something I could not read. Nothing was changed. Send it again.' : e.message, true); else toast(e.message, true); }
  if (row === r) tools();
}
const slim = (p) => ({ ...p, sections: p.sections.map((s) => ({ ...s, img: s.img ? 'photo' : undefined, items: s.items?.map((i) => ({ ...i, img: i.img ? 'photo' : undefined })) })) });
function changed(a, b) { return b.sections.find((s) => JSON.stringify(a.sections.find((x) => x.id === s.id)) !== JSON.stringify(s))?.id ?? ''; }
function applyOps(p, out) {
  const n = structuredClone(p), S = n.sections;
  for (const k of ['name', 'theme', 'accent', 'motion', 'cta', 'tagline', 'email', 'phone', 'address']) if (typeof out.set?.[k] === 'string') n[k] = out.set[k];
  if (out.set?.theme && THEMES[out.set.theme]) { if (!out.set.accent) n.accent = ''; n.colors = null; n.font = ''; }
  if (out.set?.colors && typeof out.set.colors === 'object') n.colors = { ...(n.colors ?? {}), ...out.set.colors };
  if (typeof out.set?.font === 'string') n.font = out.set.font;
  const place = (s, after) => { const i = after === 'start' ? 0 : S.findIndex((x) => x.id === after) + 1; const c = S.findIndex((x) => x.type === 'contact'); S.splice(i || after === 'start' ? i : c > -1 ? c : S.length, 0, s); };
  for (const o of (Array.isArray(out.ops) ? out.ops : []).slice(0, 20)) {
    const i = S.findIndex((s) => s.id === o?.id), s = S[i];
    if (o?.op === 'update' && s && o.fields && typeof o.fields === 'object') {
      const f = { ...o.fields }; delete f.id; delete f.type; delete f.img; // the owner's photos are kept unless they remove them
      if (Array.isArray(f.items)) { const pics = new Map((s.items ?? []).map((x) => [x.title, x])); f.items = f.items.map((x, j) => { const y = typeof x === 'string' ? { title: x } : { ...x }, old = pics.get(y.title) ?? s.items?.[j]; delete y.img; return old?.img ? { ...y, img: old.img, alt: old.alt } : y; }); }
      const c = cleanSection({ ...s, ...f, id: s.id }); if (c) S[i] = c;
    }
    if (o?.op === 'add') { const c = cleanSection({ ...(o.section ?? {}), id: newId() }); if (c && S.length < 16) { delete c.img; place(c, o.after); } }
    if (o?.op === 'remove' && s && S.length > 1) S.splice(i, 1);
    if (o?.op === 'move' && s && o.after !== s.id) { S.splice(i, 1); place(s, o.after); }
  }
  return clean(n);
}
function say(who, text, bad = false) { chat.push({ who, text, ...(bad ? { bad } : {}) }); if (panel === 'chat') side(); save(); }

// ---------- publish ----------
function publish() {
  const samples = [page.email.endsWith('@example.com') && 'the contact email is still a sample', !page.email && page.sections.some((s) => s.type === 'contact') && 'the contact form has no email to send to', TEMPLATES.some((t) => t.page.name === page.name) && 'the name is still the template\'s', pictures(page).length && `${pictures(page).length} sample ${pictures(page).length === 1 ? 'picture is' : 'pictures are'} still on the page, so swap in real photos of the business`].filter(Boolean);
  const name = (row.repo?.split('/')[1]) ?? page.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  drawer(`<h2>Publish</h2><div class="grid">${samples.length ? `<div class="note warn">Before you publish: ${esc(samples.join(', and '))}.</div>` : ''}
    <div class="card"><h2>GitHub Pages</h2><p class="small muted">Puts the site in one of your GitHub repos and turns on its free address. If the repo already has an index.html, it is replaced.</p><div class="field"><label for="rp">Repo name</label><input class="in" id="rp" value="${esc(name || 'site')}"></div><button class="btn" id="gh" style="margin-top:12px">Publish to GitHub ${ARROW}</button><div id="ok" class="small" style="margin-top:10px">${row.repo ? `Last published to <a href="https://github.com/${esc(row.repo)}" target="_blank" rel="noopener">${esc(row.repo)}</a>` : ''}</div></div>
    <div class="card"><h2>Download</h2><p class="small muted">A zip with the page and its pictures. Works on any host.</p><button class="btn ghost" id="dl">Download the site</button></div></div>`, (el) => {
    $('#dl', el).onclick = async (e) => {
      const b = e.currentTarget; busy(b, true, 'Packing');
      try {
        if (!window.JSZip) await new Promise((ok, no) => { const x = document.createElement('script'); x.src = 'https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js'; x.onload = ok; x.onerror = () => no(new Error('The zip tool could not load. Check your connection.')); document.head.append(x); });
        const z = new window.JSZip(); for (const [n, c] of Object.entries(await packed(page))) c.startsWith('base64:') ? z.file(n, c.slice(7), { base64: true }) : z.file(n, c);
        const a = document.createElement('a'); a.href = URL.createObjectURL(await z.generateAsync({ type: 'blob' })); a.download = `${name || 'site'}.zip`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      } catch (x) { toast(x.message, true); } busy(b, false);
    };
    $('#gh', el).onclick = async (e) => {
      const b = e.currentTarget, r = row, repo = $('#rp', el).value.trim(); if (!repo) return toast('Name the repo first.', true);
      busy(b, true, 'Publishing');
      try {
        await flush(); const files = await packed(page);
        const d = await api('github', 'push', { repo, files, description: `${page.name}: website by Brass Awning`, message: `Website for ${page.name}` });
        await sb.from('ba_sites').update({ repo: d.repo, status: 'shipped' }).eq('id', r.id); r.repo = d.repo;
        $('#ok', el).innerHTML = `Published to <a href="${esc(d.url)}" target="_blank" rel="noopener">${esc(d.repo)}</a>${d.pages ? `. It will be live in a minute or two at <a href="${esc(d.pages)}" target="_blank" rel="noopener">${esc(d.pages)}</a>` : ''}`; toast('Published.');
      } catch (x) { toast(x.message, true); }
      busy(b, false);
    };
  });
}
