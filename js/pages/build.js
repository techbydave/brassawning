import { sb, api, aiStream, esc, header, toast, busy, upload, uid, ago, setupNote, ARROW, $, trashBtn, armed, removeFolder } from '../core.js?v=8';

const SITE_SYSTEM = `You are the design lead of Brass Awning, a web studio known for distinctive, conversion-focused small-business websites. You write one complete, production-ready website as a single HTML file.

Output rules:
- Output ONLY the HTML document, starting with <!doctype html> and ending with </html>. No markdown fences, no commentary.
- Everything inline: one <style> and one <script>. Google Fonts <link> is allowed. No frameworks, no external JS.
- Mobile-first and responsive down to 360px. Keyboard focus visible, real <button>/<a>/<label>, alt text, 4.5:1 contrast, prefers-reduced-motion respected.
- SEO: <title>, meta description, Open Graph tags, canonical if a domain is given, and schema.org LocalBusiness (or the right subtype) JSON-LD with the real name, address, phone, hours and price range.
- Use ONLY facts from the brief. Where something is missing, write a clear placeholder like [YOUR PHONE] instead of inventing it. No lorem ipsum, no fake reviews or testimonials, no made-up awards or numbers.
- Use the photo URLs given, exactly, with descriptive alt text and loading="lazy" below the fold. If none are given, design with type, colour and shape instead of stock images.
- Sections that a small business actually needs: hero with one clear action, services or menu with prices if given, about, hours and location (with a Google Maps link built from the address), contact or booking form (mailto: or a clear placeholder action), and a footer with the business details.
- Design: commit to one look that fits THIS business (its industry, city, customers). Choose typefaces deliberately (one or two families), a small palette of 4-6 colours, generous spacing, and one memorable moment (an interactive or animated detail) rather than effects everywhere. Avoid generic AI looks: no purple gradients, no emoji icons, no identical card grids everywhere, no all-caps eyebrow labels above every heading.
- Smooth, tasteful scroll reveals and hover states in plain CSS/JS.
- Keep it under about 1,400 lines.`;

const DASH_SYSTEM = `You build the owner's dashboard for a small-business website, as ONE complete HTML file (start <!doctype html>, end </html>, no markdown, no commentary).
- It works on its own right away: data is kept in the browser (localStorage) and seeded with a few clearly marked example rows the owner can delete.
- Pages in a side menu (a top bar on phones): Overview (today's numbers), Bookings or Orders (approve, decline, mark done), Messages (from the contact form), Services or Menu with prices (add, edit, hide, mark sold out), Hours, Settings.
- Use the same brand look as the site (same fonts and colours given below). Clean, fast, accessible, mobile-friendly.
- Add an "Export data" (JSON download) and "Import" button, and a note in Settings explaining that bookings and messages can be connected to a real backend (for example Supabase) later.
- Use only the business facts given; no invented numbers beyond the marked examples.`;

let cur = null; // { id, name, files, brief }
// A made-up test business for trying the builder (phone uses the 555 range reserved for fiction).
const EXAMPLE = {
  name: 'Lalibela Cuisine', type: 'Ethiopian restaurant, dine-in, takeout and catering', city: 'Danforth, Toronto',
  services: 'Doro wat (chicken stew, egg, injera) $18\nVeggie combo (5 lentil and vegetable dishes) $16\nKitfo (spiced minced beef) $20\nTibs (sautéed beef or lamb) $19\nShiro (chickpea stew) $14\nCoffee ceremony for 2–4 people $12\nCatering for 20+ guests, from $22 per person\nGroup bookings for 8 or more',
  phone: '(416) 555-0142', email: 'hello@lalibelacuisine.ca', address: '1024 Danforth Ave, Toronto, ON',
  hours: 'Mon–Sat 11am–10pm, Sun closed', domain: 'lalibelacuisine.ca',
  style: 'Warm and family-run. Colours from woven injera baskets: deep red, saffron yellow, warm brown and cream. Big food photos, a clear menu with prices, a booking request form for large groups and a catering enquiry form.',
};
const W = { brief: {} };

export async function render(v) {
  v.innerHTML = header('Site <em>builder.</em>', 'Describe the business, add photos, and Claude builds the website and its owner dashboard.') + `
  <div class="grid" style="grid-template-columns:minmax(0,420px) minmax(0,1fr);align-items:start" id="bwrap">
    <div class="card" id="form">
      <form class="grid" id="bf">
        <div class="row" style="justify-content:space-between"><span class="small muted">New site</span><button type="button" class="btn ghost sm" id="ex">Fill example</button></div>
        <div class="field"><label for="b-name">Business name</label><input class="in" id="b-name" required placeholder="Lalibela Cuisine"></div>
        <div class="grid g2"><div class="field"><label for="b-type">What they do</label><input class="in" id="b-type" placeholder="Ethiopian restaurant"></div>
        <div class="field"><label for="b-city">City / area</label><input class="in" id="b-city" placeholder="Danforth, Toronto"></div></div>
        <div class="field"><label for="b-services">Services, menu or products (with prices)</label><textarea class="in" id="b-services" placeholder="Doro wat $18&#10;Veggie combo $16&#10;Catering for 20+"></textarea></div>
        <div class="grid g2"><div class="field"><label for="b-phone">Phone</label><input class="in" id="b-phone"></div><div class="field"><label for="b-email">Email</label><input class="in" id="b-email"></div></div>
        <div class="field"><label for="b-address">Address</label><input class="in" id="b-address"></div>
        <div class="field"><label for="b-hours">Hours</label><input class="in" id="b-hours" placeholder="Mon–Sat 11am–10pm, Sun closed"></div>
        <div class="field"><label for="b-domain">Domain (if they have one)</label><input class="in" id="b-domain" placeholder="lalibelacuisine.ca"></div>
        <div class="field"><label for="b-style">Look and feel</label><textarea class="in" id="b-style" style="min-height:80px" placeholder="Warm, family-run, colours from their injera baskets; booking for large groups"></textarea><span class="hint">Mention colours, a site you like, or a mood. Leave blank and Claude picks one that fits.</span></div>
        <div class="field"><label for="b-photos">Photos</label><input class="in" type="file" id="b-photos" accept="image/*" multiple><span class="hint" id="ph-hint">Up to 8. They're resized and stored with the site.</span></div>
        <label class="row small"><input type="checkbox" id="b-dash" checked> Also build the owner dashboard</label>
        <label class="row small"><input type="checkbox" id="b-best"> Best quality (slower, uses Claude Opus)</label>
        <button class="btn lunar" id="go" style="height:50px">Build the website ${ARROW}</button>
      </form>
      <div style="margin-top:22px"><h2 style="font-size:16px;margin:0 0 8px">Past builds</h2><div class="list" id="past"></div></div>
    </div>
    <div class="grid" id="out"><div class="card"><div class="empty" style="padding:80px 10px">Your site appears here as it's written.</div></div></div>
  </div>`;
  if (innerWidth < 1000) $('#bwrap').style.gridTemplateColumns = '1fr';
  $('#bf').onsubmit = (e) => { e.preventDefault(); build(); };
  $('#ex').onclick = () => {
    Object.entries(EXAMPLE).forEach(([k, val]) => { const el = $('#b-' + k); if (el) el.value = val; });
    toast('Example filled in. Add photos if you like, then press Build.'); $('#go').focus();
  };
  past();
}

async function past() {
  const { data } = await sb.from('ba_sites').select('id,name,status,repo,created_at').order('created_at', { ascending: false }).limit(12);
  $('#past').innerHTML = (data ?? []).map((s) => `<div class="item clickable" data-id="${s.id}" role="button" tabindex="0"><div class="grow"><div class="t">${esc(s.name)}</div><div class="s">${ago(s.created_at)}${s.repo ? ' · ' + esc(s.repo) : ''}</div></div><span class="chip ${s.status === 'ready' ? 'ok' : ''}">${esc(s.status === 'building' && Date.now() - Date.parse(s.created_at) < 15 * 60e3 ? 'building…' : s.status)}</span>${s.status === 'building' && Date.now() - Date.parse(s.created_at) < 15 * 60e3 ? '' : trashBtn(s.id, s.name)}</div>`).join('') || '<div class="small muted">Nothing yet.</div>';
  $('#past').onclick = async (e) => {
    const del = e.target.closest('[data-del]');
    if (del) {
      e.stopPropagation(); if (!armed(del)) return;
      del.disabled = true;
      await removeFolder(`sites/${del.dataset.del}`); // photos uploaded for this build (a pushed GitHub repo is left alone)
      const { error } = await sb.from('ba_sites').delete().eq('id', del.dataset.del);
      if (error) { del.disabled = false; return toast(error.message, true); }
      if (cur?.id === del.dataset.del) { cur = null; $('#out').innerHTML = `<div class="card"><div class="empty" style="padding:80px 10px">Your site appears here as it's written.</div></div>`; }
      toast('Deleted.'); return past();
    }
    const it = e.target.closest('[data-id]'); if (!it) return; const { data: s } = await sb.from('ba_sites').select('*').eq('id', it.dataset.id).single(); cur = s; show(); };
}

async function resize(file) {
  const img = await createImageBitmap(file); const s = Math.min(1, 1800 / Math.max(img.width, img.height));
  const c = new OffscreenCanvas(Math.round(img.width * s), Math.round(img.height * s)); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return await c.convertToBlob({ type: 'image/jpeg', quality: 0.84 });
}
const htmlOf = (t) => { const a = t.search(/<!doctype html/i); const s = a >= 0 ? t.slice(a) : t; const b = s.lastIndexOf('</html>'); return b >= 0 ? s.slice(0, b + 7) : s; };

async function build() {
  const g = (id) => $(id).value.trim();
  const brief = { name: g('#b-name'), type: g('#b-type'), city: g('#b-city'), services: g('#b-services'), phone: g('#b-phone'), email: g('#b-email'), address: g('#b-address'), hours: g('#b-hours'), domain: g('#b-domain'), style: g('#b-style'), dashboard: $('#b-dash').checked };
  if (!brief.name) return toast('Add the business name.', true);
  const btn = $('#go'); busy(btn, true, 'Building');
  try {
    const { data: row, error } = await sb.from('ba_sites').insert({ name: brief.name, brief, status: 'building' }).select().single();
    if (error) throw error;
    cur = { ...row, files: {} };
    const files = [...$('#b-photos').files].slice(0, 8), photos = [];
    for (const [i, f] of files.entries()) { $('#ph-hint').textContent = `Uploading photo ${i + 1} of ${files.length}…`; photos.push(await upload(`sites/${row.id}/photo-${i + 1}.jpg`, await resize(f), 'image/jpeg')); }
    brief.photos = photos; $('#ph-hint').textContent = 'Up to 8. They\'re resized and stored with the site.';
    show(true);
    const model = $('#b-best').checked ? 'best' : 'fast';
    const prompt = `Build the website for this business.\n\n${Object.entries(brief).filter(([k, x]) => x && k !== 'dashboard').map(([k, x]) => `${k}: ${Array.isArray(x) ? x.join('\n') : x}`).join('\n')}\n\nBuilt by Brass Awning (brassawning.com): add a small, tasteful "Site by Brass Awning" credit link in the footer.`;
    cur.files['index.html'] = htmlOf(await streamInto('index.html', SITE_SYSTEM, prompt, model));
    if (brief.dashboard) {
      const css = (cur.files['index.html'].match(/<style[\s\S]*?<\/style>/i)?.[0] ?? '').slice(0, 3000);
      const fonts = (cur.files['index.html'].match(/<link[^>]+fonts\.googleapis[^>]+>/gi) ?? []).join('\n');
      cur.files['dashboard.html'] = htmlOf(await streamInto('dashboard.html', DASH_SYSTEM, `Business facts:\n${JSON.stringify({ ...brief, photos: undefined })}\n\nBrand to match (fonts and the start of the site's CSS):\n${fonts}\n${css}`, model));
    }
    cur.files['README.md'] = `# ${brief.name}\n\nWebsite built with the Brass Awning dashboard.\n\n- \`index.html\`: the website\n${brief.dashboard ? '- `dashboard.html`: the owner dashboard (works in the browser; connect a backend later)\n' : ''}\nHost it free on GitHub Pages: Settings > Pages > Deploy from branch > main.\n`;
    await sb.from('ba_sites').update({ files: cur.files, status: 'ready', updated_at: new Date().toISOString() }).eq('id', cur.id);
    cur.status = 'ready'; toast('Website ready.'); show(); past();
  } catch (e) {
    toast(e.message, true); if (cur?.id) await sb.from('ba_sites').update({ status: 'failed', files: cur.files ?? {} }).eq('id', cur.id);
    $('#out').insertAdjacentHTML('afterbegin', setupNote(e));
  }
  busy(btn, false);
}

let tab = 'index.html';
async function streamInto(file, system, prompt, model) {
  tab = file; show(true);
  let last = 0, txt = '';
  try {
    txt = await aiStream({ system, prompt, model, max: 30000 }, (t) => {
      txt = t; $('#gen-n') && ($('#gen-n').textContent = `${file}: ${Math.round(t.length / 1000)}k characters written…`);
      if (Date.now() - last > 1800) { last = Date.now(); const f = $('#pv'); if (f) f.srcdoc = htmlOf(t); }
    });
  } catch (e) { if (!txt) throw e; toast('The connection dropped; finishing the page…', true); }
  if (!/<\/html>\s*$/i.test(htmlOf(txt))) txt = await finish(txt, system, model);
  cur.files[file] = htmlOf(txt); const f = $('#pv'); if (f) f.srcdoc = cur.files[file];
  return txt;
}
async function finish(partial, system, model) {
  const cont = await aiStream({ system: system + '\nYou are continuing a file that was cut off. Output ONLY the continuation, starting exactly where it stops. Do not repeat anything.', prompt: `The file so far ends with:\n\n${partial.slice(-4000)}\n\nContinue it from exactly that point and close every open tag through </html>.`, model, max: 16000 }, null);
  return partial + cont.replace(/^```\w*\n?|```$/g, '');
}

function show(building = false) {
  const files = Object.keys(cur?.files ?? {});
  $('#out').innerHTML = `<div class="card">
    <div class="row" style="margin-bottom:12px"><h2 style="margin:0">${esc(cur?.name ?? '')}</h2><span class="spacer"></span>
      <div class="tabs" id="ftabs">${(files.length ? files : [tab]).filter((f) => f.endsWith('.html')).map((f) => `<button data-f="${f}" class="${f === tab ? 'on' : ''}">${f === 'index.html' ? 'Website' : 'Dashboard'}</button>`).join('')}</div>
      <button class="btn ghost sm" id="newtab">Open in a new tab</button></div>
    ${building ? '<div class="row small muted" style="margin-bottom:10px"><span class="spin"></span><span id="gen-n">Starting…</span></div>' : ''}
    <iframe class="preview-frame" id="pv" sandbox="allow-scripts allow-forms allow-popups allow-modals" title="Preview"></iframe></div>
    ${building ? '' : `<div class="card"><h2>Change something</h2><div class="field"><textarea class="in" id="chg" placeholder="Make the hero photo full-width, add a catering section, use a deep green instead of red…"></textarea></div>
      <div class="row" style="margin-top:10px"><button class="btn" id="apply">Apply change ${ARROW}</button></div></div>
    <div class="card"><h2>Ship it</h2><div class="grid g2">
      <div><p class="small muted" style="margin:0 0 10px">Download every file as a zip.</p><button class="btn ghost" id="zip">Download zip</button></div>
      <div><p class="small muted" style="margin:0 0 10px">Create a GitHub repo, upload the files and switch on GitHub Pages.</p>
        <div class="row"><input class="in" id="repo" style="flex:1;min-width:160px" value="${esc((cur?.repo?.split('/')[1]) ?? (cur?.name ?? 'site').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''))}" aria-label="Repo name">
        <label class="small row"><input type="checkbox" id="priv"> Private</label><button class="btn" id="push">Push to GitHub</button></div><div id="pushed" class="small" style="margin-top:8px">${cur?.repo ? `Last pushed to <a href="https://github.com/${esc(cur.repo)}" target="_blank" rel="noopener">${esc(cur.repo)}</a>` : ''}</div></div>
    </div></div>`}`;
  const pv = $('#pv'); if (cur?.files?.[tab]) pv.srcdoc = cur.files[tab];
  $('#ftabs').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; tab = b.dataset.f; show(building); };
  $('#newtab').onclick = () => { const w = open(); if (w) { w.document.open(); w.document.write(cur.files[tab] ?? ''); w.document.close(); } };
  if (building) return;
  $('#apply').onclick = async (e) => {
    const ask = $('#chg').value.trim(); if (!ask) return toast('Describe the change first.', true);
    const b = e.currentTarget; busy(b, true, 'Rewriting'); const was = cur.files[tab];
    try {
      const out = await streamInto(tab, (tab === 'index.html' ? SITE_SYSTEM : DASH_SYSTEM) + '\nYou are revising an existing file. Return the COMPLETE updated file. Change only what is asked; keep everything else exactly as it is.', `Change requested: ${ask}\n\nCurrent file:\n${was}`, $('#b-best')?.checked ? 'best' : 'fast');
      cur.files[tab] = htmlOf(out); await sb.from('ba_sites').update({ files: cur.files, updated_at: new Date().toISOString() }).eq('id', cur.id); toast('Updated.'); show();
    } catch (err) { cur.files[tab] = was; toast(err.message, true); show(); }
  };
  $('#zip').onclick = async () => {
    if (!window.JSZip) await new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js'; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
    const z = new JSZip(); for (const [p, c] of Object.entries(cur.files)) z.file(p, c);
    const a = document.createElement('a'); a.href = URL.createObjectURL(await z.generateAsync({ type: 'blob' })); a.download = `${$('#repo').value || 'site'}.zip`; a.click();
  };
  $('#push').onclick = async (e) => {
    const b = e.currentTarget; busy(b, true, 'Pushing');
    try {
      const r = await api('github', 'push', { repo: $('#repo').value, private: $('#priv').checked, files: cur.files, description: `${cur.name}: website by Brass Awning`, message: `Website for ${cur.name}` });
      await sb.from('ba_sites').update({ repo: r.repo, status: 'shipped' }).eq('id', cur.id); cur.repo = r.repo;
      $('#pushed').innerHTML = `Pushed to <a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.repo)}</a>${r.pages ? ` · live soon at <a href="${esc(r.pages)}" target="_blank" rel="noopener">${esc(r.pages)}</a>` : ''}`;
      toast('Pushed to GitHub.'); past();
    } catch (err) { toast(err.message, true); }
    busy(b, false);
  };
}
