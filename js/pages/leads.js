import { quoteBadge, sb, api, esc, header, today, drawer, toast, busy, fmtDate, ago, ARROW, $, badge } from '../core.js?v=41';

const STAGES = [['new', 'Not called'], ['called', 'Called'], ['callback', 'Call back'], ['interested', 'Interested'], ['proposal', 'Proposal sent'], ['won', 'Won'], ['live', 'Live client'], ['lost', 'Not interested']];
const stageName = (s) => (STAGES.find((x) => x[0] === s) ?? [s, s])[1];
const stageChip = (s) => `<span class="chip ${s === 'won' || s === 'live' ? 'ok' : s === 'lost' ? 'bad' : s === 'interested' || s === 'proposal' ? 'navy' : s === 'callback' ? 'warn' : ''}">${esc(stageName(s))}</span>`;
const plus = (days) => { const d = new Date(); d.setDate(d.getDate() + days); return d.toISOString().slice(0, 10); };
const OUTCOMES = [
  ['No answer', { stage: 'called', follow_up: () => plus(2) }],
  ['Call back later', { stage: 'callback', follow_up: () => plus(3) }],
  ['Interested', { stage: 'interested', follow_up: () => plus(1) }],
  ['Sent proposal', { stage: 'proposal', follow_up: () => plus(3) }],
  ['Won the job', { stage: 'won', follow_up: () => null }],
  ['Not interested', { stage: 'lost', follow_up: () => null }],
];
let filter = 'due', q = '';

export async function render(v, args) {
  v.innerHTML = header('Calls &amp; <em>leads.</em>', 'Who to call, what happened, and when to call back.', `<button class="btn lunar" id="add">Add a lead ${ARROW}</button>`) +
    `<div id="reqs" style="margin-bottom:22px"></div>` +
    `<div class="row" style="margin-bottom:16px"><div class="tabs" id="flt">${[['due', 'To call now'], ['all', 'All'], ...STAGES].map(([k, l]) => `<button data-k="${k}" class="${k === filter ? 'on' : ''}">${l}</button>`).join('')}</div>
     <span class="spacer"></span><input class="in" id="q" placeholder="Search name, area, type" style="max-width:280px" value="${esc(q)}" aria-label="Search leads"></div>
     <div class="card scroll-x"><table class="t"><thead><tr><th>Business</th><th>Area</th><th>Rating</th><th>Phone</th><th>Stage</th><th>Next call</th></tr></thead><tbody id="rows"><tr><td colspan="6" class="empty"><span class="spin"></span></td></tr></tbody></table></div>`;
  $('#flt').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; filter = b.dataset.k; document.querySelectorAll('#flt button').forEach((x) => x.classList.toggle('on', x === b)); load(true); };
  let t; $('#q').oninput = (e) => { clearTimeout(t); t = setTimeout(() => { q = e.target.value.trim(); load(); }, 250); };
  $('#add').onclick = () => edit({});
  loadReqs();
  await load();
  if (args?.[0]) { const { data } = await sb.from('wc_leads').select('*').eq('id', args[0]).maybeSingle(); if (data) open(data); }
}

async function load(animate) {
  let qb = sb.from('wc_leads').select('*').limit(400);
  if (filter === 'due') qb = qb.not('stage', 'in', '(won,lost,live)').or(`follow_up.is.null,follow_up.lte.${today()}`);
  else if (filter !== 'all') qb = qb.eq('stage', filter);
  if (q) qb = qb.or(`name.ilike.%${q.replace(/[%,()]/g, '')}%,area.ilike.%${q.replace(/[%,()]/g, '')}%,business.ilike.%${q.replace(/[%,()]/g, '')}%`);
  const { data, error } = await qb.order('follow_up', { ascending: true, nullsFirst: false }).order('reviews', { ascending: false, nullsFirst: false });
  if (error) { $('#rows').innerHTML = `<tr><td colspan="6"><div class="note bad">${esc(error.message)}</div></td></tr>`; return; }
  if (filter === 'due') badge('leads', data.length);
  const rows = data ?? [];
  const paint = () => { $('#rows').innerHTML = rows.map((l, i) => `<tr class="clickable" data-i="${i}" data-key="${esc(l.id)}" tabindex="0">
    <td><div style="font-weight:600">${esc(l.name)}</div><div class="small muted">${esc(l.business ?? '')}</div></td>
    <td>${esc(l.area ?? '')}</td><td>${l.rating ? `${esc(l.rating)} <span class="muted small">(${l.reviews ?? 0})</span>` : '<span class="muted">–</span>'}</td>
    <td>${l.phone ? `<a class="btn sm" href="tel:${esc(l.phone.replace(/[^+\d]/g, ''))}" onclick="event.stopPropagation()">${esc(l.phone)}</a>` : '<span class="muted">–</span>'}</td>
    <td>${stageChip(l.stage)}</td><td>${l.follow_up ? (l.follow_up <= today() ? `<b>${esc(fmtDate(l.follow_up + 'T12:00'))}</b>` : esc(fmtDate(l.follow_up + 'T12:00'))) : '<span class="muted">now</span>'}</td></tr>`).join('') ||
    `<tr><td colspan="6" class="empty">${filter === 'due' ? 'Nobody to call right now.' : 'No leads here.'}</td></tr>`; };
  animate && window.MI ? window.MI.flip('#rows', paint) : paint();
  $('#rows').onclick = (e) => { const tr = e.target.closest('tr[data-i]'); if (tr) open(rows[+tr.dataset.i]); };
  $('#rows').onkeydown = (e) => { if (e.key === 'Enter') e.target.closest('tr[data-i]')?.click(); };
}

async function open(l) {
  const { data: calls } = await sb.from('ba_calls').select('*').eq('lead_id', l.id).order('created_at', { ascending: false }).limit(20);
  drawer(`<h2 style="margin:0;font-size:26px;letter-spacing:-.03em">${esc(l.name)}</h2>
    <p class="muted" style="margin:4px 0 14px">${esc([l.business, l.area, l.rating ? `${l.rating}★ (${l.reviews ?? 0} reviews)` : ''].filter(Boolean).join(' · '))}</p>
    <div class="row" style="margin-bottom:16px">${l.phone ? `<a class="btn lunar" href="tel:${esc(l.phone.replace(/[^+\d]/g, ''))}">Call ${esc(l.phone)}</a>` : ''}
      ${l.email ? `<button class="btn ghost" id="mail">Email</button>` : ''}${l.website ? `<a class="btn ghost" href="${esc(l.website)}" target="_blank" rel="noopener">Website</a>` : ''}${stageChip(l.stage)}</div>
    ${l.why ? `<div class="note" style="margin-bottom:14px"><b>Why call:</b> ${esc(l.why)}</div>` : ''}
    <div class="card" style="margin-bottom:14px"><h2>How did the call go?</h2><div class="row" id="outs">${OUTCOMES.map(([n], i) => `<button class="btn ${i === 2 || i === 4 ? '' : 'ghost'} sm" data-o="${i}">${n}</button>`).join('')}</div>
      <div class="field" style="margin-top:12px"><label for="cn">Note (optional)</label><input class="in" id="cn" placeholder="Spoke to the owner, wants pricing for online orders…"></div></div>
    <div class="card" style="margin-bottom:14px"><h2>Call script <button class="btn ghost sm act" id="script">Write one with AI</button></h2><div id="sc" class="small muted">A 30-second opener written for this business.</div></div>
    <div class="card" style="margin-bottom:14px"><h2>Details <button class="btn ghost sm act" id="edit">Edit</button></h2>
      <div class="small" style="display:grid;gap:6px">${[['Next call', l.follow_up], ['Last contact', l.last_contact], ['Email', l.email], ['Address', l.address], ['Notes', l.notes]].map(([k, val]) => `<div><span class="muted">${k}:</span> ${esc(val ?? '–')}</div>`).join('')}</div></div>
    <div class="card"><h2>Call history</h2><div class="list">${(calls ?? []).map((c) => `<div class="item"><div class="grow"><div class="t">${esc(c.outcome)}</div><div class="s">${esc(c.note ?? '')}</div></div><span class="small muted">${ago(c.created_at)}</span></div>`).join('') || '<div class="empty">No calls logged yet.</div>'}</div></div>`, (d, close) => {
    $('#outs', d).onclick = async (e) => {
      const b = e.target.closest('[data-o]'); if (!b) return;
      const [name, o] = OUTCOMES[+b.dataset.o], note = $('#cn', d).value.trim();
      busy(b, true);
      const fu = o.follow_up();
      const { error } = await sb.from('wc_leads').update({ stage: o.stage, follow_up: fu, last_contact: today(), notes: note ? `${today()}: ${note}${l.notes ? '\n' + l.notes : ''}` : l.notes, updated_at: new Date().toISOString() }).eq('id', l.id);
      await sb.from('ba_calls').insert({ lead_id: l.id, outcome: name, note: note || null });
      if (error) { busy(b, false); return toast(error.message, true); }
      toast(fu ? `Saved. Next call ${fmtDate(fu + 'T12:00')}.` : 'Saved.'); close(); load();
    };
    $('#script', d).onclick = async (e) => {
      busy(e.target.closest('button'), true);
      try {
        const { text } = await api('ai', 'text', { max: 700, system: "You write cold-call openers for Dave, a 19-year-old web designer in Toronto who runs Brass Awning (websites, online booking, Google profiles and email for small businesses; Starter $590, Business Online $1,490 (CA$790 and CA$1,990); live in about 14 days; he also works in his family's restaurant). Write what Dave says, in plain spoken English, under 90 words, then 3 short bullet answers to likely objections. Specific to the business. No hype, no made-up facts.", prompt: `Business: ${l.name} (${l.business ?? ''}) in ${l.area ?? 'Toronto'}. Rating ${l.rating ?? 'unknown'} from ${l.reviews ?? 'unknown'} reviews. Website: ${l.website ?? 'none found'}. Why it's a fit: ${l.why ?? ''}. Notes: ${l.notes ?? ''}` });
        $('#sc', d).innerHTML = `<div style="white-space:pre-wrap;color:var(--ink);font-size:14.5px;line-height:1.6">${esc(text.trim())}</div>`;
      } catch (err) { toast(err.message, true); }
      busy(e.target.closest('button'), false);
    };
    $('#edit', d).onclick = () => { close(); edit(l); };
    const m = $('#mail', d); if (m) m.onclick = async () => { close(); (await import('./mail.js?v=1')).compose({ to: l.email, subject: `A website for ${l.name}` }); };
  });
}

function edit(l) {
  const F = [['name', 'Business name'], ['business', 'Type (e.g. Ethiopian restaurant)'], ['area', 'Area'], ['phone', 'Phone'], ['email', 'Email'], ['website', 'Website'], ['address', 'Address'], ['why', 'Why they fit'], ['notes', 'Notes']];
  drawer(`<h2 style="margin:0 0 16px;font-size:24px;letter-spacing:-.03em">${l.id ? 'Edit lead' : 'Add a lead'}</h2><form class="grid" id="lf">
    ${F.map(([k, lab]) => `<div class="field"><label for="f-${k}">${lab}</label>${k === 'notes' || k === 'why' ? `<textarea class="in" id="f-${k}" style="min-height:80px">${esc(l[k] ?? '')}</textarea>` : `<input class="in" id="f-${k}" value="${esc(l[k] ?? '')}" ${k === 'name' ? 'required' : ''}>`}</div>`).join('')}
    <div class="grid g2"><div class="field"><label for="f-stage">Stage</label><select class="in" id="f-stage">${STAGES.map(([k, n]) => `<option value="${k}" ${k === (l.stage ?? 'new') ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
    <div class="field"><label for="f-fu">Next call</label><input class="in" type="date" id="f-fu" value="${esc(l.follow_up ?? '')}"></div></div>
    <div class="row"><button class="btn">Save ${ARROW}</button>${l.id ? '<button type="button" class="btn danger sm" id="del">Delete lead</button>' : ''}</div></form>`, (d, close) => {
    $('#lf', d).onsubmit = async (e) => {
      e.preventDefault(); const row = {}; for (const [k] of F) row[k] = $(`#f-${k}`, d).value.trim() || null;
      row.stage = $('#f-stage', d).value; row.follow_up = $('#f-fu', d).value || null; row.updated_at = new Date().toISOString();
      const { error } = l.id ? await sb.from('wc_leads').update(row).eq('id', l.id) : await sb.from('wc_leads').insert({ ...row, priority: 'start' });
      if (error) return toast(error.message, true); toast('Saved.'); close(); load();
    };
    const del = $('#del', d); if (del) del.onclick = () => {
      close();
      const tr = [...document.querySelectorAll('#rows tr[data-key]')].find((r) => r.dataset.key === String(l.id));
      const commit = async () => { const { error } = await sb.from('wc_leads').delete().eq('id', l.id); if (error) { toast(error.message, true); load(); } };
      if (window.MI) window.MI.undo({ el: tr, label: `${l.name} deleted`, commit });
      else if (confirm(`Delete ${l.name}? This can't be undone.`)) commit().then(() => { toast('Deleted.'); load(); });
    };
  });
}

// ---------- quote requests from the brassawning.com form (saved by the ba-quote edge function) ----------
const RQ = [['new', 'New'], ['replied', 'Replied'], ['won', 'Won'], ['lost', 'Lost']];
async function loadReqs() {
  const box = $('#reqs'); if (!box) return;
  const { data, error } = await sb.from('ba_quotes').select('*').order('created_at', { ascending: false }).limit(30);
  if (error) { box.innerHTML = `<div class="note bad">${esc(error.message)}</div>`; return; }
  const rows = data ?? [], fresh = rows.filter((r) => r.status === 'new').length;
  if (!rows.length) { box.innerHTML = `<div class="card"><div class="small muted" style="padding:4px 2px">Website requests: none yet. When someone sends the quote form on brassawning.com, it shows up here and in your email.</div></div>`; return; }
  const tel = (p) => { const d = String(p ?? '').replace(/\D/g, ''); return d.length === 10 ? `+1${d}` : `+${d}`; };
  box.innerHTML = `<div class="card scroll-x"><div class="row" style="margin-bottom:10px"><b>Website requests</b>${fresh ? ` <span class="chip navy">${fresh} new</span>` : ''}<span class="spacer"></span><span class="small muted">From the quote form on brassawning.com</span>${alerts()}</div>
    <table class="t"><thead><tr><th>Who</th><th>Plan</th><th>Contact</th><th>Message</th><th>When</th><th>Status</th></tr></thead><tbody>${rows.map((r) => `<tr>
      <td><div style="font-weight:600">${esc(r.name)}</div><div class="small muted">${esc(r.business ?? '')}</div></td>
      <td class="small">${esc(r.plan ?? '')}</td>
      <td class="small"><a href="tel:${esc(tel(r.phone))}">${esc(r.phone)}</a><br><a href="mailto:${esc(r.email)}?subject=${encodeURIComponent('Your website quote from Brass Awning')}">${esc(r.email)}</a></td>
      <td class="small" style="max-width:320px;white-space:pre-wrap">${esc((r.message ?? '').slice(0, 280))}</td>
      <td class="small muted">${esc(ago(r.created_at))}</td>
      <td><select class="in" data-id="${r.id}" aria-label="Status for ${esc(r.name)}" style="min-width:110px">${RQ.map(([k, l]) => `<option value="${k}"${k === r.status ? ' selected' : ''}>${l}</option>`).join('')}</select></td>
    </tr>`).join('')}</tbody></table></div>`;
  box.querySelectorAll('select[data-id]').forEach((el) => el.onchange = async () => {
    const { error } = await sb.from('ba_quotes').update({ status: el.value }).eq('id', el.dataset.id);
    if (error) toast(error.message, 'bad'); else { toast('Saved'); loadReqs(); quoteBadge(); }
  });
  const on = $('#alerts', box); if (on) on.onclick = async () => { const p = await Notification.requestPermission(); toast(p === 'granted' ? 'Desktop alerts are on. Keep the dashboard open in a tab.' : 'Alerts stay off. You can turn them on in your browser settings.'); loadReqs(); };
}
// A button to turn on desktop alerts, shown until the browser has an answer.
const alerts = () => ('Notification' in window && Notification.permission === 'default' ? ` <button class="btn ghost sm" id="alerts" style="margin-left:10px">Turn on desktop alerts</button>` : '');
// New requests appear here the moment they arrive.
window.addEventListener('ba:quote', () => { if (document.getElementById('reqs')) loadReqs(); });
