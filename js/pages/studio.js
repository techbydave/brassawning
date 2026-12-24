import { sb, api, ai, parseJSON, esc, header, toast, busy, upload, uid, ago, fmtTime, setupNote, ARROW, $, $$, trashBtn, armed, removeFiles } from '../core.js?v=40';

const BRAND = `Brand: Brass Awning (brassawning.com, Instagram @brassawning). Dave, 19, Toronto, builds websites, online booking, Google Business Profiles, professional email, flyers and launch Reels for small businesses, by himself, start to finish. Fixed prices: Starter Website $590 one-time (up to 5 pages, Google profile, about 7 days); Business Online $1,490 one-time (up to 8 pages, booking + dashboard, professional email, flyers, about 14 days); Care Plan $59/month (hosting, small updates, monthly Google report, cancel any time). Half to start, half when happy; the client owns everything. Free 15-minute call. Real clients: Afro Continental (restaurant), RON Counselling (counselling practice), TechByDave (tech publication). Voice: plain, specific, friendly, Canadian spelling, no hype, never invent facts, numbers or testimonials.`;

const POST_SYSTEM = `${BRAND}
You design Instagram/LinkedIn posts for Brass Awning. Return ONLY JSON:
{"caption": "...", "hashtags": ["torontosmallbusiness", ...], "slides": [ {"layout": "...", "theme": "navy"|"silver", "eyebrow": "...", "title": "...", "soft": "...", "body": "...", "items": ["..."], "stat": "...", "photo": 0} ]}
Layouts: "cover" (title + soft second line; the scroll-stopper), "point" (numbered idea: title + body), "list" (title + 3-5 short items), "stat" (stat = a short big number or word like "14 DAYS" or "$590", title explains it), "quote" (title is a one-sentence statement), "photo" (uses photo index from the given photos, title over it), "cta" (title + body; ends the carousel).
Rules: titles max 7 words, soft max 5 words, body max 28 words, items max 6 words each. Alternate themes navy/silver. Carousels: start with cover, end with cta. Single photo post: one slide. Caption 2-5 short lines with a call to action (free 15-minute call, link in bio), then 5-8 hashtags in the hashtags array (no #).`;

const REEL_SYSTEM = `${BRAND}
You script and storyboard a vertical Reel (15-30 seconds) for the Brass Awning engine. Return ONLY JSON: {"caption": "...", "hashtags": [...], "lines": ["voiceover line", ...], "scenes": [ ... ]}
"lines": 4-7 short spoken lines (max 14 words each), first line is a hook, last line is a call to action ("Book a free call at brassawning dot com.").
"scenes": one scene starts at each line (field "ln" = line index, starting 0, in order); a scene may also cover several lines. The last scene is usually {"kind":"end","ln":N} (optional "lines": ["Two short","lines."]).
Timed values inside a scene can be written as {"$t":[lineIndex, fraction]} meaning that moment of that line.
Scene kinds and their fields:
- {"kind":"head","ln":0,"lines":["Line one","soft line two"],"soft":[1],"eyebrow":"optional label","y":620,"size":116}
- {"kind":"word","ln":0,"label":"two words"}  (Brass Awning wordmark squeezes into a pill with this label)
- {"kind":"photo","ln":0,"src":"storefront.jpg","label":"Short label"}  (iris opens onto a photo)
- {"kind":"chips","ln":0,"title":["Everything,","set up for you."],"soft":[1],"hot":0,"y":470,"items":[["site","Website"],["cal","Online booking"],["pin","Google profile"],["mail","Professional email"],["print","Flyers + cards"],["play","Launch videos"]],"times":[{"$t":[0,0.1]}, ...one per item]}  icons: site, cal, pin, mail, print, play, check, star, search, bell, chat, eye
- {"kind":"status","ln":0,"big":"14 DAYS","sub":"short line","y":1000,"steps":[["First call",0,0.3],["Launch day",1,{"$t":[0,0.7]}]]}  (one pill morphing through steps: [text, showCheck 0/1, time]; text may contain # for a 0-100 count, then add a 4th item equal to the text)
- {"kind":"card","ln":0,"name":"Starter Website","for":"Look legit online, fast.","price":349,"per":"one-time","items":["Up to 5 pages","Google profile set up"],"dark":false,"tag":"Most popular"}
- {"kind":"phone","ln":0,"src":"site-long.jpg","scroll":[0,1650,0.6,3.4]}  (phone showing a site; srcs: site-long.jpg, site-hero.jpg, phone-afro.jpg, phone-ron.jpg)
- {"kind":"dms","ln":0,"title":["Still booking","in your DMs?"],"soft":[1],"msgs":["hi r u open sat?","how much?","hello?"]}
- {"kind":"booking","ln":0,"biz":"Business name","service":"Service","times":[pick, request, notification, approve]}  (4 timed values, usually across 3 lines)
- {"kind":"dash","ln":0,"title":["All in one","dashboard."],"soft":[1]}
- {"kind":"search","ln":0,"query":"barber near me","ask":["Do you","show up?"],"askAt":{"$t":[1,0]},"y":280}
- {"kind":"profile","ln":0,"name":"Business","rating":"4.8","reviews":120,"hours":"Closes 9 PM","category":"Bakery","photo":"bakery.jpg"}
- {"kind":"map","ln":0,"label":"Business · 4.8 ★"}
- {"kind":"split","ln":0,"title":["Half to start.","Half when happy."],"at2":{"$t":[0,0.55]}}
- {"kind":"bento","ln":0,"y":210,"S":272,"srcs":[9 photo names],"title":["Built for busy","owners."],"soft":[1]}
- {"kind":"dave","ln":0}  (Dave's photo with "Hi, I'm Dave.")
- {"kind":"end","ln":5,"lines":["Book a free","15-minute call."]}
Photos available: storefront.jpg, bakery.jpg, barber.jpg, barista.jpg, cafe.jpg, cafe-tall.jpg, florist.jpg, jollof.jpg, latte.jpg, owner.jpg, restaurant.jpg, salon.jpg, sday.jpg, sgold.jpg, plus any https photo URLs the user gives.
Vary scene kinds; never repeat the same kind twice in a row; keep text short. Only true facts.`;

const SIZES = { portrait: [1080, 1350], square: [1080, 1080], story: [1080, 1920] };
const VOICES = [['en-CA-LiamNeural', 'Liam (Canadian, male)'], ['en-CA-ClaraNeural', 'Clara (Canadian, female)'], ['en-US-AndrewNeural', 'Andrew (US, male)'], ['en-US-AvaNeural', 'Ava (US, female)'], ['en-GB-RyanNeural', 'Ryan (UK, male)']];
let mode = 'carousel', S = null, accounts = null;

export async function render(v) {
  v.innerHTML = header('<em>Studio.</em>', 'Photos, carousels and Reels from a prompt, in your brand, ready to post.') + `
  <div class="row" style="margin-bottom:16px"><div class="tabs" id="mode">${[['photo', 'Photo post'], ['carousel', 'Carousel'], ['reel', 'Reel']].map(([k, l]) => `<button data-m="${k}" class="${k === mode ? 'on' : ''}">${l}</button>`).join('')}</div></div>
  <div class="grid" style="grid-template-columns:minmax(0,400px) minmax(0,1fr);align-items:start" id="swrap">
    <div class="card"><form class="grid" id="sf">
      <div class="field"><label for="p">What's it about?</label><textarea class="in" id="p" placeholder="${mode === 'reel' ? 'A Reel for barbershops: stop losing bookings in DMs, show the booking flow, end with the free call' : '5 signs your restaurant needs a new website'}"></textarea></div>
      ${mode !== 'reel' ? `<div class="grid g2"><div class="field"><label for="sz">Size</label><select class="in" id="sz"><option value="portrait">Portrait 4:5</option><option value="square">Square 1:1</option><option value="story">Story 9:16</option></select></div>
        <div class="field"><label for="n">Slides</label><input class="in" id="n" type="number" min="1" max="10" value="${mode === 'photo' ? 1 : 6}" ${mode === 'photo' ? 'disabled' : ''}></div></div>
        <div class="field"><label for="ph">Your photos (optional)</label><input class="in" type="file" id="ph" accept="image/*" multiple></div>`
      : `<div class="grid g2"><div class="field"><label for="voice">Voice</label><select class="in" id="voice">${VOICES.map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></div>
        <div class="field"><label for="eng">Engine</label><select class="in" id="eng"><option value="">Brass Awning Reels</option></select></div></div>`}
      <button class="btn lunar" id="gen" style="height:50px">Create ${ARROW}</button></form>
      <div style="margin-top:22px"><h2 style="font-size:16px;margin:0 0 8px">Recent</h2><div class="list" id="recent"></div></div></div>
    <div class="grid" id="stage"><div class="card"><div class="empty" style="padding:80px 10px">Your ${mode === 'reel' ? 'Reel' : 'post'} appears here.</div></div></div>
  </div>`;
  if (innerWidth < 1000) $('#swrap').style.gridTemplateColumns = '1fr';
  $('#mode').onclick = (e) => { const b = e.target.closest('button'); if (b) { mode = b.dataset.m; S = null; render(v); } };
  $('#sf').onsubmit = (e) => { e.preventDefault(); mode === 'reel' ? makeReel() : makePost(); };
  if (mode === 'reel') sb.from('ba_engines').select('*').order('created_at').then(({ data }) => { $('#eng').innerHTML = (data ?? []).map((x) => `<option value="${x.id}" data-repo="${esc(x.repo)}" data-cmd="${esc(x.command)}">${esc(x.name)}</option>`).join(''); });
  recent();
}

async function recent() {
  const { data } = await sb.from('ba_media').select('id,kind,prompt,status,urls,created_at').order('created_at', { ascending: false }).limit(10);
  $('#recent').innerHTML = (data ?? []).map((m) => `<div class="item clickable" data-id="${m.id}" role="button" tabindex="0"><span class="chip">${m.kind}</span><div class="grow"><div class="t">${esc((m.prompt ?? '').slice(0, 60))}</div><div class="s">${ago(m.created_at)}</div></div><span class="chip ${m.status === 'posted' || m.status === 'scheduled' ? 'ok' : m.status === 'failed' ? 'bad' : ''}">${esc(m.status)}</span>${trashBtn(m.id, m.kind + ' ' + (m.prompt ?? '').slice(0, 30))}</div>`).join('') || '<div class="small muted">Nothing yet.</div>';
  $('#recent').onclick = async (e) => {
    const del = e.target.closest('[data-del]');
    if (del) {
      e.stopPropagation(); if (!armed(del)) return;
      del.disabled = true;
      const { data: m } = await sb.from('ba_media').select('*').eq('id', del.dataset.del).single();
      // a scheduled post still needs its files on the day it goes out, so only the dashboard entry goes
      if (m && m.status !== 'scheduled') {
        const sp = m.spec ?? {}, base = 'https://cumnaymqcdhfsnklcsbx.supabase.co/storage/v1/object/public/ba-media/';
        await removeFiles([m.urls, sp.photos, sp.cover, m.job ? [base + `reels/${m.job}.mp4`, base + `reels/${m.job}-cover.jpg`] : []]);
      }
      const { error } = await sb.from('ba_media').delete().eq('id', del.dataset.del);
      if (error) { del.disabled = false; return toast(error.message, true); }
      if (S?.row?.id === del.dataset.del) { S = {}; $('#stage').innerHTML = `<div class="card"><div class="empty" style="padding:80px 10px">Your ${mode === 'reel' ? 'Reel' : 'post'} appears here.</div></div>`; }
      toast(m?.status === 'scheduled' ? 'Removed from the list. The scheduled post still goes out.' : 'Deleted.'); return recent();
    }
    const it = e.target.closest('[data-id]'); if (!it) return;
    const { data: m } = await sb.from('ba_media').select('*').eq('id', it.dataset.id).single();
    S = { row: m, ...(m.spec ?? {}), urls: m.urls };
    if (m.kind === 'reel') { mode = 'reel'; showReel(); } else { mode = m.kind; showPost(); }
  };
}

// ---------------- photo + carousel ----------------
async function resize(file) {
  const img = await createImageBitmap(file); const s = Math.min(1, 1800 / Math.max(img.width, img.height));
  const c = new OffscreenCanvas(Math.round(img.width * s), Math.round(img.height * s)); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c.convertToBlob({ type: 'image/jpeg', quality: 0.86 });
}
async function makePost() {
  const prompt = $('#p').value.trim(); if (!prompt) return toast('Say what the post is about.', true);
  const b = $('#gen'); busy(b, true, 'Designing');
  try {
    const id = uid(), photos = [];
    for (const [i, f] of [...($('#ph')?.files ?? [])].slice(0, 6).entries()) photos.push(await upload(`posts/${id}/in-${i}.jpg`, await resize(f), 'image/jpeg'));
    const n = mode === 'photo' ? 1 : Math.min(10, Math.max(2, +$('#n').value || 6));
    const out = parseJSON(await ai(POST_SYSTEM, `${mode === 'photo' ? 'A single-image post' : `A carousel of exactly ${n} slides`} about: ${prompt}\n\nPhotos you can use (by index): ${photos.length ? photos.map((u, i) => `${i}`).join(', ') : 'none'}`, { max: 3000 }));
    S = { id, size: $('#sz').value, photos, slides: (out.slides ?? []).slice(0, n), caption: [out.caption, (out.hashtags ?? []).map((h) => '#' + String(h).replace(/^#/, '')).join(' ')].filter(Boolean).join('\n\n'), prompt };
    const { data } = await sb.from('ba_media').insert({ kind: mode, prompt, spec: { size: S.size, photos, slides: S.slides, caption: S.caption }, status: 'draft' }).select().single();
    S.row = data; showPost(); recent();
  } catch (e) { toast(e.message, true); $('#stage').innerHTML = setupNote(e); }
  busy(b, false);
}

const MARK = (navy) => `<svg viewBox="0 0 40 40" width="58" height="58"><defs><linearGradient id="g${navy ? 'n' : 's'}" x1="0" y1="1" x2="1" y2="0">${navy ? '<stop offset="0" stop-color="#9aa3b2"/><stop offset=".45" stop-color="#fff"/><stop offset="1" stop-color="#c6ccd6"/>' : '<stop offset="0" stop-color="#0a1124"/><stop offset="1" stop-color="#2a3a68"/>'}</linearGradient></defs><path d="M6 30A24 24 0 0 1 30 6" fill="none" stroke="url(#g${navy ? 'n' : 's'})" stroke-width="7" stroke-linecap="round"/><circle cx="31" cy="29" r="4.4" fill="${navy ? '#e9ecf1' : '#0a1124'}"/></svg>`;
function slideHTML(sl, i, total, [w, h], photos) {
  const navy = (sl.theme ?? (i % 2 ? 'silver' : 'navy')) === 'navy';
  const fg = navy ? '#f1f3f7' : '#0a1124', soft = navy ? '#8f98a8' : '#6b7486', bg = navy ? 'radial-gradient(130% 90% at 20% 8%,#1c2a52 0%,#0a1124 55%,#060b19 100%)' : 'linear-gradient(160deg,#f6f7f9 0%,#eceef2 55%,#dfe2e8 100%)';
  const e = (k, txt, style) => `<div data-k="${k}" contenteditable="true" spellcheck="false" style="${style}">${esc(txt ?? '')}</div>`;
  const photo = sl.layout === 'photo' && photos[sl.photo ?? 0];
  const pad = 96, num = total > 1 ? String(i + 1).padStart(2, '0') : '';
  const arcs = `<svg viewBox="0 0 400 400" style="position:absolute;right:-140px;top:${h * 0.12}px;width:${w * 0.8}px;height:${w * 0.8}px" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-width="22" stroke="${navy ? 'rgba(198,204,214,' : 'rgba(10,17,36,'}"><path d="M40 380A340 340 0 0 1 380 40" stroke-opacity=".12"/><path d="M130 380A250 250 0 0 1 380 130" stroke-opacity=".08"/><path d="M220 380A160 160 0 0 1 380 220" stroke-opacity=".05"/></g></svg>`;
  let inner = '';
  const T = `font:500 ${w > 1000 ? 104 : 90}px/1 Inter,sans-serif;letter-spacing:-.05em;color:${fg}`;
  if (sl.layout === 'stat') inner = e('stat', sl.stat, `font:800 ${Math.min(300, 1900 / Math.max(3, String(sl.stat ?? '').length))}px/0.85 'Archivo Cond',Inter,sans-serif;font-stretch:70%;letter-spacing:.01em;color:${fg}`) + e('title', sl.title, `margin-top:40px;font:500 60px/1.1 Inter,sans-serif;letter-spacing:-.04em;color:${soft}`);
  else if (sl.layout === 'list') inner = e('title', sl.title, T + ';font-size:84px') + `<div style="margin-top:48px;display:grid;gap:26px">${(sl.items ?? []).map((it, j) => `<div style="display:flex;gap:24px;align-items:center"><span style="width:56px;height:56px;border-radius:50%;flex:none;display:grid;place-items:center;background:${navy ? 'linear-gradient(135deg,#fff,#b3bac7)' : '#0a1124'};color:${navy ? '#0a1124' : '#fff'};font:700 26px Inter">✓</span><div data-k="items.${j}" contenteditable="true" spellcheck="false" style="font:500 46px/1.2 Inter;letter-spacing:-.02em;color:${fg}">${esc(it)}</div></div>`).join('')}</div>`;
  else if (sl.layout === 'quote') inner = `<div style="font:500 160px/0.6 Inter;color:${soft}">“</div>` + e('title', sl.title, T + ';font-size:80px;line-height:1.08');
  else if (sl.layout === 'cta') inner = MARK(navy) + e('title', sl.title, T + ';margin-top:40px') + e('body', sl.body, `margin-top:30px;font:400 40px/1.4 Inter;color:${soft}`) + `<div style="margin-top:50px;display:inline-flex;align-items:center;height:110px;padding:0 50px;border-radius:999px;background:${navy ? 'linear-gradient(135deg,#fff 0%,#d9dee6 28%,#f4f6f9 46%,#b3bac7 72%,#eef1f5 100%)' : '#0a1124'};color:${navy ? '#0a1124' : '#fff'};font:600 46px Inter;letter-spacing:-.02em">brassawning.com</div>`;
  else inner = e('title', sl.title, T) + (sl.soft ? e('soft', sl.soft, T + `;color:${soft};margin-top:6px`) : '') + (sl.body ? e('body', sl.body, `margin-top:36px;font:400 42px/1.42 Inter;color:${soft};max-width:860px`) : '');
  return `<div class="slide" data-i="${i}" style="position:relative;width:${w}px;height:${h}px;overflow:hidden;background:${photo ? `#0a1124 url('${photo}') center/cover` : bg};font-family:Inter,sans-serif">
    ${photo ? '<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(6,11,25,.1) 30%,rgba(6,11,25,.85) 100%)"></div>' : arcs}
    <div style="position:absolute;left:${pad}px;right:${pad}px;${sl.layout === 'cover' || sl.layout === 'photo' ? `bottom:${pad + 40}px` : `top:50%;transform:translateY(-50%)`}">
      ${num && sl.layout !== 'cover' && sl.layout !== 'cta' ? `<div style="font:800 110px/0.85 'Archivo Cond',Inter;font-stretch:70%;color:${navy ? '#c6ccd6' : '#2a3a68'};margin-bottom:30px">${num}</div>` : ''}
      ${sl.eyebrow ? e('eyebrow', sl.eyebrow, `font:500 34px Inter;color:${navy || photo ? '#c6ccd6' : '#2a3a68'};margin-bottom:26px`) : ''}${inner}</div>
    <div style="position:absolute;left:${pad}px;right:${pad}px;bottom:44px;display:flex;justify-content:space-between;align-items:center;font:600 30px Inter;color:${photo || navy ? '#c6ccd6' : '#4a5266'}"><span>@brassawning</span><span>${total > 1 ? `${i + 1}/${total}` : 'brassawning.com'}</span></div></div>`;
}

function showPost() {
  const [w, h] = SIZES[S.size] ?? SIZES.portrait, k = 340 / w;
  $('#stage').innerHTML = `<div class="card"><div class="row" style="margin-bottom:12px"><h2 style="margin:0">${S.slides.length > 1 ? `Carousel · ${S.slides.length} slides` : 'Photo post'}</h2><span class="spacer"></span><span class="small muted">Click any text to edit it.</span></div>
    <div class="slides">${S.slides.map((sl, i) => `<div class="slide-wrap" style="width:${w * k}px;height:${h * k}px"><div style="transform:scale(${k});transform-origin:0 0">${slideHTML(sl, i, S.slides.length, [w, h], S.photos ?? [])}</div></div>`).join('')}</div>
    <div class="row"><button class="btn ghost sm" id="redo">Try another version</button><button class="btn ghost sm" id="dl">Download images</button></div></div>
    ${postPanel(S.caption)}`;
  $$('.slide [contenteditable]').forEach((el) => el.addEventListener('input', () => {
    const i = +el.closest('.slide').dataset.i, key = el.dataset.k;
    if (key.startsWith('items.')) S.slides[i].items[+key.split('.')[1]] = el.textContent; else S.slides[i][key] = el.textContent;
  }));
  $('#redo').onclick = () => { $('#p').value = S.prompt ?? $('#p').value; makePost(); };
  $('#dl').onclick = async (e) => { busy(e.target.closest('button'), true); try { const blobs = await toPNGs(); blobs.forEach((b, i) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `brassawning-${i + 1}.png`; a.click(); }); } catch (err) { toast(err.message, true); } busy(e.target.closest('button'), false); };
  wirePost(async () => {
    const blobs = await toPNGs(), urls = [];
    for (const [i, b] of blobs.entries()) urls.push(await upload(`posts/${S.id ?? S.row.id}/slide-${i + 1}-${uid().slice(0, 6)}.png`, b, 'image/png'));
    await sb.from('ba_media').update({ urls, spec: { size: S.size, photos: S.photos, slides: S.slides, caption: S.caption } }).eq('id', S.row.id);
    return urls.map((url) => ({ url, type: 'image' }));
  });
}
async function toPNGs() {
  if (!window.html2canvas) await new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js'; s.onload = res; s.onerror = () => rej(new Error("Couldn't load the image exporter.")); document.head.appendChild(s); });
  await document.fonts.load("800 100px 'Archivo Cond'").catch(() => {});
  const [w, h] = SIZES[S.size] ?? SIZES.portrait, holder = document.createElement('div');
  holder.style.cssText = `position:fixed;left:-${w + 100}px;top:0;width:${w}px;height:${h}px;pointer-events:none`; document.body.appendChild(holder);
  const out = [];
  try {
    for (let i = 0; i < S.slides.length; i++) {
      holder.innerHTML = slideHTML(S.slides[i], i, S.slides.length, [w, h], S.photos ?? []);
      const c = await html2canvas(holder.firstElementChild, { width: w, height: h, scale: 1, useCORS: true, backgroundColor: null, logging: false });
      out.push(await new Promise((r) => c.toBlob(r, 'image/png')));
    }
  } finally { holder.remove(); }
  return out;
}

// ---------------- posting panel (shared) ----------------
function postPanel(caption) {
  return `<div class="card"><h2>Post it</h2>
    <div class="field"><label for="cap">Caption</label><textarea class="in" id="cap" style="min-height:150px">${esc(caption ?? '')}</textarea></div>
    <div class="field" style="margin-top:12px"><label>Post to</label><div class="row" id="accs"><span class="small muted"><span class="spin"></span> loading accounts</span></div></div>
    <div class="row" style="margin-top:14px"><label class="row small"><input type="radio" name="when" value="now"> Post now</label><label class="row small"><input type="radio" name="when" value="later" checked> Schedule</label>
      <input class="in" type="datetime-local" id="at" style="width:auto"></div>
    <div class="row" style="margin-top:14px"><button class="btn lunar" id="post">Schedule ${ARROW}</button><span id="posted" class="small"></span></div></div>`;
}
function nextSlot() { const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(12, 14, 0, 0); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); }
async function wirePost(getMedia, cover) {
  $('#at').value = nextSlot();
  $$('[name=when]').forEach((r) => r.onchange = () => { $('#at').disabled = r.value === 'now' && r.checked; $('#post').innerHTML = (r.value === 'now' && r.checked ? 'Post now ' : 'Schedule ') + ARROW; });
  try {
    accounts = accounts ?? (await api('social', 'accounts')).accounts;
    $('#accs').innerHTML = accounts.filter((a) => ['instagram', 'linkedin', 'facebook', 'tiktok', 'threads', 'youtube'].includes(a.platform)).map((a) => `<label class="chip" style="height:34px;cursor:pointer"><input type="checkbox" value="${esc(a.id)}" data-p="${esc(a.platform)}" ${['instagram', 'linkedin'].includes(a.platform) ? 'checked' : ''}> ${esc(a.platform)} · ${esc(a.username ?? a.name)}</label>`).join('') || '<span class="small muted">No accounts connected in Zernio.</span>';
  } catch (e) { $('#accs').innerHTML = setupNote(e); }
  $('#post').onclick = async (ev) => {
    const b = ev.currentTarget, targets = $$('#accs input:checked').map((x) => ({ accountId: x.value, platform: x.dataset.p }));
    if (!targets.length) return toast('Pick at least one account.', true);
    const now = $$('[name=when]').find((r) => r.checked)?.value === 'now';
    busy(b, true, now ? 'Posting' : 'Scheduling');
    try {
      const media = await getMedia();
      const r = await api('social', 'create', { targets, media, caption: $('#cap').value, when: now ? null : new Date($('#at').value).toISOString(), cover: cover?.() });
      await sb.from('ba_media').update({ status: now ? 'posted' : 'scheduled', zernio_post_id: r.id }).eq('id', S.row.id);
      $('#posted').innerHTML = now ? 'Sent. It appears on your accounts in a minute.' : `Scheduled for ${fmtTime(r.scheduledFor)}. <a href="#/schedule">See schedule</a>`;
      toast(now ? 'Posted.' : 'Scheduled.'); recent();
    } catch (e) { toast(e.message, true); }
    busy(b, false);
  };
}

// ---------------- reel ----------------
async function makeReel() {
  const prompt = $('#p').value.trim(); if (!prompt) return toast('Say what the Reel is about.', true);
  const b = $('#gen'); busy(b, true, 'Writing the Reel');
  try {
    const out = parseJSON(await ai(REEL_SYSTEM, `Reel about: ${prompt}`, { max: 5000 }));
    if (!Array.isArray(out.lines) || !Array.isArray(out.scenes)) throw new Error('The AI returned an incomplete Reel. Try again.');
    const opt = $('#eng').selectedOptions[0];
    S = { lines: out.lines, scenes: out.scenes, caption: [out.caption, (out.hashtags ?? []).map((h) => '#' + String(h).replace(/^#/, '')).join(' ')].filter(Boolean).join('\n\n'), voice: $('#voice').value, engine: { repo: opt?.dataset.repo === 'techbydave/brassawning' ? 'builtin' : opt?.dataset.repo ?? 'builtin', command: opt?.dataset.cmd ?? 'builtin' }, prompt };
    const { data } = await sb.from('ba_media').insert({ kind: 'reel', prompt, spec: { lines: S.lines, scenes: S.scenes, caption: S.caption, voice: S.voice, engine: S.engine }, status: 'draft' }).select().single();
    S.row = data; showReel(); recent();
  } catch (e) { toast(e.message, true); $('#stage').innerHTML = setupNote(e); }
  busy(b, false);
}

function showReel() {
  const ready = S.row?.urls?.[0];
  $('#stage').innerHTML = `<div class="card"><div class="row" style="margin-bottom:12px"><h2 style="margin:0">Reel</h2><span class="spacer"></span><span class="chip" id="rst">${esc(S.row?.status ?? 'draft')}</span></div>
    <div class="grid" style="grid-template-columns:minmax(0,1fr) auto;align-items:start;gap:20px">
      <div><div class="field"><label>Voiceover, one line per beat</label><div id="lines" class="grid" style="gap:8px">${(S.lines ?? []).map((l, i) => `<input class="in" data-l="${i}" value="${esc(l)}" aria-label="Line ${i + 1}">`).join('')}</div></div>
        <details style="margin-top:14px"><summary class="small" style="cursor:pointer">Storyboard (advanced)</summary><textarea class="in" id="scenes" style="min-height:260px;font-family:ui-monospace,monospace;font-size:12.5px;margin-top:8px">${esc(JSON.stringify(S.scenes ?? [], null, 1))}</textarea></details>
        <div class="row" style="margin-top:14px"><button class="btn" id="rend">${ready ? 'Render again' : 'Render the Reel'} ${ARROW}</button><span class="small muted" id="rmsg">Renders on GitHub Actions in about 4 to 8 minutes.</span></div></div>
      <div id="vid">${ready ? `<video class="reel" src="${esc(ready)}" controls playsinline></video>` : `<div style="width:240px;aspect-ratio:9/16;border-radius:20px;background:var(--n900);display:grid;place-items:center;color:var(--s400);font-size:13px;text-align:center;padding:20px">The video shows here when it's ready.</div>`}</div>
    </div></div>${ready ? postPanel(S.caption) : ''}`;
  $('#rend').onclick = render_;
  if (ready) wirePost(async () => [{ url: ready, type: 'video' }], () => S.row.urls[1]);
  if (S.row?.status === 'rendering' && S.row.job) poll(S.row.job);
}
async function render_(ev) {
  const b = ev.currentTarget;
  try {
    S.lines = $$('#lines input').map((x) => x.value.trim()).filter(Boolean);
    const sc = $('#scenes'); if (sc) S.scenes = JSON.parse(sc.value);
  } catch { return toast('The storyboard JSON has a mistake. Fix it or undo your edit.', true); }
  busy(b, true, 'Starting');
  try {
    const job = `${new Date().toISOString().slice(0, 10)}-${uid().slice(0, 8)}`.toLowerCase();
    const r = await api('github', 'render', { job, spec: { lines: S.lines, scenes: S.scenes }, voice: S.voice ?? 'en-CA-LiamNeural', engine: S.engine ?? { repo: 'builtin', command: 'builtin' } });
    await sb.from('ba_media').update({ status: 'rendering', job, urls: [], spec: { lines: S.lines, scenes: S.scenes, caption: S.caption, voice: S.voice, engine: S.engine, url: r.url, cover: r.cover } }).eq('id', S.row.id);
    S.row.status = 'rendering'; S.row.job = job; S.row.spec = { ...(S.row.spec ?? {}), url: r.url, cover: r.cover };
    $('#rst').textContent = 'rendering'; toast('Render started.'); poll(job);
  } catch (e) { toast(e.message, true); busy(b, false); }
}
let timer = null;
export function leave() { clearTimeout(timer); }
async function poll(job) {
  clearTimeout(timer);
  const url = S.row?.spec?.url ?? `https://cumnaymqcdhfsnklcsbx.supabase.co/storage/v1/object/public/ba-media/reels/${job}.mp4`;
  const cover = S.row?.spec?.cover ?? url.replace(/\.mp4$/, '-cover.jpg');
  try {
    const h = await fetch(url + '?t=' + Date.now(), { method: 'HEAD', cache: 'no-store' });
    if (h.ok) {
      S.row.urls = [url, cover]; S.row.status = 'ready';
      await sb.from('ba_media').update({ urls: [url, cover], status: 'ready' }).eq('id', S.row.id);
      toast('Your Reel is ready.'); showReel(); recent(); return;
    }
    const { runs } = await api('github', 'runs');
    const run = runs.find((r) => r.name === `render ${job}`);
    const m = $('#rmsg');
    if (run?.conclusion === 'failure' || run?.conclusion === 'cancelled') {
      await sb.from('ba_media').update({ status: 'failed', error: run.url }).eq('id', S.row.id);
      if (m) m.innerHTML = `The render failed. <a href="${esc(run.url)}" target="_blank" rel="noopener">See the log on GitHub</a>`; $('#rst') && ($('#rst').textContent = 'failed'); return;
    }
    if (m) m.innerHTML = `<span class="spin"></span> ${run ? (run.status === 'queued' ? 'Waiting for a GitHub runner…' : 'Rendering on GitHub…') : 'Starting…'} ${run ? `<a href="${esc(run.url)}" target="_blank" rel="noopener">Watch</a>` : ''}`;
  } catch (e) { const m = $('#rmsg'); if (m) m.textContent = e.message; }
  timer = setTimeout(() => poll(job), 15000);
}
