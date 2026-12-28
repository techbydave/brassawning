import { api, esc, header, ago, fmtTime, toast, busy, drawer, uid, setupNote, ARROW, $, badge, sb } from '../core.js?v=41';

const CLIP = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5 12.5 20a5.5 5.5 0 0 1-7.8-7.8l8.6-8.6a3.7 3.7 0 0 1 5.2 5.2l-8.6 8.6a1.8 1.8 0 0 1-2.6-2.6l7.9-7.9"/></svg>';
const size = (n) => !n ? '' : n < 1024 ? n + ' B' : n < 1048576 ? Math.round(n / 1024) + ' KB' : (n / 1048576).toFixed(1) + ' MB';
const files = (e) => (e.attachments ?? []).filter((a) => a?.id).map((a) => `<button type="button" class="btn ghost sm att" data-email="${esc(e.id)}" data-att="${esc(a.id)}" title="Open ${esc(a.filename)}">${CLIP}<span>${esc(a.filename || 'Attachment')}</span><span class="muted">${size(a.size)}</span></button>`).join('');
// Asks the ba-files function for a short-lived Resend link, then opens it. The tab opens first so pop-up blockers allow it.
async function openFile(btn) {
  const w = window.open('', '_blank');
  busy(btn, true, 'Opening');
  try {
    const { data, error } = await sb.functions.invoke('ba-files', { body: { email: btn.dataset.email, id: btn.dataset.att } });
    if (error || !data?.url) { let m = data?.error; try { m = m || (await error?.context?.json?.())?.error; } catch { /* keep default */ } throw new Error(m || "Couldn't get that file."); }
    if (w) w.location = data.url; else location.assign(data.url);
  } catch (err) { w?.close(); toast(err.message, true); }
  finally { busy(btn, false); }
}

let S = { inboxes: [], inbox: null, folder: 'inbox', threads: [] };
// This dashboard only shows the studio's own addresses (other brands' inboxes stay in their own dashboards).
const mine = (list) => (list ?? []).filter((i) => /@brassawning\.com$/i.test(i.email_address ?? i.emailAddress ?? ''));
const pick = (list) => list.find((i) => /^info@/i.test(i.email_address ?? i.emailAddress ?? '')) ?? list.find((i) => /^dave@/i.test(i.email_address ?? i.emailAddress ?? '')) ?? list[0];
const addr = (x) => (typeof x === 'string' ? x : x?.email ?? x?.address ?? (Array.isArray(x) ? x.map(addr).join(', ') : '')) || '';
const ibAddr = (i) => i?.email_address ?? i?.emailAddress ?? i?.email ?? '';

export async function render(v) {
  v.innerHTML = header('Mail', 'Your Resend inboxes, read and answered here.', `<button class="btn lunar" id="compose">New email ${ARROW}</button>`) +
    `<div class="row" style="margin-bottom:16px"><select class="in" id="ib" style="width:auto;min-width:260px" aria-label="Inbox"></select>
     <div class="tabs" id="folders">${['inbox', 'sent', 'archive', 'spam', 'trash'].map((f) => `<button data-f="${f}" class="${f === S.folder ? 'on' : ''}">${f[0].toUpperCase() + f.slice(1)}</button>`).join('')}</div>
     <span class="spacer"></span><button class="btn ghost sm" id="refresh">Refresh</button></div>
    <div class="card"><div class="list" id="threads"><div class="empty"><span class="spin"></span></div></div></div>`;
  try { S.inboxes = mine((await api('mail', 'inboxes')).inboxes); }
  catch (e) { $('#threads').innerHTML = setupNote(e); return; }
  if (!S.inboxes.length) { $('#ib').hidden = true; $('#threads').innerHTML = '<div class="empty">The Resend key saved here belongs to an account with no @brassawning.com inboxes. In the Brass Awning Resend account, make a Full access API key and paste it in <a href="#/settings">Settings</a> under Resend.</div>'; return; }
  S.inbox = S.inboxes.some((i) => i.id === S.inbox) ? S.inbox : pick(S.inboxes).id;
  $('#ib').innerHTML = S.inboxes.map((i) => `<option value="${esc(i.id)}" ${i.id === S.inbox ? 'selected' : ''}>${esc(ibAddr(i))}</option>`).join('');
  $('#ib').onchange = (e) => { S.inbox = e.target.value; load(); };
  $('#folders').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; S.folder = b.dataset.f; $$f(); load(); };
  $('#refresh').onclick = load;
  $('#compose').onclick = () => compose();
  load();
}
function $$f() { document.querySelectorAll('#folders button').forEach((b) => b.classList.toggle('on', b.dataset.f === S.folder)); }

async function load() {
  const box = $('#threads'); box.innerHTML = '<div class="empty"><span class="spin"></span></div>';
  try {
    S.threads = (await api('mail', 'threads', { inbox: S.inbox, folder: S.folder })).threads;
    if (S.folder === 'inbox') badge('mail', S.threads.filter((t) => t.read === false).length);
    box.innerHTML = S.threads.map((t, i) => `<div class="item clickable" data-i="${i}" role="button" tabindex="0">
      <span style="width:9px;height:9px;border-radius:50%;flex:none;background:${t.read === false ? 'var(--n600)' : 'transparent'}"></span>
      <div class="grow"><div class="t" style="${t.read === false ? '' : 'font-weight:500'}">${esc(t.subject || '(no subject)')}</div>
      <div class="s">${esc(S.folder === 'sent' ? 'To ' + addr(t.to) : addr(t.from))}${t.email_count > 1 ? ` · ${t.email_count} emails` : ''}</div></div>
      ${t.has_attachment ? `<span class="muted" title="Has attachments" style="display:inline-flex">${CLIP}</span>` : ''}<span class="small muted">${ago(t.received_at ?? t.created_at)}</span></div>`).join('') || '<div class="empty">Nothing here.</div>';
    box.onclick = (e) => { const it = e.target.closest('.item'); if (it) open(S.threads[+it.dataset.i]); };
    box.onkeydown = (e) => { if (e.key === 'Enter') e.target.closest('.item')?.click(); };
  } catch (e) { box.innerHTML = setupNote(e); }
}

function frameFor(html, text) {
  const doc = html ? html : `<pre style="white-space:pre-wrap;font:15px/1.55 Inter,Arial,sans-serif">${esc(text ?? '')}</pre>`;
  return `<iframe class="mailbody" sandbox="allow-popups allow-popups-to-escape-sandbox" referrerpolicy="no-referrer" srcdoc="${esc('<base target="_blank"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src https: data:; style-src \'unsafe-inline\'">' + doc)}"></iframe>`;
}

async function open(t) {
  drawer(`<h2 style="margin:0 0 4px;font-size:22px;letter-spacing:-.02em">${esc(t.subject || '(no subject)')}</h2><p class="muted small" style="margin:0 0 16px">${esc(addr(t.from))}</p><div id="msgs"><div class="empty"><span class="spin"></span></div></div>`, async (d, close) => {
    try {
      const { emails } = await api('mail', 'thread', { inbox: S.inbox, thread: t.id });
      if (t.read === false) { api('mail', 'update', { inbox: S.inbox, thread: t.id, read: true }).then(() => { t.read = true; load(); }).catch(() => {}); }
      const last = emails[emails.length - 1];
      $('#msgs', d).innerHTML = emails.map((e) => `<div class="card" style="margin-bottom:12px;padding:16px"><div class="row small"><b>${esc(addr(e.from))}</b><span class="spacer"></span><span class="muted">${fmtTime(e.created_at ?? e.received_at)}</span></div>
        <div class="small muted" style="margin:2px 0 10px">To ${esc(addr(e.to))}</div>${frameFor(e.html, e.text)}${(e.attachments ?? []).length ? `<div class="row" style="flex-wrap:wrap;gap:8px;margin-top:12px">${files(e)}</div>` : ''}</div>`).join('') + `
        <div class="card" style="padding:16px"><div class="field"><label for="rp">Reply</label><textarea class="in" id="rp" placeholder="Write your reply…"></textarea></div>
        <div class="row" style="margin-top:10px"><button class="btn" id="send">Send reply ${ARROW}</button><button class="btn ghost sm" id="aidraft">Draft with AI</button>
        <span class="spacer"></span><button class="btn ghost sm" data-move="archive">Archive</button><button class="btn danger sm" data-move="trash">Delete</button></div></div>`;
      d.querySelectorAll('.att').forEach((b) => b.onclick = () => openFile(b));
      d.querySelectorAll('iframe.mailbody').forEach((f) => f.addEventListener('load', () => { try { f.style.height = Math.min(900, f.contentDocument.body.scrollHeight + 30) + 'px'; } catch { f.style.height = '420px'; } }));
      $('#send', d).onclick = async (ev) => {
        const text = $('#rp', d).value; if (!text.trim()) return toast('Write a reply first.', true);
        busy(ev.target.closest('button'), true, 'Sending');
        try { await api('mail', 'reply', { inbox: S.inbox, thread: t.id, email: last.id, text, idem: 'r-' + uid() }); toast('Reply sent.'); close(); load(); }
        catch (e) { busy(ev.target.closest('button'), false); toast(e.message, true); }
      };
      $('#aidraft', d).onclick = async (ev) => {
        busy(ev.target.closest('button'), true);
        try {
          const { text } = await api('ai', 'text', { max: 900, system: "You draft short, warm, plain-spoken email replies for Dave, founder of Brass Awning (a one-person web studio in Toronto that builds websites, booking, Google profiles and email for small businesses; fixed prices: Starter $590 (CA$790), Business Online $1,490 (CA$1,990), Care Plan $59/month (CA$79); full pricing at brassawning.com/plans; free 15-minute call). First person, Canadian spelling, no fluff, no sign-off name beyond 'Dave'. Never invent facts.", prompt: `Reply to this email thread. Latest message:\n\nFrom: ${addr(last.from)}\nSubject: ${t.subject}\n\n${(last.text ?? '').slice(0, 6000)}` });
          $('#rp', d).value = text.trim();
        } catch (e) { toast(e.message, true); }
        busy(ev.target.closest('button'), false);
      };
      d.querySelectorAll('[data-move]').forEach((b) => b.onclick = async () => { try { await api('mail', 'update', { inbox: S.inbox, thread: t.id, folder: b.dataset.move }); toast(b.dataset.move === 'trash' ? 'Moved to trash.' : 'Archived.'); close(); load(); } catch (e) { toast(e.message, true); } });
    } catch (e) { $('#msgs', d).innerHTML = setupNote(e); }
  });
}

export async function compose(pre = {}) {
  if (!S.inboxes.length) { try { S.inboxes = mine((await api('mail', 'inboxes')).inboxes); S.inbox = pick(S.inboxes)?.id; } catch (e) { return toast(e.message, true); } }
  drawer(`<h2 style="margin:0 0 16px;font-size:24px;letter-spacing:-.03em">New email</h2>
    <div class="grid">
      <div class="field"><label for="from">From</label><select class="in" id="from">${S.inboxes.map((i) => `<option value="${esc(i.id)}" ${i.id === S.inbox ? 'selected' : ''}>${esc(ibAddr(i))}</option>`).join('')}</select></div>
      <div class="field"><label for="to">To</label><input class="in" id="to" value="${esc(pre.to ?? '')}" placeholder="name@business.com"></div>
      <div class="field"><label for="su">Subject</label><input class="in" id="su" value="${esc(pre.subject ?? '')}"></div>
      <div class="field"><label for="tx">Message</label><textarea class="in" id="tx" style="min-height:220px">${esc(pre.text ?? '')}</textarea></div>
      <div class="row"><button class="btn" id="go">Send ${ARROW}</button><button class="btn ghost sm" id="aiw">Write with AI</button></div></div>`, (d, close) => {
    $('#aiw', d).onclick = async (ev) => {
      const ask = $('#tx', d).value.trim() || $('#su', d).value.trim(); if (!ask) return toast('Write a few words about what the email should say.', true);
      busy(ev.target.closest('button'), true);
      try { const { text } = await api('ai', 'text', { max: 1200, system: "You write short, friendly, plain-spoken emails for Dave, founder of Brass Awning, a one-person web studio in Toronto (websites, booking, Google profiles, email for small businesses; Starter $590 (CA$790), Business Online $1,490 (CA$1,990), Care Plan $59/month (CA$79); full pricing at brassawning.com/plans; free 15-minute call). First person, Canadian spelling, specific, no hype. Return only the email body.", prompt: ask }); $('#tx', d).value = text.trim(); }
      catch (e) { toast(e.message, true); }
      busy(ev.target.closest('button'), false);
    };
    $('#go', d).onclick = async (ev) => {
      busy(ev.target.closest('button'), true, 'Sending');
      try { await api('mail', 'send', { inbox: $('#from', d).value, to: $('#to', d).value, subject: $('#su', d).value, text: $('#tx', d).value, idem: 's-' + uid() }); toast('Email sent.'); close(); }
      catch (e) { busy(ev.target.closest('button'), false); toast(e.message, true); }
    };
  });
}
