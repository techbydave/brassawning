import { sb, api, esc, header, today, fmtTime, ago, ARROW, badge } from '../core.js?v=23';

export async function render(v) {
  const hour = new Date().getHours();
  const hi = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  v.innerHTML = header(`${hi}, <em>Dave.</em>`, new Date().toLocaleDateString('en-CA', { weekday: 'long', month: 'long', day: 'numeric' }),
    `<a class="btn lunar" href="#/studio">Make a post ${ARROW}</a><a class="btn" href="#/build">Build a site</a>`) + `
  <div class="grid g4">
    <div class="card navy stat"><div class="k">Website visits today</div><div class="v" id="s-vt">–</div><div class="d" id="s-v7">loading</div></div>
    <div class="card stat"><div class="k">Calls due</div><div class="v" id="s-calls">–</div><div class="d">follow-ups for today or earlier</div></div>
    <div class="card stat"><div class="k">Unread email</div><div class="v" id="s-mail">–</div><div class="d" id="s-mail-d">Brass Awning inboxes</div></div>
    <div class="card stat"><div class="k">Scheduled posts</div><div class="v" id="s-posts">–</div><div class="d" id="s-posts-d">Instagram + LinkedIn</div></div>
  </div>
  <div class="grid g2" style="margin-top:18px">
    <div class="card"><h2>Call next <a class="act btn ghost sm" href="#/leads">All leads</a></h2><div class="list" id="calls"><div class="empty"><span class="spin"></span></div></div></div>
    <div class="card"><h2>Coming up on social <a class="act btn ghost sm" href="#/schedule">Schedule</a></h2><div class="list" id="posts"><div class="empty"><span class="spin"></span></div></div></div>
    <div class="card"><h2>Visits, last 14 days <a class="act btn ghost sm" href="#/visits">Details</a></h2><div class="bars" id="spark"></div></div>
    <div class="card"><h2>Inbox <a class="act btn ghost sm" href="#/mail">Open mail</a></h2><div class="list" id="mail"><div class="empty"><span class="spin"></span></div></div></div>
  </div>`;

  // visits
  (async () => {
    const since = new Date(Date.now() - 14 * 864e5); since.setHours(0, 0, 0, 0);
    const { data } = await sb.from('ba_visits').select('created_at').gte('created_at', since.toISOString()).limit(20000);
    const days = [...Array(14)].map((_, i) => { const d = new Date(since.getTime() + i * 864e5); return { key: d.toDateString(), label: d.toLocaleDateString('en-CA', { month: 'short', day: 'numeric' }), n: 0 }; });
    for (const r of data ?? []) { const k = new Date(r.created_at).toDateString(); const d = days.find((x) => x.key === k); if (d) d.n++; }
    const max = Math.max(1, ...days.map((d) => d.n));
    document.getElementById('spark').innerHTML = days.map((d) => `<i style="height:${Math.max(2, d.n / max * 100)}%" data-tip="${d.label}: ${d.n}"></i>`).join('');
    document.getElementById('s-vt').textContent = days[13].n;
    document.getElementById('s-v7').textContent = `${days.slice(7).reduce((a, d) => a + d.n, 0)} in the last 7 days`;
  })();

  // calls
  (async () => {
    const { data, count } = await sb.from('wc_leads').select('id,name,business,phone,area,follow_up,stage,rating', { count: 'exact' })
      .not('stage', 'in', '(won,lost,live)').or(`follow_up.is.null,follow_up.lte.${today()}`).order('follow_up', { ascending: true, nullsFirst: false }).order('rating', { ascending: false }).limit(6);
    document.getElementById('s-calls').textContent = count ?? 0; badge('leads', count ?? 0);
    document.getElementById('calls').innerHTML = (data ?? []).map((l) => `<a class="item clickable" href="#/leads/${l.id}" style="text-decoration:none;color:inherit">
      <div class="grow"><div class="t">${esc(l.business || l.name)}</div><div class="s">${esc(l.area || '')}${l.follow_up ? ' · due ' + esc(l.follow_up) : ' · not called yet'}</div></div>
      ${l.phone ? `<span class="chip navy">${esc(l.phone)}</span>` : ''}</a>`).join('') || '<div class="empty">No calls due. Nice.</div>';
  })();

  // posts
  api('social', 'posts', { status: 'scheduled' }).then(({ posts }) => {
    document.getElementById('s-posts').textContent = posts.length;
    document.getElementById('posts').innerHTML = posts.slice(0, 5).map((p) => `<div class="item">
      ${p.media[0] ? (p.media[0].type === 'video' ? `<video src="${esc(p.media[0].url)}#t=1" muted preload="metadata" style="width:44px;height:58px;object-fit:cover;border-radius:8px;background:#000"></video>` : `<img src="${esc(p.media[0].url)}" alt="" style="width:44px;height:58px;object-fit:cover;border-radius:8px">`) : ''}
      <div class="grow"><div class="t">${esc(p.content.split('\n')[0])}</div><div class="s">${fmtTime(p.scheduledFor)} · ${p.platforms.map((x) => x.platform).join(', ')}</div></div></div>`).join('') || '<div class="empty">Nothing scheduled.</div>';
  }).catch((e) => { document.getElementById('s-posts').textContent = '–'; document.getElementById('s-posts-d').textContent = e.status === 503 ? 'connect Zernio in Settings' : e.message; document.getElementById('posts').innerHTML = `<div class="empty">${esc(e.message)} ${e.status === 503 ? '<a href="#/settings">Settings</a>' : ''}</div>`; });

  // mail
  api('mail', 'inboxes').then(async ({ inboxes }) => {
    const own = inboxes.filter((i) => /@brassawning\.com$/i.test(i.email_address ?? i.emailAddress ?? ''));
    const ib = own.find((i) => /^info@/i.test(i.email_address ?? i.emailAddress ?? '')) ?? own[0];
    if (!ib) throw new Error('No inboxes yet.');
    const { threads } = await api('mail', 'threads', { inbox: ib.id, folder: 'inbox' });
    const unread = threads.filter((t) => t.read === false).length;
    document.getElementById('s-mail').textContent = unread; badge('mail', unread);
    document.getElementById('s-mail-d').textContent = ib.email_address ?? ib.emailAddress ?? '';
    document.getElementById('mail').innerHTML = threads.slice(0, 5).map((t) => `<a class="item clickable" href="#/mail" style="text-decoration:none;color:inherit">
      <div class="grow"><div class="t" style="${t.read === false ? '' : 'font-weight:500'}">${esc(t.subject || '(no subject)')}</div><div class="s">${esc((t.from?.name || t.from?.email || t.from || '').toString())} · ${ago(t.received_at ?? t.created_at)}</div></div>${t.read === false ? '<span class="chip navy">new</span>' : ''}</a>`).join('') || '<div class="empty">Inbox zero.</div>';
  }).catch((e) => { document.getElementById('mail').innerHTML = `<div class="empty">${esc(e.message)}</div>`; });
}
